// Validações de entrada feitas antes de qualquer envio ao backend (critério de aceite da #163).
export const INTERVALO_MIN_S = 1
export const INTERVALO_MAX_S = 60
const USER_ID = /^[a-z0-9._-]{1,32}$/

export function validarIntervalo(texto) {
  const limpo = String(texto ?? '').trim()
  if (!/^\d+$/.test(limpo)) return { ok: false, erro: 'Informe um número inteiro de segundos.' }
  const valor = Number(limpo)
  if (valor < INTERVALO_MIN_S || valor > INTERVALO_MAX_S) {
    return { ok: false, erro: `O intervalo deve ficar entre ${INTERVALO_MIN_S} e ${INTERVALO_MAX_S} s.` }
  }
  return { ok: true, valor }
}

// Mesmo formato aceito pelo firmware no comando ciencia_alerta.
export function validarUserId(texto) {
  const limpo = String(texto ?? '').trim()
  if (!USER_ID.test(limpo)) {
    return { ok: false, erro: 'Usuário: 1 a 32 caracteres entre a-z, 0-9, ponto, _ e -.' }
  }
  return { ok: true, valor: limpo }
}

export const MAX_MENSAGEM = 500

// Texto de comentário ou de chat: obrigatório e com no máximo MAX_MENSAGEM caracteres.
export function validarMensagem(texto) {
  const limpo = String(texto ?? '').trim()
  if (!limpo) return { ok: false, erro: 'Escreva uma mensagem antes de enviar.' }
  if (limpo.length > MAX_MENSAGEM) return { ok: false, erro: `A mensagem pode ter até ${MAX_MENSAGEM} caracteres.` }
  return { ok: true, valor: limpo }
}

const DIA_MS = 86_400_000

// Intervalo de datas escolhido nos gráficos: início antes do fim, fim até agoraMs e no máximo maxDias de extensão.
// Datas sem fuso ('AAAA-MM-DDTHH:mm') são lidas no horário local.
export function validarIntervaloDatas(deTexto, ateTexto, { agoraMs = Date.now(), maxDias }) {
  const deMs = Date.parse(deTexto)
  const ateMs = Date.parse(ateTexto)
  if (!Number.isFinite(deMs) || !Number.isFinite(ateMs)) return { ok: false, erro: 'Informe a data inicial e a final.' }
  if (deMs >= ateMs) return { ok: false, erro: 'A data inicial deve ser anterior à final.' }
  if (ateMs > agoraMs) return { ok: false, erro: 'A data final não pode estar no futuro.' }
  if (ateMs - deMs > maxDias * DIA_MS) return { ok: false, erro: `Escolha um intervalo de até ${maxDias} dias.` }
  return { ok: true, deMs, ateMs }
}

// Conta trechos contínuos sem leitura válida: uma queda de 10 min é 1 período, não 40 pontos.
export function contarLacunas(pontos) {
  let lacunas = 0
  let emLacuna = false
  for (const ponto of pontos) {
    const semValor = ponto.valor === null || ponto.valor === undefined
    if (semValor && !emLacuna) lacunas += 1
    emLacuna = semValor
  }
  return lacunas
}

// Reduz a série a no máximo `max` pontos pela média de cada bloco, para o gráfico seguir leve (RNF11).
// Um bloco sem nenhuma leitura válida vira null: a lacuna continua visível e nunca vira zero (RN12).
export function reduzirPontos(pontos, max) {
  if (pontos.length <= max) return pontos
  const tamanho = Math.ceil(pontos.length / max)
  const reduzidos = []
  for (let i = 0; i < pontos.length; i += tamanho) {
    const bloco = pontos.slice(i, i + tamanho)
    const validos = bloco.filter((p) => p.qualidade === 'valida' && typeof p.valor === 'number')
    const media = validos.length ? validos.reduce((soma, p) => soma + p.valor, 0) / validos.length : null
    reduzidos.push({ timestamp: bloco[0].timestamp, valor: media, qualidade: validos.length ? 'valida' : bloco[0].qualidade })
  }
  return reduzidos
}
