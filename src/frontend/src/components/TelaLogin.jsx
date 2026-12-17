import { useId, useState } from 'react'
import { usuarioDaSessao } from '../config/acesso.js'
import { entrar } from '../services/api.js'
import './Acesso.css'

// Build de produção sem VITE_API_URL: em vez do login, explica como ligar o painel à API (#229).
export function TelaConfiguracao() {
  const tituloId = useId()
  return (
    <section className="acesso" aria-labelledby={tituloId}>
      <LogosAcesso />
      <h1 id={tituloId}>Painel sem API configurada</h1>
      <p className="feedback erro" role="alert">Este build não sabe o endereço do backend, então não há como entrar.</p>
      <ol className="acesso-passos">
        <li>Em <code>src/frontend/.env</code>, preencha <code>VITE_API_URL</code> com a URL da API (local: <code>http://127.0.0.1:3001</code>).</li>
        <li>Gere o build de novo com <code>npm run build</code>.</li>
      </ol>
      <p className="discreto">Detalhes no <code>README.md</code> do frontend e na Seção 4.6 do manual.</p>
    </section>
  )
}

function LogosAcesso() {
  return (
    <div className="acesso-logos">
      <img src="/jll.svg" alt="JLL" className="logo-jll" />
      <span className="logos-divisor" aria-hidden="true" />
      <img src="/inteli.png" alt="Inteli - Instituto de Tecnologia e Liderança" className="logo-inteli" />
    </div>
  )
}

// Tela de entrada com login e senha. O perfil (técnico, gestor ou analista) vem da resposta do login.
export function TelaLogin({ aoEntrar, aviso }) {
  const [login, setLogin] = useState('')
  const [senha, setSenha] = useState('')
  const [erro, setErro] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const tituloId = useId()
  const loginId = useId()
  const senhaId = useId()
  const erroId = useId()

  async function enviar(evento) {
    evento.preventDefault()
    if (!login.trim() || !senha) {
      setErro('Informe o login e a senha.')
      return
    }
    setEnviando(true)
    setErro(null)
    try {
      const usuario = usuarioDaSessao(await entrar(login.trim(), senha))
      if (!usuario) throw new Error('Perfil sem acesso a este painel.')
      aoEntrar(usuario)
    } catch (e) {
      setErro(e.message || 'Não foi possível entrar. Tente de novo.')
      setEnviando(false)
    }
  }

  const descricaoErro = erro ? erroId : undefined
  return (
    <section className="acesso" aria-labelledby={tituloId}>
      <LogosAcesso />
      <h1 id={tituloId}>Monitoramento de Facilities</h1>
      <p className="discreto">JLL Corporate Solutions · Entre com o seu login</p>
      {aviso && !erro && <p className="feedback" role="status">{aviso}</p>}
      <form className="acesso-form" onSubmit={enviar} noValidate>
        <div className="campo">
          <label htmlFor={loginId}>Login</label>
          <input
            id={loginId}
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            value={login}
            aria-invalid={erro ? 'true' : undefined}
            aria-describedby={descricaoErro}
            onChange={(e) => { setLogin(e.target.value); setErro(null) }}
          />
        </div>
        <div className="campo">
          <label htmlFor={senhaId}>Senha</label>
          <input
            id={senhaId}
            type="password"
            autoComplete="current-password"
            value={senha}
            aria-invalid={erro ? 'true' : undefined}
            aria-describedby={descricaoErro}
            onChange={(e) => { setSenha(e.target.value); setErro(null) }}
          />
        </div>
        {erro && <p id={erroId} className="feedback erro" role="alert">{erro}</p>}
        <button type="submit" className="botao acesso-entrar" disabled={enviando}>
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
    </section>
  )
}
