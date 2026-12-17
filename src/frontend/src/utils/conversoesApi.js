// Conversão das respostas do backend (src/backend) para o formato que os componentes do painel usam.
// Funções puras, sem fetch nem import.meta, testadas em conversoesApi.test.js.
import { diasDoPeriodo, emissaoCo2eKg } from './sustentabilidade.js'
import { inserirLacunas } from './telemetria.js'

const DIAS_NO_ANO = 365

// ts_confiavel e reenviada chegam como 1/0 do SQLite; o horário da coleta vira "timestamp".
export function converterLeitura(r) {
  return {
    sensor_id: r.sensor_id,
    grandeza: r.grandeza,
    valor: r.valor,
    unidade: r.unidade,
    timestamp: r.timestamp_coleta,
    ts_confiavel: Boolean(r.ts_confiavel),
    qualidade: r.qualidade,
    origem: r.origem,
    reenviada: Boolean(r.reenviada),
  }
}

export function converterTelemetria({ device, readings }) {
  return {
    device_id: device.device_id,
    propriedade: device.propriedade_codigo,
    status: device.situacao_efetiva,
    intervalo_publicacao_s: device.intervalo_publicacao_s,
    leituras: readings.map(converterLeitura),
  }
}

// O alerta do backend traz o sensor (sensor_pk), não a grandeza: ela vem da lista de sensores do nó.
// "ciente" continua ativo para o painel: a ciência não encerra o alerta (RN16).
export function converterAlerta(a, sensores = new Map()) {
  const sensor = sensores.get(a.sensor_pk)
  return {
    id: a.id,
    device_id: a.device_id,
    local: a.ativo_nome,
    grandeza: sensor?.grandeza ?? (a.tipo === 'sem_comunicacao' ? 'Comunicação do nó' : '—'),
    severidade: a.severidade,
    mensagem: a.mensagem,
    valor: a.valor_lido,
    unidade: sensor?.unidade ?? '',
    inicio: a.aberto_em,
    status: a.status === 'encerrado' ? 'encerrado' : 'ativo',
    encerrado_em: a.encerrado_em,
    ciencia: a.ciente_por_user_id ? { user_id: a.ciente_por_user_id, em: a.ciente_em } : null,
  }
}

// Histórico: readings em ordem cronológica -> pontos do gráfico. Períodos sem nenhuma leitura viram
// ponto nulo, para o gráfico mostrar o buraco (RN12).
export function converterHistorico({ device_id: deviceId, readings }, grandeza, janelaMin) {
  const pontos = readings.map((r) => ({ timestamp: r.timestamp_coleta, valor: r.valor, qualidade: r.qualidade }))
  return { device_id: deviceId, grandeza, unidade: readings[0]?.unidade, janela_min: janelaMin, pontos: inserirLacunas(pontos) }
}

// Converte a resposta de GET /api/properties/:id/sustainability para o formato da aba Sustentabilidade.
// Dias sem leitura permanecem null (nunca 0 — RN12) e a origem real ('api') fica explícita.
// EUI/WUI têm uma só definição: total do período ÷ área, anualizado pelos dias com dado; null sem dias válidos.
// Métricas por ocupante e CO2e seguem as mesmas fórmulas de utils/sustentabilidade.js (#200 + #209).
// O período enviado à API e o agrupamento diário do backend usam UTC (data = 10 primeiros caracteres do ISO).
export function converterSustentabilidade(resposta, de, ate) {
  const prop = resposta?.propriedade ?? {}
  const ind = resposta?.indicadores_esg ?? {}
  const seriePorDia = new Map((resposta?.serie_diaria ?? []).map((item) => [item.data, item]))
  const diario = diasDoPeriodo(de, ate).map((data) => {
    const item = seriePorDia.get(data)
    return item
      ? { data, agua_l: item.agua_l ?? null, energia_kwh: item.energia_kwh ?? null, origem: item.origem ?? null }
      : { data, agua_l: null, energia_kwh: null, origem: null }
  })

  const areaM2 = prop.area_m2 ?? null
  const ocupantes = prop.ocupantes ?? null
  const diasComAgua = diario.filter((d) => d.agua_l != null).length
  const diasComEnergia = diario.filter((d) => d.energia_kwh != null).length
  const diasComAlgumDado = diario.filter((d) => d.agua_l != null || d.energia_kwh != null).length

  const aguaL = ind.consumo_agua_l ?? null
  const energiaKwh = ind.consumo_energia_kwh ?? null

  const anualizar = (valor, diasComDado) => {
    if (valor == null || !areaM2 || !diasComDado) return null
    return Number(((valor / areaM2) * (DIAS_NO_ANO / diasComDado)).toFixed(2))
  }
  const porPessoaDia = (valor, diasComDado) => {
    if (valor == null || !ocupantes || !diasComDado) return null
    return Number((valor / ocupantes / diasComDado).toFixed(2))
  }

  const euiKwhM2Ano = anualizar(energiaKwh, diasComEnergia)
  const co2eKgBruto = energiaKwh != null && diasComEnergia ? emissaoCo2eKg(energiaKwh) : null
  const co2eM2AnoBruto = emissaoCo2eKg(euiKwhM2Ano)

  return {
    propriedade_id: prop.codigo ?? String(prop.id ?? ''),
    area_m2: areaM2,
    ocupantes,
    de,
    ate,
    fonte: 'api',
    diario,
    agua_l: aguaL,
    energia_kwh: energiaKwh,
    eui_kwh_m2_ano: euiKwhM2Ano,
    wui_l_m2_ano: anualizar(aguaL, diasComAgua),
    energia_kwh_pessoa_dia: porPessoaDia(energiaKwh, diasComEnergia),
    agua_l_pessoa_dia: porPessoaDia(aguaL, diasComAgua),
    co2e_kg: co2eKgBruto == null ? null : Number(co2eKgBruto.toFixed(2)),
    co2e_kg_m2_ano: co2eM2AnoBruto == null ? null : Number(co2eM2AnoBruto.toFixed(2)),
    cobertura_pct: diario.length ? Number(((diasComAlgumDado / diario.length) * 100).toFixed(2)) : 0,
    automatico_pct: ind.percentual_captura_automatica ?? null,
    consumo_parcial: resposta?.qualidade_dados?.consumo_parcial ?? true,
  }
}
