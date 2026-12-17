import { PainelAcessibilidade } from './PainelAcessibilidade.jsx'

// Cabeçalho enxuto: modo noturno e opções de leitura; com sessão, também o botão de notificações (acoes).
// Quando há sessão, a navegação vai abaixo delas (children).
export function Header({ preferencias, alterarPreferencia, acoes, children }) {
  return (
    <header className="topo">
      <div className="topo-acoes">
        {acoes}
        <PainelAcessibilidade preferencias={preferencias} alterar={alterarPreferencia} />
      </div>
      {children}
    </header>
  )
}
