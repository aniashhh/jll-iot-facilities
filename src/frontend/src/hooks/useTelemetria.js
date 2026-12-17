import { useEffect, useState } from 'react'
import { assinarTempoReal, buscarTelemetria, noSimulado } from '../services/api.js'
import { INTERVALO_PADRAO_S } from '../config/grandezas.js'
import { converterLeitura } from '../utils/conversoesApi.js'
import { converterComando } from '../utils/comandos.js'

// Com o tempo real (SSE) ligado, a consulta periódica só ressincroniza; sem ele, segue o intervalo do nó.
const RESSINCRONIA_S = 30

// Telemetria do nó do prédio sem recarga da página (RF014). Com a API real, cada leitura e cada mudança
// de status (Last Will) e cada comando de intervalo chegam pelo SSE na hora; a consulta periódica fica de reserva se o SSE cair.
// Em caso de erro, mantém os últimos dados recebidos e expõe a mensagem. Sem deviceId (antes do login), não consulta.
export function useTelemetria(deviceId) {
  const [dados, setDados] = useState(null)
  const [erro, setErro] = useState(null)
  const [tempoReal, setTempoReal] = useState(false)

  const intervaloS = dados?.intervalo_publicacao_s ?? INTERVALO_PADRAO_S
  const consultaS = tempoReal ? Math.max(RESSINCRONIA_S, intervaloS) : intervaloS

  useEffect(() => {
    if (!deviceId || noSimulado(deviceId)) return undefined
    const daqui = (evento) => evento.device_id === deviceId
    const cancelar = [
      assinarTempoReal('conexao', setTempoReal),
      assinarTempoReal('telemetry', (leitura) => {
        if (!daqui(leitura)) return
        setDados((atual) => atual && {
          ...atual,
          leituras: [...atual.leituras.filter((l) => l.grandeza !== leitura.grandeza), converterLeitura(leitura)],
        })
      }),
      assinarTempoReal('device_status', (evento) => {
        if (daqui(evento)) setDados((atual) => atual && { ...atual, status: evento.status })
      }),
      // Comando de intervalo publicado (RF030): o backend já gravou o novo intervalo do nó.
      assinarTempoReal('command', (registro) => {
        if (!daqui(registro) || registro.status !== 'publicado') return
        const { valor } = converterComando(registro)
        if (registro.comando === 'intervalo_publicacao' && valor != null) {
          setDados((atual) => atual && { ...atual, intervalo_publicacao_s: valor })
        }
      }),
    ]
    return () => { cancelar.forEach((fn) => fn()); setTempoReal(false) }
  }, [deviceId])

  useEffect(() => {
    if (!deviceId) return undefined
    let ativo = true
    async function atualizar() {
      try {
        const resposta = await buscarTelemetria(deviceId)
        if (!ativo) return
        setDados(resposta)
        setErro(null)
      } catch (e) {
        if (ativo) setErro(e.message || 'Falha ao consultar a telemetria')
      }
    }
    atualizar()
    const timer = setInterval(atualizar, consultaS * 1000)
    return () => { ativo = false; clearInterval(timer) }
  }, [deviceId, consultaS])

  // Troca de prédio: limpa os dados do anterior para não exibi-los como se fossem do novo.
  useEffect(() => { setDados(null); setErro(null) }, [deviceId])

  return { dados, erro, intervaloS, tempoReal }
}
