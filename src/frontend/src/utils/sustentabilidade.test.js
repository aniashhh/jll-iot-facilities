import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  calcularIndicadores, diasDoPeriodo, FATOR_EMISSAO_SIN_KG_KWH, periodoUltimosDias, relatorioCsv,
} from './sustentabilidade.js'

const DIARIO = [
  { data: '2026-11-01', agua_l: 1000, energia_kwh: 100, origem: 'sensor' },
  { data: '2026-11-02', agua_l: 3000, energia_kwh: 300, origem: 'manual' },
  { data: '2026-11-03', agua_l: null, energia_kwh: null, origem: null },
  { data: '2026-11-04', agua_l: 2000, energia_kwh: 200, origem: 'sensor' },
]

test('soma só os dias com dado e calcula cobertura e % automático', () => {
  // Act
  const r = calcularIndicadores(DIARIO, 100)

  // Assert
  assert.equal(r.agua_l, 6000)
  assert.equal(r.energia_kwh, 600)
  assert.equal(r.cobertura_pct, 75)
  assert.ok(Math.abs(r.automatico_pct - 66.666) < 0.01)
})

test('EUI e WUI anualizam pela área e pelos dias com dado', () => {
  const r = calcularIndicadores(DIARIO, 100)
  // 600 kWh / 100 m² em 3 dias -> 6 * 365 / 3 = 730 kWh/m²·ano
  assert.ok(Math.abs(r.eui_kwh_m2_ano - 730) < 1e-9)
  assert.ok(Math.abs(r.wui_l_m2_ano - 7300) < 1e-9)
})

test('sem área ou sem dado, EUI e WUI ficam indisponíveis, nunca 0', () => {
  assert.equal(calcularIndicadores(DIARIO, 0).eui_kwh_m2_ano, null)
  assert.equal(calcularIndicadores([DIARIO[2]], 100).wui_l_m2_ano, null)
})

test('período dos últimos 7 dias inclui hoje', () => {
  assert.deepEqual(periodoUltimosDias(7, new Date(2026, 10, 26, 23, 30)), { de: '2026-11-20', ate: '2026-11-26' })
})

test('lista os dias do período, atravessando a virada de mês', () => {
  assert.deepEqual(diasDoPeriodo('2026-10-30', '2026-11-02'), ['2026-10-30', '2026-10-31', '2026-11-01', '2026-11-02'])
})

test('médias por ocupante dividem pelos ocupantes e pelos dias com dado', () => {
  const r = calcularIndicadores(DIARIO, 100, 10)
  // 600 kWh / 10 pessoas / 3 dias = 20; 6000 L / 10 / 3 = 200
  assert.ok(Math.abs(r.energia_kwh_pessoa_dia - 20) < 1e-9)
  assert.ok(Math.abs(r.agua_l_pessoa_dia - 200) < 1e-9)
})

test('CO2e usa o fator do SIN sobre a energia do período e sobre o EUI', () => {
  const r = calcularIndicadores(DIARIO, 100, 10)
  assert.equal(FATOR_EMISSAO_SIN_KG_KWH, 0.0385)
  assert.ok(Math.abs(r.co2e_kg - 600 * 0.0385) < 1e-9)
  assert.ok(Math.abs(r.co2e_kg_m2_ano - 730 * 0.0385) < 1e-9)
})

test('sem ocupantes, área ou dado, as métricas novas ficam indisponíveis, nunca 0', () => {
  const semOcupantes = calcularIndicadores(DIARIO, 100, 0)
  assert.equal(semOcupantes.energia_kwh_pessoa_dia, null)
  assert.equal(semOcupantes.agua_l_pessoa_dia, null)
  assert.equal(calcularIndicadores(DIARIO, 0, 10).co2e_kg_m2_ano, null)
  const semDado = calcularIndicadores([DIARIO[2]], 100, 10)
  assert.equal(semDado.co2e_kg, null)
  assert.equal(semDado.energia_kwh_pessoa_dia, null)
  assert.equal(semDado.co2e_kg_m2_ano, null)
})

test('CSV usa ponto e vírgula, vírgula decimal e deixa dia sem dado vazio', () => {
  const linhas = relatorioCsv(DIARIO, 10).split('\n')
  assert.equal(linhas[0], 'data;agua_l;energia_kwh;origem;agua_l_pessoa;energia_kwh_pessoa;co2e_kg')
  assert.equal(linhas[1], '2026-11-01;1000,00;100,00;sensor;100,00;10,00;3,85')
  assert.equal(linhas[3], '2026-11-03;;;;;;')
  assert.match(linhas.at(-1), /^# co2e_kg = energia_kwh x 0,0385 kg CO2e\/kWh \(MCTI/)
})

test('CSV sem ocupantes deixa as colunas por pessoa vazias', () => {
  assert.equal(relatorioCsv(DIARIO).split('\n')[1], '2026-11-01;1000,00;100,00;sensor;;;3,85')
})
