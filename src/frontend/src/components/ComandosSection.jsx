import { useCallback, useEffect, useId, useState } from 'react'
import { INTERVALO_PADRAO_S } from '../config/grandezas.js'
import { assinarTempoReal, buscarComandos, enviarIntervalo, noSimulado } from '../services/api.js'
import {
  bloqueioDeEnvio, cadenciaConfirmada, descreverStatusComando, instanteParaCadencia, prazoConfirmacaoMs,
} from '../utils/comandos.js'
import { INTERVALO_MAX_S, INTERVALO_MIN_S, validarIntervalo } from '../utils/validacao.js'
import './ComandosSection.css'

const PRESETS_INTERVALO = [5, 10, 30, 60]

function formatarHora(iso) {
  const data = typeof iso === 'string' ? new Date(iso) : null
  return data && !Number.isNaN(data.getTime()) ? data.toLocaleTimeString('pt-BR') : '—'
}

function explicarIntervalo(segundos) {
  if (segundos <= 5) {
    return {
      chave: 'frequente',
      texto: 'Leituras bem frequentes: ideal para acompanhar um problema agora.',
    }
  }
  if (segundos <= 30) {
    return {
      chave: 'equilibrio',
      texto: 'Equilíbrio entre detalhe e consumo de rede.',
    }
  }
  return {
    chave: 'espacada',
    texto: 'Leituras espaçadas: economiza rede, mas reage mais devagar.',
  }
}

