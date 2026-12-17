import { useEffect, useId, useRef, useState } from 'react'

const GRUPOS = [
  { campo: 'tema', titulo: 'Tema', opcoes: [['sistema', 'Igual ao sistema'], ['claro', 'Claro'], ['escuro', 'Noturno']] },
  { campo: 'texto', titulo: 'Tamanho do texto', opcoes: [['padrao', 'Padrão'], ['grande', 'Grande'], ['maior', 'Maior']] },
  { campo: 'movimento', titulo: 'Animações', opcoes: [['padrao', 'Ativadas'], ['reduzido', 'Reduzidas']] },
]

function temaEfetivo(tema) {
  if (tema !== 'sistema') return tema
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'escuro' : 'claro'
}

// Atalho de tema noturno e painel com as opções de leitura (tema, texto e animações).
export function PainelAcessibilidade({ preferencias, alterar }) {
  const [aberto, setAberto] = useState(false)
  const painelId = useId()
  const raizRef = useRef(null)
  const botaoRef = useRef(null)
  const noturno = temaEfetivo(preferencias.tema) === 'escuro'

  useEffect(() => {
    if (!aberto) return undefined
    raizRef.current?.querySelector('input:checked')?.focus()
    function aoClicarFora(evento) {
      if (!raizRef.current?.contains(evento.target)) setAberto(false)
    }
    function aoTeclar(evento) {
      if (evento.key !== 'Escape') return
      setAberto(false)
      botaoRef.current?.focus()
    }
    document.addEventListener('pointerdown', aoClicarFora)
    document.addEventListener('keydown', aoTeclar)
    return () => {
      document.removeEventListener('pointerdown', aoClicarFora)
      document.removeEventListener('keydown', aoTeclar)
    }
  }, [aberto])

  return (
    <div className="acessibilidade" ref={raizRef}>
      <button
        type="button"
        className="botao-icone"
        aria-pressed={noturno}
        aria-label="Modo noturno"
        title={noturno ? 'Voltar ao modo claro' : 'Ativar modo noturno'}
        onClick={() => alterar('tema', noturno ? 'claro' : 'escuro')}
      >
        <span aria-hidden="true">{noturno ? '☀' : '☾'}</span>
      </button>
      <button
        ref={botaoRef}
        type="button"
        className="botao-icone com-texto"
        aria-expanded={aberto}
        aria-controls={painelId}
        onClick={() => setAberto((valor) => !valor)}
      >
        <span aria-hidden="true" className="icone-a11y">Aa</span>
        <span className="rotulo-botao">Acessibilidade</span>
      </button>
      {aberto && (
        <div id={painelId} className="acessibilidade-painel" role="group" aria-label="Opções de acessibilidade">
          {GRUPOS.map((grupo) => (
            <fieldset key={grupo.campo}>
              <legend>{grupo.titulo}</legend>
              <div className="opcoes">
                {grupo.opcoes.map(([valor, rotulo]) => (
                  <label key={valor} className="opcao">
                    <input
                      type="radio"
                      name={`${painelId}-${grupo.campo}`}
                      value={valor}
                      checked={preferencias[grupo.campo] === valor}
                      onChange={() => alterar(grupo.campo, valor)}
                    />
                    <span>{rotulo}</span>
                  </label>
                ))}
              </div>
            </fieldset>
          ))}
          <p className="discreto">As escolhas ficam salvas neste navegador.</p>
        </div>
      )}
    </div>
  )
}
