// Camada única de acesso a dados do frontend. Com VITE_API_URL no .env, telemetria, histórico, alertas e ciência
// vêm do backend real (src/backend). Sem ela, o npm run dev usa os dados simulados (mockLogin.js e
// mockTelemetria.js) e o build de produção mostra a tela de configuração (#229).
//
// Rotas do backend usadas (guia: document/outros/guia_api_integracao_front_back.md):
//   POST /api/auth/login                     { user_id, senha } -> { access_token, user: { user_id, perfil } }
//   GET  /api/devices/{id}/latest            -> { device: { situacao_efetiva, intervalo_publicacao_s, ... }, readings }
//   GET  /api/devices/{id}/readings?grandeza&from&to&limit  -> { readings } em ordem cronológica (RF015)
//   GET  /api/devices/{id}                   -> sensores do nó (para saber a grandeza de cada alerta)
//   GET  /api/alerts?deviceId={id}           -> { alerts } com status ativo | ciente | encerrado
//   POST /api/alerts/{id}/ack                sem corpo: quem registra é o usuário do token; o backend também
//                                            publica o ciencia_alerta no nó (RF031, RN16, RN18)
//   POST /api/devices/{id}/commands          { comando: "intervalo_publicacao", valor } publicado em .../cmd (RF030)
//   GET  /api/devices/{id}/commands          últimos comandos do nó, com quem enviou e o status
//   GET  /api/stream?token=                  SSE com os eventos telemetry, device_status, alert e command (RF014)
//   GET  /api/properties/{id}/profile        perfil/planta de andares e sensores persistido no SQLite (#227/#209)
//   PUT  /api/properties/{id}/profile        salva alterações do perfil/planta do prédio no SQLite (gestor/admin)
//   GET  /api/properties/{id}/sustainability relatório ESG/LEED real por período (analista/gestor/admin)
//   GET  /api/properties/{id}/export.csv     exportação CSV fiel das leituras reais da propriedade (RN21)
//
// As respostas são convertidas aqui para o formato que os componentes já usam, então eles não mudam com a API.
// Comentários de chamado e chat ficam salvos só no navegador (mockColaboracao.js), porque o backend não tem rotas para eles.
import {
  assinarColaboracaoMock, comentarMock, comentariosMock, enviarChatMock, mensagensChatMock,
} from './mockColaboracao.js'
import { PREDIOS } from '../config/acesso.js'
import {
  converterAlerta, converterHistorico, converterSustentabilidade, converterTelemetria,
} from '../utils/conversoesApi.js'
import { converterComando } from '../utils/comandos.js'

export { CANAL_GERAL } from './mockColaboracao.js'

export const API_URL = import.meta.env.VITE_API_URL?.replace(/\/$/, '') ?? ''
export const DEVICE_ID = import.meta.env.VITE_DEVICE_ID ?? 'ESP32-T26-G05'
export const PROPRIEDADE_ID = import.meta.env.VITE_PROPRIEDADE_ID ?? 'prop-01'
export const USANDO_MOCK = !API_URL
// Build de produção sem VITE_API_URL: o painel não tem de onde tirar os dados e mostra como configurar.
export const FALTA_CONFIGURAR_API = USANDO_MOCK && !import.meta.env.DEV

// Dados simulados em arquivos separados, baixados só quando um prédio demonstrativo é aberto (ou no npm run dev).
const mockTelemetria = () => import('./mockTelemetria.js')
const mockSustentabilidade = () => import('./mockSustentabilidade.js')

// Prédios sem nó cadastrado no backend (simulado: true em acesso.js) seguem com dados demonstrativos rotulados.
const NOS_SIMULADOS = new Set(PREDIOS.filter((p) => p.simulado).map((p) => p.deviceId))
const PROPRIEDADES_SIMULADAS = new Set(PREDIOS.filter((p) => p.simulado).map((p) => p.id))
export const noSimulado = (deviceId) => USANDO_MOCK || NOS_SIMULADOS.has(deviceId)
export const propriedadeSimulada = (propriedadeId) => USANDO_MOCK || PROPRIEDADES_SIMULADAS.has(propriedadeId)

