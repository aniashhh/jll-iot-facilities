// Dados simulados enquanto a API real não está integrada. Segue o contrato de api.js.
// Cenários pela URL, para demonstrar os estados do painel:
//   ?cenario=offline          -> nó marcado offline pelo Last Will
//   ?cenario=sem-comunicacao  -> nó online, mas última leitura antiga (RN11)
import { GRANDEZAS } from '../config/grandezas.js'
import { PREDIOS, predioPorId } from '../config/acesso.js'
import { PERFIL_PADRAO, perfilValido } from '../utils/perfilPredio.js'

const DEVICE_PADRAO = 'ESP32-T26-G05'
const BASES = { vazao: 6, volume_acumulado: 120, corrente: 9, tensao: 127, potencia_aparente: 1150,
  consumo_acumulado: 3.2, temperatura: 24, umidade: 55, vibracao: 0.5, rssi: -62 }
const SENSORES = { vazao: 'YF-S201', volume_acumulado: 'YF-S201', corrente: 'SCT-013', tensao: 'ZMPT101B',
  potencia_aparente: 'SCT-013', consumo_acumulado: 'SCT-013', temperatura: 'BME280', umidade: 'BME280', vibracao: 'HW-072', rssi: 'ESP32' }

const acumulados = { volume_acumulado: BASES.volume_acumulado, consumo_acumulado: BASES.consumo_acumulado }
const INCREMENTOS = { volume_acumulado: 0.5, consumo_acumulado: 0.0016 }

function proximoValor(chave) {
  if (chave in acumulados) {
    acumulados[chave] += INCREMENTOS[chave]
    return acumulados[chave]
  }
  return BASES[chave] * (1 + (Math.random() - 0.5) * 0.1)
}

function leitura(grandeza, timestamp, deviceId) {
  const base = { device_id: deviceId, sensor_id: SENSORES[grandeza.chave], grandeza: grandeza.chave,
    unidade: grandeza.unidade, timestamp, ts_confiavel: true, origem: 'bancada_fisica', reenviada: false }
  // Vibração: de vez em quando chega fora da faixa física do sensor -> inválida.
  if (grandeza.chave === 'vibracao' && Math.random() < 0.2) return { ...base, valor: null, qualidade: 'invalida' }
  return { ...base, valor: proximoValor(grandeza.chave), qualidade: 'valida' }
}

const cenarioAtual = () => new URLSearchParams(window.location.search).get('cenario')
const esperar = (ms) => new Promise((resolve) => setTimeout(resolve, ms))
const LATENCIA_MS = 600

// Intervalo vigente no nó simulado; muda quando o comando intervalo_publicacao é aceito (RF030).
let intervaloS = 5

export async function telemetriaMock(deviceId = DEVICE_PADRAO) {
  const cenario = cenarioAtual()
  const atrasoMs = cenario === 'sem-comunicacao' || cenario === 'offline' ? 5 * 60_000 : 0
  const timestamp = new Date(Date.now() - atrasoMs).toISOString()
  const propriedade = PREDIOS.find((p) => p.deviceId === deviceId)?.id ?? 'prop-01'
  return {
    device_id: deviceId,
    propriedade,
    status: cenario === 'offline' ? 'offline' : 'online',
    intervalo_publicacao_s: intervaloS,
    leituras: GRANDEZAS.map((g) => leitura(g, timestamp, deviceId)),
  }
}

// Histórico simulado: uma leitura a cada 5 s, com uma lacuna de 10 min (nó sem comunicação)
// e leituras inválidas esparsas, para o gráfico mostrar as duas situações (RF015, RN12).
// fimMs: fim da janela (padrão: agora), para consultar um intervalo de datas no passado.
export async function historicoMock(grandeza, janelaMin, deviceId = DEVICE_PADRAO, fimMs = Date.now()) {
  await esperar(LATENCIA_MS)
  const config = GRANDEZAS.find((g) => g.chave === grandeza)
  if (!config) throw new Error(`Grandeza desconhecida: ${grandeza}`)
  const agora = fimMs
  // Uma leitura a cada 5 s, mas no máximo ~2.000 pontos para intervalos de vários dias.
  const passoMs = Math.max(5_000, Math.ceil((janelaMin * 60_000) / 2_000))
  const total = Math.floor((janelaMin * 60_000) / passoMs)
  const base = BASES[grandeza] ?? 0
  const inicioLacunaMin = janelaMin * 0.4
  const pontos = []
  for (let i = total; i >= 0; i -= 1) {
    const ts = agora - i * passoMs
    const minutosAtras = (agora - ts) / 60_000
    const naLacuna = minutosAtras > inicioLacunaMin && minutosAtras < inicioLacunaMin + 10
    let ponto
    if (naLacuna) ponto = { valor: null, qualidade: 'indisponivel' }
    else if (Math.random() < 0.01) ponto = { valor: null, qualidade: 'invalida' }
    else ponto = { valor: base * (1 + Math.sin(i / 40) * 0.08 + (Math.random() - 0.5) * 0.04), qualidade: 'valida' }
    pontos.push({ timestamp: new Date(ts).toISOString(), ...ponto })
  }
  return { device_id: deviceId, grandeza, unidade: config.unidade, janela_min: janelaMin, pontos }
}

const minutosAtras = (min) => new Date(Date.now() - min * 60_000).toISOString()
const DEVICE_BANCADA = 'ESP32-T26-G05'
const DEVICE_BERRINI = 'ESP32-T26-G06'
const DEVICE_JARDINS = 'ESP32-T26-G07'

