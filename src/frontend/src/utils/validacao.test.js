import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  MAX_MENSAGEM, contarLacunas, reduzirPontos, validarIntervalo, validarIntervaloDatas, validarMensagem, validarUserId,
} from './validacao.js'

test('mensagem: tira espaços, recusa vazia e longa demais', () => {
  assert.deepEqual(validarMensagem('  bomba verificada  '), { ok: true, valor: 'bomba verificada' })
  assert.equal(validarMensagem('   ').ok, false)
  assert.equal(validarMensagem('a'.repeat(MAX_MENSAGEM + 1)).ok, false)
  assert.equal(validarMensagem('a'.repeat(MAX_MENSAGEM)).ok, true)
})

test('intervalo de datas: aceita início antes do fim e devolve os instantes', () => {
  const agoraMs = Date.parse('2026-11-26T12:00')
  const r = validarIntervaloDatas('2026-11-20T08:00', '2026-11-21T08:00', { agoraMs, maxDias: 31 })
  assert.equal(r.ok, true)
  assert.equal(r.ateMs - r.deMs, 86_400_000)
})

test('intervalo de datas: recusa vazio, invertido, futuro e longo demais', () => {
  const opcoes = { agoraMs: Date.parse('2026-11-26T12:00'), maxDias: 7 }
  assert.equal(validarIntervaloDatas('', '2026-11-21T08:00', opcoes).erro, 'Informe a data inicial e a final.')
  assert.equal(validarIntervaloDatas('2026-11-21T08:00', '2026-11-20T08:00', opcoes).erro, 'A data inicial deve ser anterior à final.')
  assert.equal(validarIntervaloDatas('2026-11-25T08:00', '2026-11-27T08:00', opcoes).erro, 'A data final não pode estar no futuro.')
  assert.equal(validarIntervaloDatas('2026-11-01T08:00', '2026-11-20T08:00', opcoes).erro, 'Escolha um intervalo de até 7 dias.')
})

test('contarLacunas conta trechos contínuos sem valor, não pontos', () => {
  const p = (valor) => ({ valor })
  assert.equal(contarLacunas([]), 0)
  assert.equal(contarLacunas([p(1), p(2)]), 0)
  assert.equal(contarLacunas([p(1), p(null), p(null), p(null), p(2)]), 1)
  assert.equal(contarLacunas([p(null), p(1), p(null), p(null), p(3), p(null)]), 3)
})

test('intervalo aceita só inteiros de 1 a 60 s (RF030)', () => {
  assert.deepEqual(validarIntervalo('1'), { ok: true, valor: 1 })
  assert.deepEqual(validarIntervalo(' 60 '), { ok: true, valor: 60 })
  for (const invalido of ['0', '61', '-5', '2.5', 'abc', '', null]) {
    assert.equal(validarIntervalo(invalido).ok, false, `deveria rejeitar ${invalido}`)
  }
})

test('user_id segue o formato aceito pelo firmware', () => {
  assert.deepEqual(validarUserId(' hank.almeida '), { ok: true, valor: 'hank.almeida' })
  for (const invalido of ['', 'Hank', 'hank almeida', 'a'.repeat(33), 'hank;drop']) {
    assert.equal(validarUserId(invalido).ok, false, `deveria rejeitar ${invalido}`)
  }
})

test('reduzirPontos limita a série e mantém lacunas como null (RNF11, RN12)', () => {
  const ponto = (valor, qualidade = 'valida') => ({ timestamp: 't', valor, qualidade })
  const serie = [ponto(1), ponto(3), ponto(null, 'indisponivel'), ponto(null, 'indisponivel'), ponto(5), ponto(null, 'invalida')]
  const reduzida = reduzirPontos(serie, 3)
  assert.equal(reduzida.length, 3)
  assert.equal(reduzida[0].valor, 2)
  assert.equal(reduzida[1].valor, null)
  assert.equal(reduzida[1].qualidade, 'indisponivel')
  assert.equal(reduzida[2].valor, 5)
  assert.equal(reduzirPontos(serie, 10), serie)
})