// Seção de comandos remotos enviados ao nó via broker MQTT (RF030).
// Fluxo: painel -> POST /api/devices/{id}/commands -> backend publica em .../cmd (QoS 1) -> ESP32 aplica.
// Como o firmware não responde pelo MQTT, a confirmação vem da cadência das leituras que chegam pelo SSE.
export function ComandosSection({ intervaloAtualS, deviceId, situacao }) {
  const tituloId = useId()
  const inputId = useId()
  const ajudaId = useId()
  const erroId = useId()

  const [valor, setValor] = useState(() => String(intervaloAtualS ?? INTERVALO_PADRAO_S))
  const [erroCampo, setErroCampo] = useState('')
  const [tentativaInvalida, setTentativaInvalida] = useState(0)
  const [enviando, setEnviando] = useState(false)
  const [feedback, setFeedback] = useState(null)
  const [aguardando, setAguardando] = useState(null) // { alvoS, desdeMs } enquanto espera o nó aplicar
  const [historico, setHistorico] = useState([])
  // Intervalo confirmado pelo nó: aparece como vigente até a próxima consulta da telemetria trazê-lo do backend.
  const [confirmadoS, setConfirmadoS] = useState(null)
  const [intervaloAnteriorS, setIntervaloAnteriorS] = useState(intervaloAtualS)
  if (intervaloAtualS !== intervaloAnteriorS) {
    setIntervaloAnteriorS(intervaloAtualS)
    setConfirmadoS(null)
  }
  const vigenteS = confirmadoS ?? intervaloAtualS

  const bloqueio = bloqueioDeEnvio(situacao)

  const atualizarHistorico = useCallback(() => {
    buscarComandos(deviceId).then((lista) => setHistorico(lista.slice(0, 5))).catch(() => {})
  }, [deviceId])

  // Últimos comandos do nó (quem enviou, quando e o status), atualizados também pelo SSE.
  useEffect(() => {
    atualizarHistorico()
    return assinarTempoReal('command', (evento) => {
      if (evento.device_id === deviceId) atualizarHistorico()
    })
  }, [atualizarHistorico, deviceId])

  // Espera o nó publicar duas leituras seguidas com o novo intervalo; sem isso no prazo, avisa.
  useEffect(() => {
    if (!aguardando) return undefined
    const temposPorGrandeza = new Map()
    const cancelar = assinarTempoReal('telemetry', (leitura) => {
      if (leitura.device_id !== deviceId) return
      const tempo = instanteParaCadencia(leitura)
      if (tempo == null) return
      const tempos = [...(temposPorGrandeza.get(leitura.grandeza) ?? []), tempo]
      temposPorGrandeza.set(leitura.grandeza, tempos)
      if (cadenciaConfirmada(tempos, aguardando.alvoS)) {
        setConfirmadoS(aguardando.alvoS)
        setFeedback({ tipo: 'sucesso', texto: `Confirmado: o nó passou a publicar a cada ${aguardando.alvoS} s.` })
        setAguardando(null)
      }
    })
    const prazo = setTimeout(() => {
      setFeedback({
        tipo: 'erro',
        texto: 'O comando foi enviado, mas o nó não mudou a cadência. Confira o LCD e o Monitor Serial do nó.',
      })
      setAguardando(null)
    }, prazoConfirmacaoMs(aguardando.alvoS))
    return () => { cancelar(); clearTimeout(prazo) }
  }, [aguardando, deviceId])

  const textoLimpo = String(valor ?? '').trim()
  const valorNumerico = /^\d+$/.test(textoLimpo) ? Number(textoLimpo) : null
  const validacaoAtual = validarIntervalo(valor)
  const explicacao = validacaoAtual.ok ? explicarIntervalo(validacaoAtual.valor) : null

  function aoAlterar(evento) {
    setValor(evento.target.value)
    if (erroCampo) setErroCampo('')
  }

  function selecionarIntervalo(segundos) {
    setValor(String(segundos))
    if (erroCampo) setErroCampo('')
  }

  function usarPadrao() {
    selecionarIntervalo(INTERVALO_PADRAO_S)
  }

  async function aoEnviar(evento) {
    evento.preventDefault()
    setErroCampo('')
    setFeedback(null)

    const validacao = validarIntervalo(valor)
    if (!validacao.ok) {
      setErroCampo(validacao.erro)
      // Alterna a contagem para repetir o tremor sem desmontar o campo e perder o foco.
      setTentativaInvalida((atual) => atual + 1)
      return
    }

    if (bloqueio) {
      setFeedback({ tipo: 'erro', texto: bloqueio })
      return
    }

    setEnviando(true)
    setAguardando(null)
    setFeedback({ tipo: 'carregando', texto: 'Enviando comando ao dispositivo...' })

    try {
      const desdeMs = Date.now()
      const resposta = await enviarIntervalo(validacao.valor, deviceId)
      const segundos = resposta?.valor ?? validacao.valor
      const hora = formatarHora(resposta?.em)
      if (resposta.status !== 'publicado') {
        setFeedback({ tipo: 'erro', texto: `${descreverStatusComando(resposta.status).texto} (${hora}).` })
      } else if (noSimulado(deviceId)) {
        setFeedback({ tipo: 'sucesso', texto: `Comando aceito: intervalo de ${segundos} s (${hora}, dados simulados)` })
      } else {
        setFeedback({ tipo: 'carregando', texto: `Comando enviado às ${hora}. Aguardando o nó publicar a cada ${segundos} s...` })
        setAguardando({ alvoS: segundos, desdeMs })
      }
      atualizarHistorico()
    } catch (erro) {
      const mensagem = erro instanceof Error ? erro.message : 'Falha ao enviar comando.'
      setFeedback({ tipo: 'erro', texto: mensagem })
    } finally {
      setEnviando(false)
    }
  }

  const classeTremorCampo = erroCampo
    ? tentativaInvalida % 2 === 0
      ? 'comandos-tremor-a'
      : 'comandos-tremor-b'
    : ''

  return (
    <section aria-labelledby={tituloId}>
      <h2 id={tituloId} className="titulo-secao">Comandos remotos</h2>
      <div className="painel comandos-painel entrada">
        <div className="comandos-cabecalho">
          <h3>Intervalo de publicação</h3>
          <p className="discreto comandos-vigente">
            Intervalo vigente:{' '}
            <span key={vigenteS ?? 'vazio'} className="comandos-vigente-valor">
              <strong>{vigenteS != null ? `${vigenteS} s` : '—'}</strong>
            </span>
          </p>
        </div>

        {/* noValidate evita que a validação nativa impeça exibir a mensagem de validarIntervalo */}
        <form className="comandos-form" onSubmit={aoEnviar} noValidate>
          {/* Ordem de uso: escolher o valor (atalhos ou campo), ler o efeito e só então aplicar. */}
          <div className="comandos-escolha">
            <div className="comandos-presets" data-tour="comandos-presets" role="group" aria-label="Escolha rápida de intervalo">
              {PRESETS_INTERVALO.map((preset) => {
                const ativo = valorNumerico === preset
                return (
                  <button
                    key={preset}
                    type="button"
                    className={ativo ? 'comandos-chip ativo' : 'comandos-chip'}
                    aria-pressed={ativo}
                    onClick={() => selecionarIntervalo(preset)}
                  >
                    {preset} s
                  </button>
                )
              })}
            </div>

            {/* Só o texto do <label> vira o nome do campo; a faixa "Entre X e Y s" entra uma vez, como descrição. */}
            <div className="campo comandos-campo" data-tour="comandos-intervalo">
              <label htmlFor={inputId}>Ou digite o intervalo (s)</label>
              <input
                id={inputId}
                className={classeTremorCampo || undefined}
                type="number"
                min={INTERVALO_MIN_S}
                max={INTERVALO_MAX_S}
                step={1}
                value={valor}
                onChange={aoAlterar}
                aria-invalid={erroCampo ? 'true' : undefined}
                aria-describedby={erroCampo ? `${ajudaId} ${erroId}` : ajudaId}
              />
              <span id={ajudaId} className="comandos-ajuda">
                Entre {INTERVALO_MIN_S} e {INTERVALO_MAX_S} s
              </span>
            </div>
          </div>

          {explicacao && (
            <p key={explicacao.chave} className="discreto comandos-explicacao">
              {explicacao.texto}
            </p>
          )}

          {erroCampo && (
            <p key={tentativaInvalida} id={erroId} className="comandos-erro-campo" role="alert">
              {erroCampo}
            </p>
          )}

          <div className="comandos-acoes">
            <button type="button" className="botao secundario" onClick={usarPadrao}>
              Usar padrão ({INTERVALO_PADRAO_S} s)
            </button>
            <button type="submit" className="botao botao-principal comandos-enviar" disabled={enviando || Boolean(bloqueio)}>
              {enviando && <span className="comandos-spinner" aria-hidden="true" />}
              {enviando ? 'Enviando...' : 'Aplicar intervalo'}
            </button>
          </div>

          <div aria-live="polite">
            {feedback && (
              <p
                key={`${feedback.tipo}-${feedback.texto}`}
                className={`feedback ${feedback.tipo} comandos-feedback-${feedback.tipo}`}
                role={feedback.tipo === 'erro' ? 'alert' : undefined}
              >
                {feedback.tipo === 'sucesso' && (
                  <svg
                    className="comandos-check"
                    width="16"
                    height="16"
                    viewBox="0 0 16 16"
                    aria-hidden="true"
                  >
                    <path
                      className="comandos-check-traco"
                      d="M3.2 8.5l3.1 3.1 6.5-6.8"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                )}
                <span>{feedback.texto}</span>
              </p>
            )}
          </div>
        </form>

        {bloqueio && <p className="feedback erro" role="status">{bloqueio}</p>}

        {historico.length > 0 && (
          <details className="mais-detalhes comandos-historico" data-tour="comandos-historico">
            <summary>Últimos comandos ({historico.length})</summary>
            <ul>
              {historico.map((c) => (
                <li key={c.id}>
                  <strong>{c.comando === 'intervalo_publicacao' ? `Intervalo ${c.valor} s` : 'Ciência de alerta'}</strong>
                  {' · '}{c.user_id ?? '—'} · {formatarHora(c.em)} · {descreverStatusComando(c.status).texto}
                </li>
              ))}
            </ul>
          </details>
        )}

        <details className="mais-detalhes">
          <summary>Como o comando chega ao nó</summary>
          <p className="discreto comandos-nota">
            O comando vai ao nó pelo broker MQTT (tópico .../cmd, QoS 1). O nó não guarda comandos enviados enquanto
            está desconectado; por isso o envio só fica liberado com o nó online.
          </p>
        </details>
      </div>
    </section>
  )
}
