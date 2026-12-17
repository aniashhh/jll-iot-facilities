import { useEffect, useState } from 'react'
import { buscarPerfil, salvarPerfil } from '../services/api.js'
import { perfilValido } from '../utils/perfilPredio.js'

// Perfil do prédio compartilhado entre a tela Início (ilustração) e a tela Prédio (edição).
// salvar() aplica a mudança na hora e desfaz se o backend recusar, para a ilustração nunca mostrar um prédio que não foi salvo.
export function usePerfil(propriedadeId) {
  const [perfil, setPerfil] = useState(null)
  const [erro, setErro] = useState(null)
  const [salvando, setSalvando] = useState(false)

  useEffect(() => {
    if (!propriedadeId) return undefined
    let ativo = true
    setPerfil(null)
    buscarPerfil(propriedadeId)
      .then((resposta) => {
        if (!ativo) return
        if (!perfilValido(resposta)) throw new Error('O perfil do prédio recebido está incompleto ou inválido')
        setPerfil(resposta)
      })
      .catch((e) => { if (ativo) setErro(e.message || 'Falha ao carregar o perfil do prédio') })
    return () => { ativo = false }
  }, [propriedadeId])

  async function salvar(novo) {
    const anterior = perfil
    setPerfil(novo)
    setSalvando(true)
    setErro(null)
    try {
      const salvo = await salvarPerfil(novo, propriedadeId)
      setPerfil(salvo)
      return { ok: true }
    } catch (e) {
      setPerfil(anterior)
      const mensagem = e.message || 'Falha ao salvar o perfil do prédio'
      setErro(mensagem)
      return { ok: false, erro: mensagem }
    } finally {
      setSalvando(false)
    }
  }

  return { perfil, erro, salvando, salvar }
}
