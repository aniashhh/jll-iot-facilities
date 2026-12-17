import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  alterarOptIn, deveNotificar, formatarNotificacao, normalizarOptIns, registrarVisto, suporteNotificacao,
} from './notificacoes.js'

const ALERTA = {
  id: 42, device_id: 'ESP32-T26-G05', propriedade_id: 1, grandeza: 'vazao', severidade: 'critico',
  mensagem: 'Vazão acima de 18 L/min por 3 leituras', valor_lido: 19.4,
}

test('só alerta novo e ainda não visto gera notificação', () => {
  const vistos = new Set()
  assert.equal(deveNotificar({ action: 'created', alert: ALERTA }, vistos), true)
  assert.equal(deveNotificar({ action: 'closed', alert_id: 42 }, vistos), false)
  assert.equal(deveNotificar({ action: 'acknowledged', alert: ALERTA }, vistos), false)
  assert.equal(deveNotificar({ action: 'created' }, vistos), false)
  assert.equal(deveNotificar(null, vistos), false)
})

test('o mesmo alert.id não notifica duas vezes, mesmo como número ou texto', () => {
  const vistos = registrarVisto(new Set(), 42)
  assert.equal(deveNotificar({ action: 'created', alert: ALERTA }, vistos), false)
  assert.equal(deveNotificar({ action: 'created', alert: { ...ALERTA, id: '42' } }, vistos), false)
  assert.equal(deveNotificar({ action: 'created', alert: { ...ALERTA, id: 43 } }, vistos), true)
})

test('a lista de vistos descarta os mais antigos acima do limite', () => {
  const vistos = new Set()
  for (let id = 1; id <= 5; id += 1) registrarVisto(vistos, id, 3)
  assert.deepEqual([...vistos], ['3', '4', '5'])
})

test('notificação traz severidade, prédio, grandeza e mensagem', () => {
  const n = formatarNotificacao({ ...ALERTA, ativo_nome: 'Banheiro 2º andar' })
  assert.equal(n.title, 'Crítico · Prédio Paulista')
  assert.equal(n.body, 'Vazão de água · Banheiro 2º andar\nVazão acima de 18 L/min por 3 leituras')
  assert.equal(n.tag, 'alerta-42')
  assert.equal(n.severidade, 'critico')
})

test('alerta de comunicação e nó desconhecido continuam legíveis', () => {
  const n = formatarNotificacao({ id: 7, device_id: 'ESP32-X', tipo: 'sem_comunicacao', severidade: 'atencao', mensagem: 'Sem leituras há 15 s' })
  assert.equal(n.title, 'Atenção · Nó ESP32-X')
  assert.equal(n.body, 'Comunicação do nó\nSem leituras há 15 s')
  assert.equal(n.severidade, 'atencao')
})

test('suporte: sem API ou fora de contexto seguro fica indisponível; senão, a permissão atual', () => {
  function Notification() {}
  assert.equal(suporteNotificacao(undefined), 'indisponivel')
  assert.equal(suporteNotificacao({}), 'indisponivel')
  Notification.permission = 'default'
  assert.equal(suporteNotificacao({ Notification, isSecureContext: false }), 'indisponivel')
  assert.equal(suporteNotificacao({ Notification, isSecureContext: true }), 'default')
  Notification.permission = 'denied'
  assert.equal(suporteNotificacao({ Notification, isSecureContext: true }), 'denied')
  Notification.permission = 'granted'
  assert.equal(suporteNotificacao({ Notification, isSecureContext: true }), 'granted')
})

test('opt-in é por usuário: ligar um login não liga os outros', () => {
  const lista = alterarOptIn([], 'hank.almeida', true)
  assert.deepEqual(lista, ['hank.almeida'])
  assert.deepEqual(alterarOptIn(lista, 'beatriz.nogueira', true), ['hank.almeida', 'beatriz.nogueira'])
  assert.deepEqual(alterarOptIn(lista, 'hank.almeida', false), [])
  assert.deepEqual(alterarOptIn(lista, 'hank.almeida', true), ['hank.almeida'])
})

test('opt-in salvo corrompido ou antigo vira lista vazia', () => {
  assert.deepEqual(normalizarOptIns(null), [])
  assert.deepEqual(normalizarOptIns('ligadas'), [])
  assert.deepEqual(normalizarOptIns(['a', 'a', '', 3, 'b']), ['a', 'b'])
})
