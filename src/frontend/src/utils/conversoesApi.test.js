import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  converterAlerta, converterHistorico, converterLeitura, converterSustentabilidade, converterTelemetria,
} from './conversoesApi.js'

// Respostas no formato real do backend (GET /api/devices/{id}/latest, /readings e /api/alerts).
const leituraBackend = {
  id: 1, device_id: 'ESP32-T26-G05', sensor_pk: 1, sensor_id: 'S3', grandeza: 'vazao', valor: 22.5, unidade: 'L/min',
  timestamp_coleta: '2026-11-30T17:48:57Z', recebido_em: '2026-11-30T17:48:58Z', ts_confiavel: 1,
  qualidade: 'valida', origem: 'bancada_fisica', reenviada: 0,
}

test('leitura do backend vira o formato do painel, com 1/0 convertidos para booleano', () => {
  const leitura = converterLeitura(leituraBackend)
  assert.equal(leitura.timestamp, '2026-11-30T17:48:57Z')
  assert.equal(leitura.ts_confiavel, true)
  assert.equal(leitura.reenviada, false)
  assert.equal(leitura.valor, 22.5)
})

test('leitura sem valor continua nula, nunca 0 (RN12)', () => {
  const leitura = converterLeitura({ ...leituraBackend, valor: null, qualidade: 'indisponivel', ts_confiavel: 0 })
  assert.equal(leitura.valor, null)
  assert.equal(leitura.ts_confiavel, false)
})

test('telemetria usa a situação efetiva do nó como status (Last Will + idade da leitura)', () => {
  const dados = converterTelemetria({
    device: { device_id: 'ESP32-T26-G05', propriedade_codigo: 'prop-01', situacao_efetiva: 'offline', intervalo_publicacao_s: 5 },
    readings: [leituraBackend],
  })
  assert.equal(dados.status, 'offline')
  assert.equal(dados.propriedade, 'prop-01')
  assert.equal(dados.leituras.length, 1)
})

test('alerta recebe a grandeza e a unidade do sensor e "ciente" segue ativo (RN16)', () => {
  const sensores = new Map([[1, { grandeza: 'vazao', unidade: 'L/min' }]])
  const alerta = converterAlerta({
    id: 7, device_id: 'ESP32-T26-G05', sensor_pk: 1, tipo: 'limite', severidade: 'critico', status: 'ciente',
    valor_lido: 22.5, mensagem: 'Vazão acima de 18 L/min', aberto_em: '2026-11-30T17:48:57Z',
    ciente_por_user_id: 'hank.almeida', ciente_em: '2026-11-30T17:50:00Z', encerrado_em: null,
    ativo_nome: 'Casa de Máquinas',
  }, sensores)
  assert.equal(alerta.grandeza, 'vazao')
  assert.equal(alerta.unidade, 'L/min')
  assert.equal(alerta.status, 'ativo')
  assert.deepEqual(alerta.ciencia, { user_id: 'hank.almeida', em: '2026-11-30T17:50:00Z' })
  assert.equal(alerta.local, 'Casa de Máquinas')
})

test('alerta de sem comunicação não tem sensor e é identificado pelo tipo', () => {
  const alerta = converterAlerta({ id: 8, sensor_pk: null, tipo: 'sem_comunicacao', status: 'encerrado', ciente_por_user_id: null })
  assert.equal(alerta.grandeza, 'Comunicação do nó')
  assert.equal(alerta.status, 'encerrado')
  assert.equal(alerta.ciencia, null)
})

test('histórico marca como lacuna o período em que nenhuma leitura chegou (RN11, RN12)', () => {
  const ts = (s) => new Date(Date.UTC(2026, 10, 30, 12, 0, s)).toISOString()
  const readings = [0, 5, 10, 15, 120, 125].map((s) => ({ ...leituraBackend, timestamp_coleta: ts(s) }))
  const { pontos, unidade } = converterHistorico({ device_id: 'ESP32-T26-G05', readings }, 'vazao', 60)
  assert.equal(unidade, 'L/min')
  assert.equal(pontos.length, 7)
  assert.equal(pontos[4].valor, null)
  assert.equal(pontos.filter((p) => p.valor === null).length, 1)
})

test('histórico sem leituras devolve lista vazia', () => {
  assert.deepEqual(converterHistorico({ device_id: 'x', readings: [] }, 'vazao', 60).pontos, [])
})

