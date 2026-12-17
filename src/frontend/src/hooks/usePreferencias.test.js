import { test } from 'node:test'
import assert from 'node:assert/strict'
import { normalizarPreferencias, PADRAO } from './usePreferencias.js'

test('preferências salvas só aceitam valores conhecidos', () => {
  assert.deepEqual(normalizarPreferencias(null), PADRAO)
  assert.deepEqual(normalizarPreferencias({ tema: 'escuro', texto: 'maior', movimento: 'reduzido' }),
    { tema: 'escuro', texto: 'maior', movimento: 'reduzido' })
  assert.deepEqual(normalizarPreferencias({ tema: 'roxo', texto: 99, extra: 'x' }), PADRAO)
})
