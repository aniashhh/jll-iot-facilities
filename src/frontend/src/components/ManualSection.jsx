import { Suspense, lazy, useMemo, useState } from 'react'
import DOMPurify from 'dompurify'
import { Marked } from 'marked'
import manualMarkdown from '../../../../document/TemplateManual.md?raw'
import { COMPONENTES_3D } from '../config/componentes3d.js'
import { buscarNoManual, detalhesDosComponentes, dividirManual, slug, trocarImagens } from '../utils/manual.js'
import './ManualSection.css'

// O 3D (three.js) só é baixado quando alguém abre esta aba.
const Visualizador3D = lazy(() => import('./Visualizador3D.jsx'))

// Fonte única: o painel lê o manual e as fotos direto da pasta do projeto. Atualizou o manual, atualizou o painel.
const IMAGENS = Object.fromEntries(
  Object.entries(import.meta.glob('../../../../assets/manual/*.{jpg,jpeg,png,svg,webp}', { eager: true, query: '?url', import: 'default' }))
    .map(([caminho, url]) => [caminho.split('/').pop(), url]),
)

const conversor = new Marked({
  renderer: {
    // Títulos ganham id para o sumário e os atalhos rolarem até eles.
    heading({ tokens, depth }) {
      const texto = this.parser.parseInline(tokens)
      return `<h${depth} id="manual-${slug(texto.replace(/<[^>]+>/g, ''))}" tabindex="-1">${texto}</h${depth}>\n`
    },
  },
})

DOMPurify.addHook('afterSanitizeAttributes', (no) => {
  // Links externos das referências abrem em outra aba, sem dar acesso à janela do painel.
  if (no.tagName === 'A' && /^https?:/i.test(no.getAttribute('href') ?? '')) {
    no.setAttribute('target', '_blank')
    no.setAttribute('rel', 'noopener noreferrer')
  }
})

// Tabelas largas rolam dentro da própria caixa, sem criar rolagem horizontal na página (RNF01).
const envolverTabelas = (html) => html
  .replace(/<table>/g, '<div class="manual-tabela" tabindex="0" role="region" aria-label="Tabela do manual"><table>')
  .replace(/<\/table>/g, '</table></div>')

const paraHtml = (markdown) => DOMPurify.sanitize(envolverTabelas(trocarImagens(conversor.parse(markdown), IMAGENS)))

const MANUAL = dividirManual(manualMarkdown)
const HTML_INTRO = paraHtml(MANUAL.introducao)
const HTML_SECOES = Object.fromEntries(MANUAL.secoes.map((s) => [s.id, paraHtml(s.markdown)]))
const DETALHES_3D = detalhesDosComponentes(manualMarkdown, COMPONENTES_3D)
const SECAO_DESCARTE = MANUAL.secoes.find((s) => /descart/i.test(s.titulo))
const SECAO_COMPONENTES = MANUAL.secoes.find((s) => /componentes/i.test(s.titulo))

function irPara(id) {
  const alvo = document.getElementById(id)
  if (!alvo) return
  const reduzido = document.documentElement.dataset.movimento === 'reduzido'
    || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
  alvo.scrollIntoView({ behavior: reduzido ? 'auto' : 'smooth', block: 'start' })
  alvo.focus({ preventScroll: true })
}

const DESTAQUES = [
  SECAO_DESCARTE && { id: `manual-${SECAO_DESCARTE.id}`, icone: '♻', titulo: 'Como descartar o dispositivo',
    texto: 'Reaproveitar, reciclar e onde entregar cada peça.' },
  { id: 'manual-3d', icone: '◈', titulo: 'Conheça o dispositivo em 3D', texto: 'Gire, separe as peças e veja o que cada uma faz.' },
  SECAO_COMPONENTES && { id: `manual-${SECAO_COMPONENTES.id}`, icone: '☰', titulo: 'Componentes e recursos',
    texto: 'Lista de peças, conexões e o que significam LEDs e telas.' },
].filter(Boolean)