// ---------- Sessão ----------

const CHAVE_TOKEN = 'painel-g05-token'
const lerToken = () => { try { return sessionStorage.getItem(CHAVE_TOKEN) } catch { return null } }
const gravarToken = (token) => {
  try {
    if (token) sessionStorage.setItem(CHAVE_TOKEN, token)
    else sessionStorage.removeItem(CHAVE_TOKEN)
  } catch { /* navegador sem sessionStorage: a sessão dura só enquanto a aba estiver aberta */ }
}

// Avisa o App quando o backend recusa o token (sessão expirada por inatividade, RNF16).
const ouvintesSessao = new Set()
export function aoExpirarSessao(callback) {
  ouvintesSessao.add(callback)
  return () => ouvintesSessao.delete(callback)
}

function encerrarLocalmente() {
  gravarToken(null)
  fecharTempoReal()
}

async function requisitar(caminho, opcoes = {}, { autenticar = true, formato = 'json' } = {}) {
  const token = lerToken()
  const resposta = await fetch(`${API_URL}${caminho}`, {
    ...opcoes,
    headers: {
      Accept: formato === 'texto' ? 'text/csv, text/plain' : 'application/json',
      ...(opcoes.body && { 'Content-Type': 'application/json' }),
      ...(autenticar && token && { Authorization: `Bearer ${token}` }),
    },
  })
  if (resposta.ok) return formato === 'texto' ? resposta.text() : resposta.json()

  const corpo = await resposta.json().catch(() => ({}))
  if (resposta.status === 401 && autenticar) {
    encerrarLocalmente()
    ouvintesSessao.forEach((callback) => callback())
    throw new Error('Sessão expirada. Entre novamente.')
  }
  if (resposta.status === 429) {
    const segundos = resposta.headers.get('Retry-After')
    throw new Error(`Muitas consultas seguidas. Tente de novo${segundos ? ` em ${segundos} s` : ' em instantes'}.`)
  }
  const erro = new Error(corpo.error || `Falha ao consultar a API (HTTP ${resposta.status})`)
  erro.status = resposta.status
  throw erro
}

const dispositivo = (deviceId) => `/api/devices/${encodeURIComponent(deviceId)}`

// Login: devolve { user_id, perfil } (perfil: tecnico | gestor | analista_sustentabilidade) e guarda o token.
export async function entrar(login, senha) {
  if (USANDO_MOCK) {
    // O login de demonstração (senha fixa) só existe no npm run dev: o Vite remove este bloco do build de produção.
    if (import.meta.env.DEV) {
      const { loginMock } = await import('./mockLogin.js')
      return loginMock(login, senha)
    }
    throw new Error('Painel sem VITE_API_URL: configure a URL da API e gere o build de novo.')
  }
  try {
    const resposta = await requisitar('/api/auth/login', {
      method: 'POST', body: JSON.stringify({ user_id: login, senha }),
    }, { autenticar: false })
    gravarToken(resposta.access_token)
    return { user_id: resposta.user.user_id, perfil: resposta.user.perfil }
  } catch (e) {
    throw new Error(e.status === 401 ? 'Login ou senha inválidos.' : e.message)
  }
}

export function encerrarSessao() {
  if (USANDO_MOCK || !lerToken()) return
  requisitar('/api/auth/logout', { method: 'POST' }).catch(() => {})
  encerrarLocalmente()
}

// ---------- Telemetria e histórico ----------

export async function buscarTelemetria(deviceId = DEVICE_ID) {
  if (noSimulado(deviceId)) return (await mockTelemetria()).telemetriaMock(deviceId)
  return converterTelemetria(await requisitar(`${dispositivo(deviceId)}/latest`))
}

const LIMITE_LEITURAS = 1000 // teto do backend por consulta
const isoSemMs = (ms) => new Date(ms).toISOString().replace(/\.\d{3}Z$/, 'Z')

