// Notificações ativas de alerta (RF020, RF022): regras puras, sem acesso ao navegador, para poderem ser testadas.
// O hook useNotificacoes liga estas funções ao evento SSE "alert" e à Web Notifications API.
import { PREDIOS } from '../config/acesso.js'
import { GRANDEZAS } from '../config/grandezas.js'

const SEVERIDADES = { critico: 'Crítico', atencao: 'Atenção' }
// Quantos ids de alerta guardar para não notificar duas vezes o mesmo alerta (reconexão do SSE, eventos repetidos).
export const LIMITE_VISTOS = 200

// Só alerta novo vira notificação: encerramento, ciência e atribuição não interrompem o usuário.
export function deveNotificar(evento, vistos) {
  const id = evento?.alert?.id
  return evento?.action === 'created' && id != null && !vistos.has(String(id))
}

// Guarda o id e descarta os mais antigos acima do limite (Set mantém a ordem de inserção).
export function registrarVisto(vistos, id, limite = LIMITE_VISTOS) {
  vistos.add(String(id))
  while (vistos.size > limite) vistos.delete(vistos.values().next().value)
  return vistos
}

function nomeDoPredio(alerta) {
  return PREDIOS.find((p) => p.deviceId === alerta.device_id)?.nome ?? (alerta.device_id ? `Nó ${alerta.device_id}` : 'Prédio')
}

function rotuloGrandeza(alerta) {
  if (alerta.tipo === 'sem_comunicacao') return 'Comunicação do nó'
  if (!alerta.grandeza) return null
  return GRANDEZAS.find((g) => g.chave === alerta.grandeza)?.rotulo ?? alerta.grandeza
}

// Texto da notificação: severidade e prédio no título; grandeza, local e mensagem no corpo.
// tag igual para o mesmo alerta faz o próprio navegador substituir em vez de empilhar.
export function formatarNotificacao(alerta) {
  const severidade = SEVERIDADES[alerta.severidade] ?? 'Alerta'
  const detalhe = [rotuloGrandeza(alerta), alerta.ativo_nome].filter(Boolean).join(' · ')
  return {
    title: `${severidade} · ${nomeDoPredio(alerta)}`,
    body: [detalhe, alerta.mensagem].filter(Boolean).join('\n'),
    tag: `alerta-${alerta.id}`,
    severidade: alerta.severidade === 'critico' ? 'critico' : 'atencao',
  }
}

// Opt-in por usuário (não por navegador): num computador compartilhado, quem não ativou não recebe notificação.
// O valor salvo é a lista de logins que ativaram; dado corrompido ou antigo vira lista vazia.
export function normalizarOptIns(bruto) {
  return Array.isArray(bruto) ? [...new Set(bruto.filter((login) => typeof login === 'string' && login))] : []
}

export function alterarOptIn(lista, login, ligar) {
  const semLogin = normalizarOptIns(lista).filter((item) => item !== login)
  return ligar && login ? [...semLogin, login] : semLogin
}

// 'indisponivel' sem a API ou fora de contexto seguro (HTTP que não é localhost); senão a permissão atual do navegador.
export function suporteNotificacao(win) {
  if (!win || typeof win.Notification !== 'function' || win.isSecureContext === false) return 'indisponivel'
  const permissao = win.Notification.permission
  return ['default', 'granted', 'denied'].includes(permissao) ? permissao : 'indisponivel'
}
