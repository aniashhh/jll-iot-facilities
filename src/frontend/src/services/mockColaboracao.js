// Comentários dos chamados e chat simulados. Ficam no localStorage para aparecerem a outro perfil
// depois de trocar de login e em outra aba do mesmo navegador (evento "storage").
// shortcut: compartilhado só dentro deste navegador; a API real (rotas propostas em api.js) leva às outras pessoas.
import { validarMensagem } from '../utils/validacao.js'

const CHAVE_COMENTARIOS = 'painel-g05-comentarios'
const CHAVE_CHAT = 'painel-g05-chat'
export const CANAL_GERAL = 'geral'
const LATENCIA_MS = 250
const memoria = {}

const esperar = () => new Promise((resolve) => setTimeout(resolve, LATENCIA_MS))

function ler(chave) {
  try {
    const salvo = JSON.parse(localStorage.getItem(chave))
    if (salvo && typeof salvo === 'object') return salvo
  } catch {
    // Armazenamento bloqueado ou corrompido: usa a cópia em memória.
  }
  return memoria[chave] ?? {}
}

function gravar(chave, valor) {
  memoria[chave] = valor
  try {
    localStorage.setItem(chave, JSON.stringify(valor))
  } catch {
    // Armazenamento bloqueado: a mensagem vale só até recarregar a página.
  }
}

function novaMensagem(autor, texto) {
  const validacao = validarMensagem(texto)
  if (!validacao.ok) throw new Error(validacao.erro)
  return { id: crypto.randomUUID(), autor: autor.login, cargo: autor.cargo, texto: validacao.valor, em: new Date().toISOString() }
}

function acrescentar(chave, grupo, mensagem) {
  const todos = ler(chave)
  gravar(chave, { ...todos, [grupo]: [...(todos[grupo] ?? []), mensagem] })
  return mensagem
}

export async function comentariosMock(alertaId) {
  await esperar()
  return ler(CHAVE_COMENTARIOS)[alertaId] ?? []
}

export async function comentarMock(alertaId, autor, texto) {
  await esperar()
  return acrescentar(CHAVE_COMENTARIOS, alertaId, novaMensagem(autor, texto))
}

// Chat geral para todos; o de cada prédio só para quem trabalha nele.
function verificarAcesso(canal, usuario) {
  if (canal !== CANAL_GERAL && !usuario.predios.includes(canal)) throw new Error('Você não tem acesso ao chat deste prédio.')
}

export async function mensagensChatMock(canal, usuario) {
  await esperar()
  verificarAcesso(canal, usuario)
  return ler(CHAVE_CHAT)[canal] ?? []
}

export async function enviarChatMock(canal, usuario, texto) {
  await esperar()
  verificarAcesso(canal, usuario)
  return acrescentar(CHAVE_CHAT, canal, novaMensagem(usuario, texto))
}

// Avisa quando outra aba grava comentários ou mensagens.
export function assinarColaboracaoMock(aoMudar) {
  const aoArmazenar = (evento) => {
    if (evento.key === CHAVE_COMENTARIOS || evento.key === CHAVE_CHAT) aoMudar()
  }
  window.addEventListener('storage', aoArmazenar)
  return () => window.removeEventListener('storage', aoArmazenar)
}
