import './Notificacoes.css'

const DICAS = {
  granted: 'Os alertas novos aparecem como notificação do sistema, mesmo com a aba em segundo plano.',
  denied: 'O navegador bloqueou as notificações deste site: os alertas novos aparecem num aviso dentro do painel.',
  indisponivel: 'Este navegador não mostra notificações do sistema aqui: os alertas novos aparecem num aviso dentro do painel.',
  default: 'Ao ativar, o navegador pede sua permissão para mostrar os alertas novos.',
}

function IconeSino({ ativo }) {
  return (
    <svg className="notificacoes-icone" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true" focusable="false">
      <path d="M12 3a6 6 0 0 0-6 6v3.6L4.3 15.5A1 1 0 0 0 5.2 17h13.6a1 1 0 0 0 .9-1.5L18 12.6V9a6 6 0 0 0-6-6Z"
        fill={ativo ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
      <path d="M9.5 19.5a2.5 2.5 0 0 0 5 0" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
      {!ativo && <path d="M4 4l16 16" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />}
    </svg>
  )
}

// Liga e desliga as notificações de alerta. A permissão do navegador só é pedida aqui, no clique.
export function BotaoNotificacoes({ ativo, permissao, aoAtivar, aoDesativar }) {
  const dica = ativo ? DICAS[permissao] : DICAS.default
  return (
    <button
      type="button"
      className="botao-icone com-texto notificacoes-botao"
      aria-pressed={ativo}
      title={dica}
      onClick={ativo ? aoDesativar : aoAtivar}
    >
      <IconeSino ativo={ativo} />
      <span className="rotulo-botao">{ativo ? 'Notificações ligadas' : 'Ativar notificações'}</span>
    </button>
  )
}

// Aviso dentro do painel: usado quando a notificação do sistema não está disponível ou foi negada.
export function AvisosNotificacao({ avisos, aoFechar, aoAbrir }) {
  return (
    // Cada aviso já é uma região viva pelo role (crítico interrompe, o resto espera), então o contêiner não
    // repete aria-live: senão alguns leitores de tela anunciam o crítico duas vezes.
    <div className="notificacoes-avisos">
      {avisos.map((aviso) => (
        <div
          key={aviso.tag}
          className={`notificacoes-aviso ${aviso.severidade}`}
          role={aviso.severidade === 'critico' ? 'alert' : 'status'}
        >
          <div className="notificacoes-aviso-texto">
            <strong>{aviso.title}</strong>
            {aviso.body.split('\n').map((linha, indice) => <p key={indice}>{linha}</p>)}
          </div>
          <div className="notificacoes-aviso-acoes">
            {aoAbrir && aviso.severidade !== 'info' && (
              <button
                type="button"
                className="botao"
                onClick={() => {
                  aoFechar(aviso.tag)
                  aoAbrir()
                }}
              >
                Ver
              </button>
            )}
            <button type="button" className="notificacoes-fechar" aria-label={`Fechar aviso: ${aviso.title}`} onClick={() => aoFechar(aviso.tag)}>
              ✕
            </button>
          </div>
        </div>
      ))}
    </div>
  )
}
