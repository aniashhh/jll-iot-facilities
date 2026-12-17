import { useEffect, useRef } from 'react'
import { SECOES } from '../config/acesso.js'

// Ícones de traço simples (24 x 24), herdam a cor do texto da aba.
const ICONES = {
  chamados: 'M4 6h16M4 12h16M4 18h10M18 16l2 2 3-3',
  inicio: 'M3 11.5 12 4l9 7.5M5.5 9.5V20h13V9.5M10 20v-5h4v5',
  sustentabilidade: 'M5 19c0-8 6-14 14-14 0 8-6 14-14 14ZM5 19l7-7',
  'tempo-real': 'M3 12h4l2.5-6 4 12 2.5-6H21',
  historico: 'M4 19V5M4 19h16M8 15l3.5-4 3 2.5L19 8',
  alertas: 'M12 4a5 5 0 0 0-5 5v3.5L5.5 16h13L17 12.5V9a5 5 0 0 0-5-5ZM10 19a2 2 0 0 0 4 0',
  comandos: 'M5 7h9M18 7h1M5 17h3M12 17h7M14 5v4M8 15v4',
  predio: 'M5 21V5l7-2v18M12 7l7 2v12M8 9h1M8 13h1M8 17h1M15 12h1M15 16h1M3 21h18',
  chat: 'M4 5h16v11H9l-5 4V5ZM8 9h8M8 12h5',
  manual: 'M5 4.5A1.5 1.5 0 0 1 6.5 3H19v15H6.5A1.5 1.5 0 0 0 5 19.5v-15ZM5 19.5A1.5 1.5 0 0 0 6.5 21H19M9 7h6M9 11h6',
}

// Navegação ocupa toda a largura; só aparecem as seções liberadas para o perfil.
export function Navegacao({ secoes, secaoAtiva, aoNavegar }) {
  const visiveis = SECOES.filter((s) => secoes.includes(s.id))
  const ativaRef = useRef(null)
  // No celular a faixa de abas rola de lado: traz a aba ativa para a vista ao trocar de seção.
  useEffect(() => {
    ativaRef.current?.scrollIntoView?.({ block: 'nearest', inline: 'center' })
  }, [secaoAtiva])
  return (
    <nav aria-label="Seções do painel">
      {visiveis.map((secao) => (
        <button
          key={secao.id}
          ref={secao.id === secaoAtiva ? ativaRef : undefined}
          type="button"
          className={secao.id === secaoAtiva ? 'nav-item ativo' : 'nav-item'}
          aria-current={secao.id === secaoAtiva ? 'page' : undefined}
          onClick={() => aoNavegar(secao.id)}
        >
          <svg className="nav-icone" viewBox="0 0 24 24" aria-hidden="true">
            <path d={ICONES[secao.id]} />
          </svg>
          <span>{secao.rotulo}</span>
        </button>
      ))}
    </nav>
  )
}
