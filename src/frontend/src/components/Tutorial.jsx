import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import { TUTORIAIS } from '../config/tutoriais.js'
import './Tutorial.css'

const MARGEM = 8
const FOLGA_FOCO = 6
const LARGURA_CARTAO = 320
const ALTURA_CARTAO = 240
// Mesmo limite dos @media do projeto: abaixo dele o cartão vira uma folha presa ao rodapé.
const CELULAR = '(max-width: 640px)'

const alvoDo = (passo) => document.querySelector(`[data-tour="${passo.alvo}"]`)

// Cartão abaixo do alvo; sem espaço, acima; alvo maior que a tela, preso ao rodapé.
function posicaoCartao(caixa) {
  if (window.matchMedia(CELULAR).matches) return { left: MARGEM, right: MARGEM, bottom: MARGEM }
  if (!caixa) return { top: '50%', left: '50%', transform: 'translate(-50%, -50%)', width: LARGURA_CARTAO }
  const left = Math.min(Math.max(MARGEM, caixa.left), window.innerWidth - LARGURA_CARTAO - MARGEM)
  if (window.innerHeight - caixa.bottom > ALTURA_CARTAO) return { top: caixa.bottom + 12, left, width: LARGURA_CARTAO }
  if (caixa.top > ALTURA_CARTAO) return { bottom: window.innerHeight - caixa.top + 12, left, width: LARGURA_CARTAO }
  return { bottom: MARGEM, left, width: LARGURA_CARTAO }
}

function Tour({ passos, aoFechar }) {
  const [indice, setIndice] = useState(0)
  const [caixa, setCaixa] = useState(null)
  const cartaoRef = useRef(null)
  const tituloId = useId()
  const textoId = useId()
  const passo = passos[indice]
  const ultimo = indice === passos.length - 1

  // Abre o "Ver detalhes" que esconde o alvo, rola até ele e acompanha a posição.
  useLayoutEffect(() => {
    const alvo = alvoDo(passo)
    if (!alvo) {
      setCaixa(null)
      return undefined
    }
    const detalhes = alvo.closest('details')
    if (detalhes) detalhes.open = true
    const semMovimento = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    // No celular o cartão ocupa o rodapé, então o alvo sobe para o topo da tela.
    const bloco = window.matchMedia(CELULAR).matches ? 'start' : 'center'
    alvo.scrollIntoView({ block: bloco, behavior: semMovimento ? 'auto' : 'smooth' })
    const medir = () => setCaixa(alvo.getBoundingClientRect())
    medir()
    window.addEventListener('resize', medir)
    window.addEventListener('scroll', medir, true)
    return () => {
      window.removeEventListener('resize', medir)
      window.removeEventListener('scroll', medir, true)
    }
  }, [passo])

  useEffect(() => { cartaoRef.current?.focus() }, [indice])

  // Teclado: Esc fecha, setas trocam de passo e o Tab fica preso no cartão (aria-modal).
  function aoTeclar(e) {
    if (e.key === 'Escape') aoFechar()
    else if (e.key === 'ArrowRight' && !ultimo) setIndice(indice + 1)
    else if (e.key === 'ArrowLeft' && indice > 0) setIndice(indice - 1)
    else if (e.key === 'Tab') {
      const botoes = [...cartaoRef.current.querySelectorAll('button:not(:disabled)')]
      const [primeiro, final] = [botoes[0], botoes.at(-1)]
      if (e.shiftKey && (document.activeElement === primeiro || document.activeElement === cartaoRef.current)) {
        e.preventDefault()
        final.focus()
      } else if (!e.shiftKey && document.activeElement === final) {
        e.preventDefault()
        primeiro.focus()
      }
    }
  }

  return (
    <div className="tutorial" onKeyDown={aoTeclar}>
      <div className="tutorial-camada" onClick={aoFechar} aria-hidden="true" />
      {caixa && (
        <div
          className="tutorial-foco"
          aria-hidden="true"
          style={{
            top: caixa.top - FOLGA_FOCO,
            left: caixa.left - FOLGA_FOCO,
            width: caixa.width + FOLGA_FOCO * 2,
            height: caixa.height + FOLGA_FOCO * 2,
          }}
        />
      )}
      <div
        ref={cartaoRef}
        className="tutorial-cartao"
        role="dialog"
        aria-modal="true"
        aria-labelledby={tituloId}
        aria-describedby={textoId}
        tabIndex={-1}
        style={posicaoCartao(caixa)}
      >
        <div className="tutorial-topo">
          <span className="tutorial-passo">Passo {indice + 1} de {passos.length}</span>
          <button type="button" className="tutorial-fechar" onClick={aoFechar} aria-label="Fechar tutorial">✕</button>
        </div>
        <h2 id={tituloId}>{passo.titulo}</h2>
        <p id={textoId}>{passo.texto}</p>
        <div className="tutorial-pontos" aria-hidden="true">
          {passos.map((p, i) => <span key={p.alvo} className={i === indice ? 'ativo' : undefined} />)}
        </div>
        <div className="tutorial-acoes">
          <button type="button" className="botao secundario" onClick={() => setIndice(indice - 1)} disabled={indice === 0}>
            Anterior
          </button>
          <button type="button" className="botao" onClick={ultimo ? aoFechar : () => setIndice(indice + 1)}>
            {ultimo ? 'Concluir' : 'Próximo'}
          </button>
        </div>
      </div>
    </div>
  )
}

// Botão "Como usar" da aba atual. Pulsa ao entrar na aba (a key troca com a seção) para chamar a atenção.
export function BotaoTutorial({ secao, rotulo }) {
  const [passos, setPassos] = useState(null)
  const botaoRef = useRef(null)
  const passosDaSecao = TUTORIAIS[secao] ?? []
  if (!passosDaSecao.length) return null

  function abrir() {
    const naTela = passosDaSecao.filter(alvoDo)
    setPassos(naTela.length ? naTela : passosDaSecao)
  }

  function fechar() {
    setPassos(null)
    botaoRef.current?.focus()
  }

  return (
    <>
      <button key={secao} ref={botaoRef} type="button" className="botao tutorial-botao" onClick={abrir} aria-haspopup="dialog">
        <span className="tutorial-botao-icone" aria-hidden="true">?</span>
        <span className="tutorial-botao-texto">Como usar {rotulo ? `a aba ${rotulo}` : 'esta aba'}</span>
      </button>
      {passos && <Tour passos={passos} aoFechar={fechar} />}
    </>
  )
}