// Cada alerta traz o nó (device_id) e o local onde está o equipamento, para o técnico saber onde ir.
let alertas = [
  { id: 'al-001', device_id: DEVICE_BANCADA, local: 'Quadro elétrico · Térreo', grandeza: 'corrente', severidade: 'critico',
    mensagem: 'Corrente acima de 20 A (RN09)', valor: 21.4, unidade: 'A', inicio: minutosAtras(18), status: 'ativo',
    encerrado_em: null, ciencia: null },
  { id: 'al-002', device_id: DEVICE_BANCADA, local: 'Banheiro · 2º andar', grandeza: 'vazao', severidade: 'atencao',
    mensagem: 'Vazão contínua fora do expediente (RN08)', valor: 2.1, unidade: 'L/min', inicio: minutosAtras(95),
    status: 'ativo', encerrado_em: null, ciencia: { user_id: 'hank.almeida', em: minutosAtras(60) } },
  { id: 'al-003', device_id: DEVICE_BANCADA, local: 'Sala técnica · 1º andar', grandeza: 'rssi', severidade: 'atencao',
    mensagem: 'Sinal Wi-Fi fraco (RN24)', valor: -79, unidade: 'dBm', inicio: minutosAtras(26 * 60), status: 'encerrado',
    encerrado_em: minutosAtras(25 * 60), ciencia: { user_id: 'hank.almeida', em: minutosAtras(25.5 * 60) } },
  { id: 'al-004', device_id: DEVICE_BERRINI, local: 'Casa de bombas · Subsolo', grandeza: 'vibracao', severidade: 'critico',
    mensagem: 'Vibração alta na bomba, sinal de desgaste', valor: 6.5, unidade: 'pulsos/s', inicio: minutosAtras(40),
    status: 'ativo', encerrado_em: null, ciencia: null },
  { id: 'al-005', device_id: DEVICE_BERRINI, local: 'Sala técnica · 1º andar', grandeza: 'temperatura', severidade: 'atencao',
    mensagem: 'Temperatura da sala técnica acima de 30 °C', valor: 31.2, unidade: '°C', inicio: minutosAtras(75),
    status: 'ativo', encerrado_em: null, ciencia: null },
  { id: 'al-006', device_id: DEVICE_JARDINS, local: 'Quadro elétrico · Térreo', grandeza: 'corrente', severidade: 'atencao',
    mensagem: 'Corrente acima de 16 A (RN09)', valor: 17.3, unidade: 'A', inicio: minutosAtras(12), status: 'ativo',
    encerrado_em: null, ciencia: null },
]

// Sem device, devolve todos os alertas; com device, só os do prédio pedido.
export async function alertasMock(deviceId) {
  await esperar(LATENCIA_MS)
  return deviceId ? alertas.filter((a) => a.device_id === deviceId) : alertas
}

// Ciência registra quem viu e quando, sem encerrar nem remover o alerta (RF031, RN16).
export async function cienciaMock(alertaId, userId) {
  await esperar(LATENCIA_MS)
  const alerta = alertas.find((a) => a.id === alertaId)
  if (!alerta) throw new Error('Alerta não encontrado')
  if (alerta.status !== 'ativo') throw new Error('O alerta já foi encerrado')
  if (alerta.ciencia) throw new Error('A ciência deste alerta já foi registrada')
  const atualizado = { ...alerta, ciencia: { user_id: userId, em: new Date().toISOString() } }
  alertas = alertas.map((a) => (a.id === alertaId ? atualizado : a))
  return atualizado
}

// Comando remoto: com o nó offline, o broker não entrega e a plataforma devolve erro.
export async function comandoMock(comando) {
  await esperar(LATENCIA_MS)
  if (cenarioAtual() === 'offline') throw new Error('Nó offline: o comando não foi entregue ao dispositivo')
  if (comando.comando === 'intervalo_publicacao') intervaloS = comando.valor
  return { ...comando, status: 'aceito', em: new Date().toISOString() }
}

// Perfil do prédio simulado: guardado no navegador para as edições do gestor sobreviverem ao recarregar.
// shortcut: logins fixos de demonstração até POST /api/auth/login estar integrado; remover junto com o mock.
const LOGINS_SIMULADOS = { 'arthur.gestor': 'gestor', 'arthur.analista': 'analista_sustentabilidade', 'arthur.tecnico': 'tecnico' }
const SENHA_SIMULADA = '1234'

export async function loginMock(login, senha) {
  await esperar(LATENCIA_MS)
  const perfil = LOGINS_SIMULADOS[login]
  if (!perfil || senha !== SENHA_SIMULADA) throw new Error('Login ou senha inválidos.')
  return { user_id: login, perfil }
}

const chavePerfil = (propriedadeId) => `painel-g05-perfil-mock-${propriedadeId}`

// Cada prédio tem o próprio perfil; o da bancada usa o modelo padrão e os demais recebem o nome do prédio.
function perfilInicial(propriedadeId) {
  const nome = predioPorId(propriedadeId)?.nome
  return nome ? { ...PERFIL_PADRAO, propriedade: { ...PERFIL_PADRAO.propriedade, nome } } : PERFIL_PADRAO
}

export async function perfilMock(propriedadeId = 'prop-01') {
  await esperar(LATENCIA_MS)
  try {
    const salvo = JSON.parse(localStorage.getItem(chavePerfil(propriedadeId)))
    return perfilValido(salvo) ? salvo : perfilInicial(propriedadeId)
  } catch {
    return perfilInicial(propriedadeId)
  }
}

export async function salvarPerfilMock(perfil, propriedadeId = 'prop-01') {
  await esperar(LATENCIA_MS)
  if (!perfilValido(perfil)) throw new Error('Perfil do prédio inválido: confira os dados e tente de novo.')
  try {
    localStorage.setItem(chavePerfil(propriedadeId), JSON.stringify(perfil))
  } catch {
    // Armazenamento bloqueado: a alteração vale só até recarregar a página.
  }
  return perfil
}