// fimMs (opcional): fim do intervalo escolhido pelo usuário; a janela vai de fimMs - janelaMin até fimMs.
export async function buscarHistorico(grandeza, janelaMin, deviceId = DEVICE_ID, fimMs) {
  if (noSimulado(deviceId)) return (await mockTelemetria()).historicoMock(grandeza, janelaMin, deviceId, fimMs)
  const ate = fimMs ?? Date.now()
  const query = new URLSearchParams({
    grandeza, from: isoSemMs(ate - janelaMin * 60_000), to: isoSemMs(ate), limit: String(LIMITE_LEITURAS),
  })
  return converterHistorico(await requisitar(`${dispositivo(deviceId)}/readings?${query}`), grandeza, janelaMin)
}

// ---------- Alertas ----------

const sensoresPorNo = new Map()
async function sensoresDo(deviceId) {
  if (!sensoresPorNo.has(deviceId)) {
    const pedido = requisitar(dispositivo(deviceId))
      .then(({ device }) => new Map(device.sensores.map((s) => [s.id, { grandeza: s.grandeza, unidade: s.unidade }])))
    sensoresPorNo.set(deviceId, pedido)
    pedido.catch(() => sensoresPorNo.delete(deviceId))
  }
  return sensoresPorNo.get(deviceId)
}

export async function buscarAlertas(deviceId = DEVICE_ID) {
  if (noSimulado(deviceId)) return (await mockTelemetria()).alertasMock(deviceId)
  const [{ alerts }, sensores] = await Promise.all([
    requisitar(`/api/alerts?${new URLSearchParams({ deviceId })}`),
    sensoresDo(deviceId),
  ])
  return alerts.map((a) => converterAlerta(a, sensores))
}

// Só técnico e administrador registram ciência (RN18); o backend usa o usuário do token, não o userId.
// entregueAoNo: true quando o ciencia_alerta foi publicado para o nó, false quando a publicação falhou
// e null quando o backend está sem broker (a ciência fica registrada só no sistema).
export async function registrarCiencia(alertaId, userId, deviceId = DEVICE_ID) {
  if (noSimulado(deviceId)) {
    const { cienciaMock } = await mockTelemetria()
    return { ...(await cienciaMock(alertaId, userId)), entregueAoNo: null }
  }
  const { command_dispatched: entregueAoNo } = await requisitar(
    `/api/alerts/${encodeURIComponent(alertaId)}/ack`, { method: 'POST' },
  )
  const atualizados = await buscarAlertas(deviceId)
  return { ...atualizados.find((a) => a.id === alertaId), entregueAoNo: entregueAoNo ?? null }
}

// ---------- Comandos remotos ----------

// Intervalo de publicação do nó (RF030). Só gestor e administrador enviam (RN18); o backend recusa os demais.
// Devolve { id, valor, status, em }: status "publicado" quando o comando chegou ao broker.
export async function enviarIntervalo(segundos, deviceId = DEVICE_ID) {
  if (noSimulado(deviceId)) {
    const { comandoMock } = await mockTelemetria()
    const resposta = await comandoMock({ comando: 'intervalo_publicacao', valor: segundos, device_id: deviceId })
    return { id: null, comando: resposta.comando, valor: resposta.valor, status: 'publicado', em: resposta.em }
  }
  const { command } = await requisitar(`${dispositivo(deviceId)}/commands`, {
    method: 'POST', body: JSON.stringify({ comando: 'intervalo_publicacao', valor: segundos }),
  })
  return converterComando(command)
}

export async function buscarComandos(deviceId = DEVICE_ID) {
  if (noSimulado(deviceId)) return []
  const { commands } = await requisitar(`${dispositivo(deviceId)}/commands`)
  return commands.map(converterComando)
}

// ---------- Tempo real (SSE) ----------

// Uma única conexão SSE por aba, compartilhada pelos componentes. Cada evento chega aos ouvintes do tipo.
const ouvintes = {
  telemetry: new Set(), device_status: new Set(), alert: new Set(), command: new Set(), conexao: new Set(),
}
let fonte = null

