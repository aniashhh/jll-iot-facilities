import { useId, useState } from 'react'
import { MAX_MENSAGEM, validarMensagem } from '../utils/validacao.js'
import './Mensagens.css'

const horario = (iso) => new Date(iso).toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })

// Lista de mensagens com a identificação de quem mandou (login e cargo) e o horário.
// O texto é exibido como texto puro (o React escapa), nunca como HTML.
export function ListaMensagens({ mensagens, loginAtual, vazio }) {
  if (!mensagens.length) return <p className="discreto">{vazio}</p>
  return (
    <ol className="mensagens">
      {mensagens.map((m) => (
        <li key={m.id} className={m.autor === loginAtual ? 'mensagem minha' : 'mensagem'}>
          <p className="mensagem-autor">
            <strong>{m.autor === loginAtual ? 'Você' : m.autor}</strong>
            <span className="discreto"> · {m.cargo} · <time dateTime={m.em}>{horario(m.em)}</time></span>
          </p>
          <p className="mensagem-texto">{m.texto}</p>
        </li>
      ))}
    </ol>
  )
}

// Campo de envio: valida antes de mandar e, se o envio falhar, mantém o texto digitado.
// Enter envia; Shift + Enter quebra a linha.
export function FormMensagem({ rotulo, botao = 'Enviar', aoEnviar }) {
  const [texto, setTexto] = useState('')
  const [erro, setErro] = useState(null)
  const [enviando, setEnviando] = useState(false)
  const campoId = useId()
  const erroId = useId()

  async function enviar(evento) {
    evento.preventDefault()
    const validacao = validarMensagem(texto)
    if (!validacao.ok) {
      setErro(validacao.erro)
      return
    }
    setEnviando(true)
    setErro(null)
    try {
      await aoEnviar(validacao.valor)
      setTexto('')
    } catch (e) {
      setErro(e.message || 'Não foi possível enviar. Tente de novo.')
    } finally {
      setEnviando(false)
    }
  }

  function aoTeclar(evento) {
    if (evento.key !== 'Enter' || evento.shiftKey) return
    evento.preventDefault()
    evento.currentTarget.form?.requestSubmit()
  }

  return (
    <form className="form-mensagem" onSubmit={enviar} noValidate>
      <label htmlFor={campoId} className="sr-only">{rotulo}</label>
      <textarea
        id={campoId}
        rows={2}
        maxLength={MAX_MENSAGEM}
        placeholder={rotulo}
        value={texto}
        aria-invalid={erro ? 'true' : undefined}
        aria-describedby={erro ? erroId : undefined}
        onChange={(e) => { setTexto(e.target.value); setErro(null) }}
        onKeyDown={aoTeclar}
      />
      <button type="submit" className="botao" disabled={enviando}>{enviando ? 'Enviando...' : botao}</button>
      {erro && <p id={erroId} className="feedback erro" role="alert">{erro}</p>}
    </form>
  )
}
