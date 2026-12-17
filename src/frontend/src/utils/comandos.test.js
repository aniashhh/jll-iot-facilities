import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  bloqueioDeEnvio, cadenciaConfirmada, converterComando, descreverStatusComando,
  instanteParaCadencia, prazoConfirmacaoMs,
} from './comandos.js'

const s = (segundos) => Date.UTC(2026, 11, 2, 13, 0, segundos)

test('registro do backend vira o formato da tela, com o valor lido do payload publicado', () => {
  const comando = converterComando({
    id: 12, device_id: 'ESP32-T26-G05', user_id: 'beatriz.nogueira', comando: 'intervalo_publicacao',
    payload_json: '{"comando":"intervalo_publicacao","valor":10}', status: 'publicado',
    criado_em: '2026-12-02T16:00:00Z', publicado_em: '2026-12-02T16:00:01Z',
  })
  assert.deepEqual(comando, {
    id: 12, comando: 'intervalo_publicacao', valor: 10, user_id: 'beatriz.nogueira',
    status: 'publicado', em: '2026-12-02T16:00:01Z',
  })
})

test('comando sem publicação usa o horário de criação e payload ilegível não quebra a tela', () => {
  const comando = converterComando({ id: 1, comando: 'intervalo_publicacao', payload_json: '{', status: 'erro', criado_em: 'x' })
  assert.equal(comando.valor, null)
  assert.equal(comando.em, 'x')
})

test('cadência confirma quando duas leituras seguidas chegam com o novo intervalo', () => {
  assert.equal(cadenciaConfirmada([s(0), s(10)], 10), true)
  assert.equal(cadenciaConfirmada([s(0), s(11)], 10), true) // tolerância de 1,5 s
})

test('cadência antiga ou leitura única não confirmam o comando', () => {
  assert.equal(cadenciaConfirmada([s(0), s(5), s(10)], 10), false)
  assert.equal(cadenciaConfirmada([s(0)], 10), false)
  assert.equal(cadenciaConfirmada([], 10), false)
})

test('prazo de confirmação é de 3 intervalos novos mais 10 s (RN11)', () => {
  assert.equal(prazoConfirmacaoMs(10), 40_000)
})

test('envio só fica liberado com o nó online', () => {
  assert.equal(bloqueioDeEnvio('online'), null)
  assert.match(bloqueioDeEnvio('offline'), /sem comunicação/)
  assert.match(bloqueioDeEnvio('sem_comunicacao'), /sem comunicação/)
  assert.match(bloqueioDeEnvio('aguardando'), /primeira leitura/)
})

test('status pendente e erro aparecem como falha para quem enviou', () => {
  assert.equal(descreverStatusComando('publicado').tipo, 'sucesso')
  assert.equal(descreverStatusComando('pendente').tipo, 'erro')
  assert.equal(descreverStatusComando('erro').tipo, 'erro')
})

test('instanteParaCadencia usa timestamp_coleta quando confiável e cai para agoraMs sem NTP', () => {
  const agora = s(42)
  assert.equal(
    instanteParaCadencia({ timestamp_coleta: '2026-12-02T13:00:10.000Z', reenviada: 0 }, agora),
    s(10),
  )
  assert.equal(
    instanteParaCadencia({ timestamp_coleta: null, ts_confiavel: 0, reenviada: 0 }, agora),
    agora,
  )
})

test('instanteParaCadencia ignora leituras reenviadas do cartão SD (RF024)', () => {
  assert.equal(
    instanteParaCadencia({ timestamp_coleta: '2026-12-02T13:00:10.000Z', reenviada: 1 }, s(42)),
    null,
  )
  assert.equal(
    instanteParaCadencia({ timestamp_coleta: null, reenviada: true }, s(42)),
    null,
  )
})
