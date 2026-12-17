// Indicadores do relatório de sustentabilidade (perfil analista_sustentabilidade, seção 3.2.1).
// diario: [{ data: 'AAAA-MM-DD', agua_l, energia_kwh, origem: 'sensor' | 'manual' }].
// Dia sem dado (null) não vira 0 (RN12): fica fora das somas e reduz a cobertura.

const DIAS_NO_ANO = 365
const soma = (valores) => valores.reduce((total, v) => total + v, 0)

// Fator médio anual de emissão do Sistema Interligado Nacional (SIN) em 2023, publicado pelo MCTI:
// 0,0385 tCO2/MWh = 0,0385 kg CO2e/kWh. Atualizar quando o MCTI consolidar o fator anual mais recente.
export const FATOR_EMISSAO_SIN_KG_KWH = 0.0385
export const FONTE_FATOR_EMISSAO = 'MCTI, fator médio anual de emissão do SIN 2023'

// kWh -> kg CO2e (escopo 2, abordagem por localização). Sem dado continua sem dado (RN12).
export const emissaoCo2eKg = (energiaKwh) => (energiaKwh == null ? null : energiaKwh * FATOR_EMISSAO_SIN_KG_KWH)

export function calcularIndicadores(diario, areaM2, ocupantes) {
  const comDado = diario.filter((d) => d.agua_l != null && d.energia_kwh != null)
  const aguaL = soma(comDado.map((d) => d.agua_l))
  const energiaKwh = soma(comDado.map((d) => d.energia_kwh))
  const diasComDado = comDado.length
  // Anualiza pelos dias com dado para comparar prédios e períodos de tamanhos diferentes.
  const anualizar = (valor) => (diasComDado && areaM2 ? (valor / areaM2) * (DIAS_NO_ANO / diasComDado) : null)
  // Média diária por ocupante, para comparar prédios com lotações diferentes.
  const porPessoaDia = (valor) => (diasComDado && ocupantes ? valor / ocupantes / diasComDado : null)
  const euiKwhM2Ano = anualizar(energiaKwh)
  return {
    agua_l: aguaL,
    energia_kwh: energiaKwh,
    eui_kwh_m2_ano: euiKwhM2Ano,
    wui_l_m2_ano: anualizar(aguaL),
    energia_kwh_pessoa_dia: porPessoaDia(energiaKwh),
    agua_l_pessoa_dia: porPessoaDia(aguaL),
    co2e_kg: diasComDado ? emissaoCo2eKg(energiaKwh) : null,
    co2e_kg_m2_ano: emissaoCo2eKg(euiKwhM2Ano),
    cobertura_pct: diario.length ? (diasComDado / diario.length) * 100 : 0,
    automatico_pct: diasComDado ? (comDado.filter((d) => d.origem === 'sensor').length / diasComDado) * 100 : 0,
  }
}

const doisDigitos = (n) => String(n).padStart(2, '0')

// Data local no formato AAAA-MM-DD (toISOString usaria UTC e trocaria o dia à noite).
export const dataLocal = (d) => `${d.getFullYear()}-${doisDigitos(d.getMonth() + 1)}-${doisDigitos(d.getDate())}`

// Período dos últimos N dias, incluindo hoje.
export function periodoUltimosDias(dias, hoje = new Date()) {
  const inicio = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate() - (dias - 1))
  return { de: dataLocal(inicio), ate: dataLocal(hoje) }
}

// Lista os dias de 'de' até 'ate' (inclusive), como AAAA-MM-DD.
export function diasDoPeriodo(de, ate) {
  const [ano, mes, dia] = de.split('-').map(Number)
  const dias = []
  for (let d = new Date(ano, mes - 1, dia); dataLocal(d) <= ate; d.setDate(d.getDate() + 1)) dias.push(dataLocal(d))
  return dias
}

const numeroCsv = (v) => (v == null ? '' : v.toFixed(2).replace('.', ','))

const porPessoa = (valor, ocupantes) => (valor == null || !ocupantes ? null : valor / ocupantes)

// CSV com ';' e vírgula decimal, como o Excel em português espera. Dia sem dado fica vazio, nunca 0.
// A última linha registra a fórmula e a fonte do fator de CO2e.
export function relatorioCsv(diario, ocupantes) {
  const linhas = [['data', 'agua_l', 'energia_kwh', 'origem', 'agua_l_pessoa', 'energia_kwh_pessoa', 'co2e_kg']]
  diario.forEach((d) => linhas.push([
    d.data, numeroCsv(d.agua_l), numeroCsv(d.energia_kwh), d.origem ?? '',
    numeroCsv(porPessoa(d.agua_l, ocupantes)), numeroCsv(porPessoa(d.energia_kwh, ocupantes)),
    numeroCsv(emissaoCo2eKg(d.energia_kwh)),
  ]))
  const fator = String(FATOR_EMISSAO_SIN_KG_KWH).replace('.', ',')
  linhas.push([`# co2e_kg = energia_kwh x ${fator} kg CO2e/kWh (${FONTE_FATOR_EMISSAO})`])
  return linhas.map((l) => l.join(';')).join('\n')
}