test('sustentabilidade da API preenche dias sem medição como null, preserva origem real e calcula /pessoa e CO2e (#200 + #209)', () => {
  const relatorio = converterSustentabilidade({
    propriedade: { id: 1, codigo: 'prop-01', area_m2: 2500, ocupantes: 100 },
    indicadores_esg: {
      consumo_agua_l: 500,
      consumo_energia_kwh: 100,
      eui_kwh_por_m2: 0.04,
      wui_l_por_m2: 0.2,
      percentual_captura_automatica: 100,
    },
    qualidade_dados: { consumo_parcial: true },
    serie_diaria: [
      { data: '2026-12-14', agua_l: 500, energia_kwh: 100, origem: 'sensor' },
    ],
  }, '2026-12-13', '2026-12-15')

  assert.equal(relatorio.propriedade_id, 'prop-01')
  assert.equal(relatorio.fonte, 'api')
  assert.equal(relatorio.ocupantes, 100)
  assert.equal(relatorio.diario.length, 3)
  assert.equal(relatorio.diario[0].agua_l, null)
  assert.equal(relatorio.diario[1].agua_l, 500)
  assert.equal(relatorio.diario[2].energia_kwh, null)
  assert.equal(relatorio.cobertura_pct, 33.33)
  assert.equal(relatorio.automatico_pct, 100)
  assert.equal(relatorio.eui_kwh_m2_ano, 14.6)
  assert.equal(relatorio.energia_kwh_pessoa_dia, 1)
  assert.equal(relatorio.agua_l_pessoa_dia, 5)
  assert.equal(relatorio.co2e_kg, 3.85)
  assert.equal(relatorio.co2e_kg_m2_ano, 0.56)
})

test('sustentabilidade sem leituras na API mantém todos os indicadores como null, nunca zero falso (RN12)', () => {
  const relatorio = converterSustentabilidade({
    propriedade: { id: 1, codigo: 'prop-01', area_m2: 2500, ocupantes: 120 },
    indicadores_esg: {
      consumo_agua_l: null,
      consumo_energia_kwh: null,
      eui_kwh_por_m2: null,
      wui_l_por_m2: null,
      percentual_captura_automatica: null,
    },
    qualidade_dados: { consumo_parcial: true },
    serie_diaria: [],
  }, '2026-12-14', '2026-12-15')

  assert.equal(relatorio.agua_l, null)
  assert.equal(relatorio.energia_kwh, null)
  assert.equal(relatorio.eui_kwh_m2_ano, null)
  assert.equal(relatorio.wui_l_m2_ano, null)
  assert.equal(relatorio.energia_kwh_pessoa_dia, null)
  assert.equal(relatorio.agua_l_pessoa_dia, null)
  assert.equal(relatorio.co2e_kg, null)
  assert.equal(relatorio.co2e_kg_m2_ano, null)
  assert.equal(relatorio.automatico_pct, null)
  assert.equal(relatorio.cobertura_pct, 0)
})

test('EUI/WUI usam só a fórmula anualizada pelos dias com dado e ignoram o valor não anualizado do backend (#209)', () => {
  const base = {
    propriedade: { id: 1, codigo: 'prop-01', area_m2: 1000, ocupantes: 10 },
    qualidade_dados: { consumo_parcial: false },
  }
  // 2 dias com dado em 4: 200 kWh / 1000 m² * (365 / 2) = 36,5 kWh/m²·ano (o 0.2 do backend é descartado)
  const comDados = converterSustentabilidade({
    ...base,
    indicadores_esg: { consumo_agua_l: 4000, consumo_energia_kwh: 200, eui_kwh_por_m2: 0.2, wui_l_por_m2: 4 },
    serie_diaria: [
      { data: '2026-12-10', agua_l: 1000, energia_kwh: 80, origem: 'sensor' },
      { data: '2026-12-12', agua_l: 3000, energia_kwh: 120, origem: 'sensor' },
    ],
  }, '2026-12-10', '2026-12-13')
  assert.equal(comDados.eui_kwh_m2_ano, 36.5)
  assert.equal(comDados.wui_l_m2_ano, 730)
  assert.equal(comDados.energia_kwh_pessoa_dia, 10)
  assert.equal(comDados.agua_l_pessoa_dia, 200)
  assert.equal(comDados.co2e_kg, 7.7)
  assert.equal(comDados.co2e_kg_m2_ano, 1.41)
  assert.equal(comDados.consumo_parcial, false)

  // Sem nenhum dia com dado a API ainda pode trazer EUI/WUI não anualizados: o painel não os reaproveita.
  const semDias = converterSustentabilidade({
    ...base,
    indicadores_esg: { consumo_agua_l: 4000, consumo_energia_kwh: 200, eui_kwh_por_m2: 0.2, wui_l_por_m2: 4 },
    serie_diaria: [],
  }, '2026-12-10', '2026-12-13')
  assert.equal(semDias.eui_kwh_m2_ano, null)
  assert.equal(semDias.wui_l_m2_ano, null)
  assert.equal(semDias.co2e_kg, null)
  assert.equal(semDias.cobertura_pct, 0)
})

test('consumo_parcial ausente na resposta é tratado como parcial (RN13), nunca como cobertura completa', () => {
  const relatorio = converterSustentabilidade({
    propriedade: { id: 1, codigo: 'prop-01', area_m2: 1000 },
    indicadores_esg: {},
    serie_diaria: [],
  }, '2026-12-10', '2026-12-11')
  assert.equal(relatorio.consumo_parcial, true)
})
