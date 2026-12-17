import { useCallback, useEffect, useRef, useState } from 'react'
import { assinarTempoReal } from '../services/api.js'
import {
  alterarOptIn, deveNotificar, formatarNotificacao, normalizarOptIns, registrarVisto, suporteNotificacao,
} from '../utils/notificacoes.js'

const MAX_AVISOS = 3
// Logins que ativaram as notificações neste navegador (opt-in por usuário, não por navegador).
export const CHAVE_OPT_IN = 'painel-g05-notificacoes'
const janela = () => (typeof window === 'undefined' ? undefined : window)

function lerOptIns() {
  try {
    return normalizarOptIns(JSON.parse(localStorage.getItem(CHAVE_OPT_IN) ?? '[]'))
  } catch {
    return []
  }
}

function salvarOptIns(lista) {
  try {
    localStorage.setItem(CHAVE_OPT_IN, JSON.stringify(lista))
  } catch {
    // Navegação privada ou armazenamento bloqueado: o opt-in vale só nesta visita.
  }
}

// Notificações ativas de alerta (#202): todo alerta novo do SSE ("alert" com action "created") vira notificação do
// navegador, mesmo com a aba em segundo plano. Sem permissão ou sem suporte, cai no aviso dentro do painel.
// A permissão só é pedida no clique do usuário (ativar), nunca ao carregar a página.
// O backend já filtra o SSE pelo escopo do usuário (RN18). Ao sair ou expirar a sessão, os avisos e os ids vistos
// são descartados, para o próximo usuário da mesma aba não ver alertas de outro escopo.
export function useNotificacoes({ usuario, aoAbrirAlerta }) {
  const login = usuario?.login ?? null
  const [optIns, setOptIns] = useState(lerOptIns)
  const [permissao, setPermissao] = useState(() => suporteNotificacao(janela()))
  // Chrome do Android informa "granted", mas recusa new Notification(): aí o aviso interno assume.
  const [nativaRecusada, setNativaRecusada] = useState(false)
  const [avisos, setAvisos] = useState([])
  const vistosRef = useRef(new Set())
  const ativo = Boolean(login) && optIns.includes(login)
  const ativoRef = useRef(ativo)
  const aoAbrirRef = useRef(aoAbrirAlerta)

  useEffect(() => {
    ativoRef.current = ativo
    aoAbrirRef.current = aoAbrirAlerta
  }, [ativo, aoAbrirAlerta])

  const adicionarAviso = useCallback((aviso) => {
    setAvisos((atuais) => [...atuais.filter((a) => a.tag !== aviso.tag), aviso].slice(-MAX_AVISOS))
  }, [])

  const fecharAviso = useCallback((tag) => setAvisos((atuais) => atuais.filter((a) => a.tag !== tag)), [])

  // Notificação nativa. Devolve false quando não deu (sem permissão ou construtor recusado), para o chamador
  // usar o aviso interno sem erro no console.
  const mostrarNativa = useCallback((notificacao) => {
    const win = janela()
    if (suporteNotificacao(win) !== 'granted') return false
    try {
      const nativa = new win.Notification(notificacao.title, { body: notificacao.body, tag: notificacao.tag })
      nativa.onclick = () => {
        win.focus()
        aoAbrirRef.current?.()
        nativa.close()
      }
      return true
    } catch {
      setNativaRecusada(true)
      return false
    }
  }, [])

  useEffect(() => {
    if (!login) {
      // Logout ou sessão expirada: nada do usuário anterior fica na tela.
      setAvisos([])
      vistosRef.current = new Set()
      return undefined
    }
    return assinarTempoReal('alert', (evento) => {
      if (!deveNotificar(evento, vistosRef.current)) return
      registrarVisto(vistosRef.current, evento.alert.id)
      if (!ativoRef.current) return
      const notificacao = formatarNotificacao(evento.alert)
      if (!mostrarNativa(notificacao)) adicionarAviso(notificacao)
    })
  }, [login, mostrarNativa, adicionarAviso])

  // A permissão pode mudar nas configurações do navegador: confere de novo quando a aba volta ao foco.
  useEffect(() => {
    const win = janela()
    if (!win) return undefined
    const conferir = () => setPermissao(suporteNotificacao(win))
    win.addEventListener('focus', conferir)
    return () => win.removeEventListener('focus', conferir)
  }, [])

  function alterarAtivo(ligar) {
    const lista = alterarOptIn(lerOptIns(), login, ligar)
    salvarOptIns(lista)
    setOptIns(lista)
  }

  async function ativar() {
    const win = janela()
    let atual = suporteNotificacao(win)
    if (atual === 'default') {
      try {
        // Safari antigo devolve undefined (só callback): nesse caso relê a permissão.
        atual = (await win.Notification.requestPermission()) ?? suporteNotificacao(win)
      } catch {
        atual = suporteNotificacao(win)
      }
    }
    setPermissao(atual)
    alterarAtivo(true)
    if (atual !== 'granted') {
      adicionarAviso({
        tag: 'aviso-permissao',
        severidade: 'info',
        title: 'Alertas vão aparecer aqui no painel',
        body: atual === 'denied'
          ? 'O navegador bloqueou as notificações deste site. Para recebê-las fora da aba, libere nas configurações do navegador.'
          : 'Este navegador não mostra notificações do sistema para este endereço. Mantenha o painel aberto para ver os alertas.',
      })
    } else {
      fecharAviso('aviso-permissao')
    }
  }

  // Desligar também limpa os avisos que estavam na tela.
  function desativar() {
    alterarAtivo(false)
    setAvisos([])
  }

  // modo: o que de fato acontece com um alerta novo, para a dica do botão não prometer o que o navegador recusa.
  const modo = permissao === 'granted' && nativaRecusada ? 'indisponivel' : permissao
  return { ativo, modo, avisos, ativar, desativar, fecharAviso }
}
