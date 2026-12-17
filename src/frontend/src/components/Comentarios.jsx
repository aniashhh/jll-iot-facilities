import { useEffect, useState } from 'react'
import { assinarColaboracao, buscarComentarios, comentarChamado } from '../services/api.js'
import { FormMensagem, ListaMensagens } from './Mensagens.jsx'

// Comentários de um chamado: o técnico registra o que encontrou e o gestor acompanha e responde no mesmo lugar.
export function Comentarios({ alertaId, usuario }) {
  const [comentarios, setComentarios] = useState([])
  const [erro, setErro] = useState(null)
  const [versao, setVersao] = useState(0)

  useEffect(() => assinarColaboracao(() => setVersao((v) => v + 1)), [])

  useEffect(() => {
    let ativo = true
    buscarComentarios(alertaId)
      .then((lista) => { if (ativo) setComentarios(Array.isArray(lista) ? lista : []) })
      .catch((e) => { if (ativo) setErro(e.message || 'Falha ao carregar os comentários.') })
    return () => { ativo = false }
  }, [alertaId, versao])

  async function comentar(texto) {
    const novo = await comentarChamado(alertaId, usuario, texto)
    setComentarios((atuais) => [...atuais, novo])
  }

  return (
    <details className="comentarios">
      <summary className={comentarios.length ? 'tem-comentarios' : undefined}>
        Comentários ({comentarios.length})
      </summary>
      <p className="discreto">Por enquanto, os comentários ficam salvos só neste navegador.</p>
      {erro && <p className="feedback erro" role="alert">{erro}</p>}
      <ListaMensagens mensagens={comentarios} loginAtual={usuario.login} vazio="Nenhum comentário ainda." />
      <FormMensagem rotulo="Escreva um comentário sobre o chamado" botao="Comentar" aoEnviar={comentar} />
    </details>
  )
}