function avisar(tipo, dados) {
  ouvintes[tipo].forEach((callback) => callback(dados))
}

function abrirTempoReal() {
  const token = lerToken()
  if (fonte || !token || typeof EventSource === 'undefined') return
  fonte = new EventSource(`${API_URL}/api/stream?${new URLSearchParams({ token })}`)
  fonte.addEventListener('connected', () => avisar('conexao', true))
  fonte.onerror = () => avisar('conexao', false) // o navegador tenta reconectar sozinho
  for (const tipo of ['telemetry', 'device_status', 'alert', 'command']) {
    fonte.addEventListener(tipo, (evento) => {
      try { avisar(tipo, JSON.parse(evento.data)) } catch { /* evento malformado: ignora */ }
    })
  }
}

function fecharTempoReal() {
  fonte?.close()
  fonte = null
  avisar('conexao', false)
}

// tipo: telemetry | device_status | alert | command | conexao (true/false). Devolve a função que cancela a assinatura.
// Com dados simulados não há SSE: os componentes seguem só com a consulta periódica.
export function assinarTempoReal(tipo, callback) {
  if (USANDO_MOCK) return () => {}
  ouvintes[tipo].add(callback)
  abrirTempoReal()
  return () => {
    ouvintes[tipo].delete(callback)
    if (Object.values(ouvintes).every((lista) => lista.size === 0)) fecharTempoReal()
  }
}

// ---------- Perfil do prédio e Sustentabilidade (integrados à API real — #209) ----------

const propriedade = (propriedadeId) => `/api/properties/${encodeURIComponent(propriedadeId)}`

export async function buscarPerfil(propriedadeId = PROPRIEDADE_ID) {
  if (propriedadeSimulada(propriedadeId)) return (await mockTelemetria()).perfilMock(propriedadeId)
  const { profile } = await requisitar(`${propriedade(propriedadeId)}/profile`)
  return profile
}

export async function salvarPerfil(perfil, propriedadeId = PROPRIEDADE_ID) {
  if (propriedadeSimulada(propriedadeId)) return (await mockTelemetria()).salvarPerfilMock(perfil, propriedadeId)
  const { profile } = await requisitar(`${propriedade(propriedadeId)}/profile`, {
    method: 'PUT',
    body: JSON.stringify(perfil),
  })
  return profile
}

export async function buscarSustentabilidade(propriedadeId, de, ate) {
  if (propriedadeSimulada(propriedadeId)) {
    const simulado = await (await mockSustentabilidade()).sustentabilidadeMock(propriedadeId, de, ate)
    return { ...simulado, fonte: 'simulado' }
  }
  const query = new URLSearchParams({
    from: `${de}T00:00:00Z`,
    to: `${ate}T23:59:59Z`,
  })
  const resposta = await requisitar(`${propriedade(propriedadeId)}/sustainability?${query}`)
  return converterSustentabilidade(resposta, de, ate)
}

export async function baixarCsvSustentabilidade(propriedadeId, de, ate) {
  if (propriedadeSimulada(propriedadeId)) return (await mockSustentabilidade()).exportarCsvMock(propriedadeId, de, ate)
  const query = new URLSearchParams({
    from: `${de}T00:00:00Z`,
    to: `${ate}T23:59:59Z`,
  })
  return requisitar(`${propriedade(propriedadeId)}/export.csv?${query}`, {}, { formato: 'texto' })
}

// ---------- Colaboração (salva só no navegador) ----------

// Comentários de um chamado e chat: o backend ainda não tem rotas para eles, então ficam no localStorage.
export function buscarComentarios(alertaId) {
  return comentariosMock(alertaId)
}

export function comentarChamado(alertaId, autor, texto) {
  return comentarMock(alertaId, autor, texto)
}

export function buscarMensagensChat(canal, usuario) {
  return mensagensChatMock(canal, usuario)
}

export function enviarMensagemChat(canal, usuario, texto) {
  return enviarChatMock(canal, usuario, texto)
}

export function assinarColaboracao(aoMudar) {
  return assinarColaboracaoMock(aoMudar)
}
