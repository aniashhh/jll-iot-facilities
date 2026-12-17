import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { CANAL_GERAL, assinarColaboracao, buscarMensagensChat, enviarMensagemChat } from '../services/api.js'
import { FormMensagem, ListaMensagens } from './Mensagens.jsx'

// Chat da comunidade: um canal geral para todos e um canal por prédio, só para quem trabalha nele.
export function ChatSection({ usuario, predios }) {
  const canais = useMemo(() => [
    { id: CANAL_GERAL, nome: 'Geral', descricao: 'Todos os prédios' },
    ...predios.map((p) => ({ id: p.id, nome: p.nome, descricao: 'Equipe deste prédio' })),
  ], [predios])
  const [canalId, setCanalId] = useState(CANAL_GERAL)
  const [mensagens, setMensagens] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [versao, setVersao] = useState(0)
  const listaRef = useRef(null)
  const tituloId = useId()
  const canal = canais.find((c) => c.id === canalId) ?? canais[0]

  useEffect(() => assinarColaboracao(() => setVersao((v) => v + 1)), [])

  useEffect(() => {
    let ativo = true
    setCarregando(true)
    setErro(null)
    buscarMensagensChat(canal.id, usuario)
      .then((lista) => { if (ativo) setMensagens(Array.isArray(lista) ? lista : []) })
      .catch((e) => { if (ativo) setErro(e.message || 'Falha ao carregar as mensagens.') })
      .finally(() => { if (ativo) setCarregando(false) })
    return () => { ativo = false }
  }, [canal.id, usuario, versao])

  // Mantém a conversa rolada até a mensagem mais recente, sem rolar a página inteira.
  useEffect(() => {
    const lista = listaRef.current
    if (lista) lista.scrollTop = lista.scrollHeight
  }, [mensagens])

  async function enviar(texto) {
    const nova = await enviarMensagemChat(canal.id, usuario, texto)
    setMensagens((atuais) => [...atuais, nova])
  }

  // Sem rota de chat no backend, as mensagens ficam no localStorage: só aparecem neste navegador.
  const aviso = (canal.id === CANAL_GERAL
    ? 'Canal de todas as pessoas do painel.'
    : `Canal de quem trabalha no ${canal.nome}.`) + ' Por enquanto, as mensagens ficam salvas só neste navegador.'

  return (
    <section className="painel chat" aria-labelledby={tituloId}>
      <h2 id={tituloId} className="titulo-secao">Chat</h2>
      <div className="chat-corpo">
        <div className="chat-canais" data-tour="chat-canais" role="group" aria-label="Canais do chat">
          {canais.map((c) => (
            <button
              key={c.id}
              type="button"
              className={c.id === canal.id ? 'chat-canal ativo' : 'chat-canal'}
              aria-pressed={c.id === canal.id}
              onClick={() => setCanalId(c.id)}
            >
              <span className="perfil-nome"># {c.nome}</span>
              <span className="discreto">{c.descricao}</span>
            </button>
          ))}
        </div>
        <div className="chat-conversa" data-tour="chat-conversa">
          <p className="discreto">{aviso}</p>
          <div ref={listaRef} className="chat-mensagens" aria-live="polite" aria-busy={carregando}>
            {erro && <p className="feedback erro" role="alert">{erro}</p>}
            {carregando && !mensagens.length
              ? <p className="feedback carregando">Carregando mensagens...</p>
              : <ListaMensagens mensagens={mensagens} loginAtual={usuario.login} vazio="Nenhuma mensagem ainda. Comece a conversa." />}
          </div>
          <FormMensagem key={canal.id} rotulo={`Mensagem para # ${canal.nome}`} aoEnviar={enviar} />
        </div>
      </div>
    </section>
  )
}
