// Regras puras dos comandos remotos (RF030, RF031), sem React nem fetch, testadas em comandos.test.js.

// Registro de comando do backend (tabela comandos_dispositivo) -> formato da tela de Comandos.
// status: pendente (backend sem broker) | publicado (entregue ao broker) | confirmado | erro (falha ao publicar).
export function converterComando(registro) {
  let payload = {}
  try { payload = JSON.parse(registro.payload_json ?? '{}') } catch { /* payload ilegível: segue sem valor */ }
  return {
    id: registro.id,
    comando: registro.comando,
    valor: payload.valor ?? null,
    user_id: registro.user_id ?? payload.user_id ?? null,
    status: registro.status,
    em: registro.publicado_em ?? registro.criado_em,
  }
}

// Texto curto de cada situação do comando, do ponto de vista de quem o enviou.
export function descreverStatusComando(status) {
  switch (status) {
    case 'publicado': return { texto: 'Enviado ao nó', tipo: 'sucesso' }
    case 'confirmado': return { texto: 'Confirmado pelo nó', tipo: 'sucesso' }
    case 'pendente': return { texto: 'Registrado, mas o backend está sem conexão com o broker', tipo: 'erro' }
    case 'erro': return { texto: 'Falha ao publicar no broker', tipo: 'erro' }
    default: return { texto: status ?? '—', tipo: 'neutro' }
  }
}

// O firmware não responde aos comandos pelo MQTT, então a confirmação vem da cadência das publicações:
// depois do envio, duas leituras seguidas da mesma grandeza com o novo intervalo entre elas
// (tolerância de 1,5 s, porque o horário da coleta tem resolução de 1 s) indicam que o nó aplicou o comando.
// temposMs: horários de coleta (ms) das leituras de uma grandeza recebidas depois do envio, em ordem.
export function cadenciaConfirmada(temposMs, alvoS, toleranciaS = 1.5) {
  for (let i = 1; i < temposMs.length; i += 1) {
    const passoS = (temposMs[i] - temposMs[i - 1]) / 1000
    if (Math.abs(passoS - alvoS) <= toleranciaS) return true
  }
  return false
}

// Instante de referência (ms) para medir a cadência das leituras recebidas pelo SSE.
// Descarta leituras reenviadas do cartão SD (RF024); usa timestamp_coleta quando confiável
// e cai para o instante de chegada no navegador quando o nó estiver sem NTP (ts_confiavel falso).
export function instanteParaCadencia(leitura, agoraMs = Date.now()) {
  if (leitura?.reenviada) return null
  const coleta = Date.parse(leitura?.timestamp_coleta)
  return Number.isFinite(coleta) ? coleta : agoraMs
}

// Prazo para considerar que o nó não aplicou o comando: 3 intervalos novos (RN11) mais uma folga de 10 s.
export const prazoConfirmacaoMs = (alvoS) => (3 * alvoS + 10) * 1000

// Só faz sentido enviar comando com o nó comunicando: o nó conecta com sessão limpa,
// então o broker não guarda o comando para entregar depois.
export function bloqueioDeEnvio(situacao) {
  if (situacao === 'online') return null
  if (situacao === 'aguardando') return 'Aguardando a primeira leitura do nó para liberar os comandos.'
  return 'Nó sem comunicação: o comando não seria entregue. Confira a conexão do nó antes de enviar.'
}