function Sumario({ secoes, termo }) {
  return (
    <nav className="manual-sumario" data-tour="manual-sumario" aria-label="Sumário do manual">
      <p className="manual-sumario-titulo">Sumário</p>
      <ol>
        {secoes.map((s) => (
          <li key={s.id}>
            <button type="button" onClick={() => irPara(`manual-${s.id}`)}>
              <span>{s.titulo}</span>
              {s.emElaboracao && <span className="selo indisponivel">Em elaboração</span>}
              {termo && s.ocorrencias > 0 && <span className="selo valida">{s.ocorrencias}</span>}
            </button>
          </li>
        ))}
        {!secoes.length && <li className="discreto">Nenhuma seção encontrada.</li>}
      </ol>
    </nav>
  )
}

// Aba Manual: o manual de instruções do projeto, com busca, atalhos e o dispositivo em 3D.
export function ManualSection() {
  const [termo, setTermo] = useState('')
  const secoes = useMemo(() => buscarNoManual(MANUAL.secoes, termo), [termo])
  const buscando = termo.trim().length >= 2

  return (
    <section className="manual" aria-labelledby="manual-titulo">
      <div className="manual-cabecalho">
        <div>
          <h2 id="manual-titulo" className="titulo-secao">Manual de instruções</h2>
          <p className="discreto">
            Tire dúvidas sobre o dispositivo sem sair do painel. O conteúdo vem do manual oficial do projeto e é atualizado junto com ele;
            seções marcadas como &quot;Em elaboração&quot; serão completadas nas próximas entregas.
          </p>
        </div>
        <label className="campo manual-busca" data-tour="manual-busca">
          <span>Buscar no manual</span>
          <input type="search" value={termo} onChange={(e) => setTermo(e.target.value)} placeholder="Ex.: descarte, LED, Wi-Fi" />
        </label>
      </div>

      {!buscando && (
        <div className="manual-destaques entrada-cascata" data-tour="manual-destaques">
          {DESTAQUES.map((d, i) => (
            <button key={d.id} type="button" className="manual-destaque" style={{ '--i': i }} onClick={() => irPara(d.id)}>
              <span className="manual-destaque-icone" aria-hidden="true">{d.icone}</span>
              <strong>{d.titulo}</strong>
              <span className="discreto">{d.texto}</span>
            </button>
          ))}
        </div>
      )}

      {buscando && (
        <p className="feedback carregando" role="status">
          {secoes.length ? `${secoes.length} seção(ões) mencionam "${termo.trim()}".` : `Nada encontrado para "${termo.trim()}".`}
        </p>
      )}

      {!buscando && (
        <section id="manual-3d" className="painel manual-bloco-3d" tabIndex={-1} aria-labelledby="manual-3d-titulo">
          <h3 id="manual-3d-titulo">Conheça o dispositivo</h3>
          <p className="discreto">Modelo ilustrativo das peças do protótipo. Selecione uma peça para ver para que serve e como descartá-la.</p>
          <Suspense fallback={<div className="manual-carregando-3d" role="status">Carregando o modelo 3D...</div>}>
            <Visualizador3D detalhes={DETALHES_3D} aoAbrirSecao={(qual) => irPara(`manual-${(qual === 'descarte' ? SECAO_DESCARTE : SECAO_COMPONENTES)?.id}`)} />
          </Suspense>
        </section>
      )}

      <div className="manual-corpo">
        <Sumario secoes={secoes} termo={buscando} />
        <div className="manual-conteudo">
          {!buscando && (
            <article className="painel manual-secao manual-intro">
              <h3>{MANUAL.titulo}</h3>
              <div dangerouslySetInnerHTML={{ __html: HTML_INTRO }} />
            </article>
          )}
          {secoes.map((s) => (
            <article key={s.id} className={`painel manual-secao${s.emElaboracao ? ' em-elaboracao' : ''}`}>
              {s.emElaboracao && <span className="selo indisponivel manual-selo">Em elaboração</span>}
              <div dangerouslySetInnerHTML={{ __html: HTML_SECOES[s.id] }} />
            </article>
          ))}
        </div>
      </div>
    </section>
  )
}
