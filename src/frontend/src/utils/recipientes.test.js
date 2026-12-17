import { test } from 'node:test'
import assert from 'node:assert/strict'
import { calcularRecipientes } from './recipientes.js'

test('conta recipientes cheios e a fração do próximo', () => {
  // Arrange / Act
  const resultado = calcularRecipientes(2500, 1000)

  // Assert
  assert.equal(resultado.cheios, 2)
  assert.ok(Math.abs(resultado.parcial - 0.5) < 1e-9)
})

test('zero consumo não enche nenhum recipiente', () => {
  assert.deepEqual(calcularRecipientes(0, 10), { cheios: 0, parcial: 0 })
})

test('consumo exatamente igual à capacidade conta um recipiente cheio', () => {
  assert.deepEqual(calcularRecipientes(10, 10), { cheios: 1, parcial: 0 })
})
