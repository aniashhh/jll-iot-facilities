import { test } from 'node:test'
import assert from 'node:assert/strict'
import { formatarValor, descreverQualidade, situacaoComunicacao, formatarHorario, resumoSimples } from './telemetria.js'

test('resumo em linguagem simples segue qualidade e severidade', () => {
  const corrente = { severidade: (v) => (v > 20 ? 'critico' : v > 16 ? 'atencao' : 'normal') }
  assert.equal(resumoSimples({ qualidade: 'valida', valor: 9 }, corrente).classe, 'normal')
  assert.equal(resumoSimples({ qualidade: 'valida', valor: 18 }, corrente).classe, 'atencao')
  assert.equal(resumoSimples({ qualidade: 'valida', valor: 21 }, corrente).classe, 'critico')
  assert.equal(resumoSimples({ qualidade: 'invalida', valor: null }, corrente).texto, 'Leitura com erro do sensor')
  assert.equal(resumoSimples({ qualidade: 'indisponivel', valor: null }, corrente).classe, 'neutro')
  assert.equal(resumoSimples({ qualidade: 'valida', valor: 120 }, {}).classe, 'normal')
})

test('leitura indisponível ou inválida nunca vira 0 (RN12)', () => {
  assert.equal(formatarValor({ qualidade: 'indisponivel', valor: null }, 2), '—')
  assert.equal(formatarValor({ qualidade: 'invalida', valor: 0 }, 2), '—')
  assert.equal(formatarValor({ qualidade: 'valida', valor: null }, 2), '—')
  assert.equal(formatarValor(undefined, 2), '—')
  assert.equal(formatarValor({ qualidade: 'valida', valor: 0 }, 2), '0.00')
})

test('qualidade é descrita com classe visual própria', () => {
  assert.equal(descreverQualidade({ qualidade: 'valida', valor: 3 }).classe, 'valida')
  assert.equal(descreverQualidade({ qualidade: 'invalida', valor: null }).classe, 'invalida')
  assert.equal(descreverQualidade({ qualidade: 'indisponivel', valor: null }).classe, 'indisponivel')
  assert.equal(descreverQualidade(undefined).texto, 'Sem leitura')
})

test('situação de comunicação considera Last Will e 3 intervalos sem leitura (RN11)', () => {
  const base = { status: 'online', intervaloS: 5, intervalosLimite: 3, agoraMs: 100_000 }
  assert.equal(situacaoComunicacao({ ...base, status: 'offline', ultimaLeituraMs: 99_000 }), 'offline')
  assert.equal(situacaoComunicacao({ ...base, ultimaLeituraMs: 0 }), 'aguardando')
  assert.equal(situacaoComunicacao({ ...base, ultimaLeituraMs: 85_000 }), 'online')
  assert.equal(situacaoComunicacao({ ...base, ultimaLeituraMs: 84_000 }), 'sem_comunicacao')
})

test('horário só aparece com timestamp confiável', () => {
  assert.equal(formatarHorario({ ts_confiavel: false, timestamp: '2026-11-24T12:00:00Z' }), 'sem hora confiável')
  assert.equal(formatarHorario({ ts_confiavel: true, timestamp: 'lixo' }), 'sem hora confiável')
  assert.notEqual(formatarHorario({ ts_confiavel: true, timestamp: '2026-11-24T12:00:00Z' }), 'sem hora confiável')
})
