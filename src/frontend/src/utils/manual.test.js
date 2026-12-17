import { test } from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { buscarNoManual, detalhesDosComponentes, dividirManual, extrairTabela, slug, trocarImagens } from './manual.js'
import { COMPONENTES_3D } from '../config/componentes3d.js'

const exemplo = `# MANUAL DE INSTRUÇÕES — Plataforma

Introdução do manual.

## 📋 Controle do Documento & Histórico de Revisões
| Data | Versão |

## 1. Componentes e Recursos
### 1.1. Componentes Externos
Texto com ESP32.

**Tabela 1.1 — Lista de componentes**

| Componente / recurso | Função na solução |
| :--- | :--- |
| **ESP32-WROOM-32U** | Lê os sensores. |
| Sensor de fluxo YF-S201 | Mede o fluxo. |

## 2. Guia de Montagem

Seção prevista para a Sprint 4 (entrega oficial).

## 6. Como Descartar Este Dispositivo
Não jogar no lixo comum. Descarte em ecoponto, descarte consciente.
`

test('divide o manual em seções e esconde o controle de revisões', () => {
  const manual = dividirManual(exemplo)
  assert.equal(manual.titulo, 'MANUAL DE INSTRUÇÕES — Plataforma')
  assert.equal(manual.introducao, 'Introdução do manual.')
  assert.deepEqual(manual.secoes.map((s) => s.id), ['1-componentes-e-recursos', '2-guia-de-montagem', '6-como-descartar-este-dispositivo'])
  assert.deepEqual(manual.secoes[0].subtitulos, [{ id: '1-1-componentes-externos', titulo: '1.1. Componentes Externos' }])
})

test('seções marcadas como previstas aparecem em elaboração', () => {
  const [componentes, montagem] = dividirManual(exemplo).secoes
  assert.equal(componentes.emElaboracao, false)
  assert.equal(montagem.emElaboracao, true)
})

test('busca ignora acentos e maiúsculas e conta ocorrências', () => {
  const { secoes } = dividirManual(exemplo)
  const achados = buscarNoManual(secoes, 'DESCARTE')
  assert.equal(achados.length, 1)
  assert.equal(achados[0].ocorrencias, 2, '"Descartar" não contém "descarte"')
  assert.equal(buscarNoManual(secoes, 'funcao').length, 1)
  assert.equal(buscarNoManual(secoes, 'x').length, secoes.length, 'termo curto não filtra')
})

test('extrai tabela pelo título, sem negrito', () => {
  const linhas = extrairTabela(exemplo, 'Tabela 1.1')
  assert.equal(linhas.length, 2)
  assert.deepEqual(linhas[0], { 'Componente / recurso': 'ESP32-WROOM-32U', 'Função na solução': 'Lê os sensores.' })
  assert.deepEqual(extrairTabela(exemplo, 'Tabela 9.9'), [])
  const comMencao = `| 18/11 | revisa a Tabela 1.1 |\n| --- | --- |\n| a | b |\n\n${exemplo}`
  assert.equal(extrairTabela(comMencao, 'Tabela 1.1')[0]['Componente / recurso'], 'ESP32-WROOM-32U', 'ignora menção em outra tabela')
})

test('slug e troca de imagens', () => {
  assert.equal(slug('6.3. Descarte por grupo de componentes'), '6-3-descarte-por-grupo-de-componentes')
  const html = '<img src="../assets/manual/foto.jpg" alt="a"><img src="outra.png">'
  assert.equal(trocarImagens(html, { 'foto.jpg': '/x/foto-123.jpg' }), '<img src="/x/foto-123.jpg" alt="a"><img src="outra.png">')
})

test('o manual real tem as tabelas que o painel usa', () => {
  const real = readFileSync(new URL('../../../../document/TemplateManual.md', import.meta.url), 'utf-8')
  const manual = dividirManual(real)
  assert.ok(manual.secoes.some((s) => /descartar/i.test(s.titulo)), 'seção de descarte existe')
  assert.ok(extrairTabela(real, 'Tabela 1.1').length >= 5, 'tabela de componentes')
  const descarte = extrairTabela(real, 'Tabela 6.2')
  assert.ok(descarte.some((l) => (l['Componente (qtd.)'] ?? '').includes('YF-S201')), 'YF-S201 na tabela de descarte')
})

test('toda peça do 3D encontra função e descarte no manual real', () => {
  const real = readFileSync(new URL('../../../../document/TemplateManual.md', import.meta.url), 'utf-8')
  const detalhes = detalhesDosComponentes(real, COMPONENTES_3D)
  for (const c of COMPONENTES_3D) {
    assert.ok(detalhes[c.id].funcao, `função de ${c.id} (Tabela 1.1, busca "${c.buscaTabela}")`)
    assert.ok(detalhes[c.id].descarte, `descarte de ${c.id} (Tabela 6.2, grupo "${c.grupoDescarte}")`)
    assert.doesNotMatch(detalhes[c.id].funcao, /\*/, 'sem marcação markdown')
  }
})
