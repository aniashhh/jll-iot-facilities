import { useEffect, useId, useState } from 'react'
import { Area, CartesianGrid, ComposedChart, Line, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { GRANDEZAS } from '../config/grandezas.js'
import { buscarHistorico } from '../services/api.js'
import { valorExibivel } from '../utils/telemetria.js'
import { contarLacunas, reduzirPontos, validarIntervaloDatas } from '../utils/validacao.js'
import './HistoricoSection.css'

const MAX_PONTOS = 300
const CONSULTA_CELULAR = '(max-width: 640px)'
const JANELAS = [
  { valor: 15, rotulo: '15 min' },
  { valor: 60, rotulo: '1 h' },
  { valor: 360, rotulo: '6 h' },
]

function verificarTelaCelular() {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return false
  return window.matchMedia(CONSULTA_CELULAR).matches
}

function formatarHoraCurta(timestamp) {
  const data = new Date(timestamp)
  if (Number.isNaN(data.getTime())) return ''
  return data.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
}

const MAX_DIAS_INTERVALO = 31
const MINUTOS_NO_DIA = 1440

function formatarDiaHora(timestamp) {
  const data = new Date(timestamp)
  if (Number.isNaN(data.getTime())) return ''
  return data.toLocaleString('pt-BR', { day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' })
}

function formatarDataHora(timestamp) {
  const data = new Date(timestamp)
  if (Number.isNaN(data.getTime())) return 'sem hora confiável'
  return data.toLocaleString('pt-BR')
}

function calcularResumoValido(pontosGrafico) {
  const valores = pontosGrafico.map((ponto) => ponto.valor).filter((v) => v !== null)
  if (valores.length === 0) return null
  const minimo = Math.min(...valores)
  const maximo = Math.max(...valores)
  const media = valores.reduce((soma, v) => soma + v, 0) / valores.length
  return { minimo, media, maximo }
}

function TooltipHistorico({ active, payload, label, grandeza }) {
  if (!active) return null
  const ponto = payload?.[0]?.payload
  const timestamp = ponto?.timestamp ?? label
  if (!timestamp && !ponto) return null

  const temValor = ponto && typeof ponto.valor === 'number' && Number.isFinite(ponto.valor)
  return (
    <div className="historico-tooltip">
      <p className="historico-tooltip-hora">{formatarDataHora(timestamp)}</p>
      <p className="historico-tooltip-valor">
        {temValor ? `${ponto.valor.toFixed(grandeza.casas)} ${grandeza.unidade}` : 'sem leitura válida'}
      </p>
    </div>
  )
}

// Série temporal de uma grandeza com redução de pontos (RNF11) e lacunas explícitas (RN12).
export function HistoricoSection({ grandezaInicial = 'corrente', deviceId }) {
  const janelaLabelId = useId()
  const baseGradienteId = useId()
  const gradienteId = `historico-area-${baseGradienteId.replace(/[^a-zA-Z0-9_-]/g, '')}`

  const [grandeza, setGrandeza] = useState(grandezaInicial)
  const [janelaMin, setJanelaMin] = useState(60)
  // Intervalo de datas aplicado ({ deMs, ateMs }); null usa a janela rápida (15 min, 1 h, 6 h) até agora.
  const [intervalo, setIntervalo] = useState(null)
  const [deTexto, setDeTexto] = useState('')
  const [ateTexto, setAteTexto] = useState('')
  const [erroIntervalo, setErroIntervalo] = useState('')
  // Guarda a série junto da seleção que a originou para não trocar unidade/resumo antes dos novos dados chegarem.
  const [dadosGrafico, setDadosGrafico] = useState(null)
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [tentativa, setTentativa] = useState(0)
  const [ehCelular, setEhCelular] = useState(verificarTelaCelular)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
    const midia = window.matchMedia(CONSULTA_CELULAR)
    const atualizar = (evento) => setEhCelular(evento.matches)
    if (typeof midia.addEventListener === 'function') {
      midia.addEventListener('change', atualizar)
      return () => midia.removeEventListener('change', atualizar)
    }
    return undefined
  }, [])

  useEffect(() => {
    // Evita que uma resposta lenta de seleção anterior sobrescreva a seleção atual.
    let cancelado = false
    setCarregando(true)

    const janelaConsulta = intervalo ? (intervalo.ateMs - intervalo.deMs) / 60_000 : janelaMin
    buscarHistorico(grandeza, janelaConsulta, deviceId, intervalo?.ateMs)
      .then((resposta) => {
        if (cancelado) return
        const pontosRecebidos = Array.isArray(resposta?.pontos) ? resposta.pontos : []
        setDadosGrafico({ grandeza, janelaMin: janelaConsulta, pontos: pontosRecebidos })
        setErro('')
      })
      .catch((err) => {
        if (cancelado) return
        setDadosGrafico(null)
        setErro(err instanceof Error ? err.message : 'Falha ao carregar histórico')
      })
      .finally(() => {
        if (cancelado) return
        setCarregando(false)
      })

    return () => {
      cancelado = true
    }
  }, [grandeza, janelaMin, intervalo, tentativa, deviceId])

  const configGrandeza = GRANDEZAS.find((g) => g.chave === grandeza) ?? GRANDEZAS[0]
  const janelaAtual = JANELAS.find((j) => j.valor === janelaMin) ?? JANELAS[1]
  const indiceJanela = Math.max(0, JANELAS.findIndex((j) => j.valor === janelaMin))

  const grandezaExibida = GRANDEZAS.find((g) => g.chave === (dadosGrafico?.grandeza ?? grandeza)) ?? GRANDEZAS[0]
  const pontosReduzidos = dadosGrafico ? reduzirPontos(dadosGrafico.pontos, MAX_PONTOS) : []
  const pontosGrafico = pontosReduzidos.map((ponto) => ({
    ...ponto,
    valor: valorExibivel(ponto) ? ponto.valor : null,
  }))
  const totalExibidos = pontosGrafico.length
  const totalSemLeitura = pontosGrafico.filter((ponto) => ponto.valor === null).length
  const todosNulos = totalExibidos === 0 || totalSemLeitura === totalExibidos
  const resumoValido = calcularResumoValido(pontosGrafico)

  const formatarMedida = (valor) => `${valor.toFixed(grandezaExibida.casas)} ${grandezaExibida.unidade}`
  const totalLacunas = contarLacunas(pontosGrafico)
  const textoLacunas = totalLacunas === 1 ? '1 período sem leitura' : `${totalLacunas} períodos sem leitura`

  function aoMudarGrandeza(evento) {
    setErro('')
    setGrandeza(evento.target.value)
  }

  function aoMudarJanela(novaJanela) {
    if (novaJanela === janelaMin && !intervalo) return
    setErro('')
    setIntervalo(null)
    setJanelaMin(novaJanela)
  }

  function aplicarIntervalo(evento) {
    evento.preventDefault()
    const validacao = validarIntervaloDatas(deTexto, ateTexto, { maxDias: MAX_DIAS_INTERVALO })
    if (!validacao.ok) {
      setErroIntervalo(validacao.erro)
      return
    }
    setErroIntervalo('')
    setErro('')
    setIntervalo({ deMs: validacao.deMs, ateMs: validacao.ateMs })
  }

  const rotuloPeriodo = intervalo
    ? `${formatarDiaHora(intervalo.deMs)} a ${formatarDiaHora(intervalo.ateMs)}`
    : janelaAtual.rotulo
  const formatarEixo = (dadosGrafico?.janelaMin ?? 0) > MINUTOS_NO_DIA ? formatarDiaHora : formatarHoraCurta

  function tentarNovamente() {
    setTentativa((atual) => atual + 1)
  }

  return (
    <section className="painel entrada" aria-labelledby="titulo-historico">
      <div className="historico-cabecalho">
        <h2 id="titulo-historico" className="titulo-secao">Histórico</h2>
        <div className="historico-controles">
          <label className="campo" htmlFor="historico-grandeza" data-tour="historico-grandeza">
            <span>Grandeza</span>
            <select id="historico-grandeza" value={grandeza} onChange={aoMudarGrandeza}>
              {GRANDEZAS.map((item) => (
                <option key={item.chave} value={item.chave}>{item.rotulo}</option>
              ))}
            </select>
          </label>
          <div className="campo" role="group" aria-labelledby={janelaLabelId} data-tour="historico-janela">
            <span id={janelaLabelId}>Janela</span>
            <div className="historico-segmentado">
              <span
                className="historico-segmentado-indicador"
                aria-hidden="true"
                style={{ transform: `translateX(${indiceJanela * 100}%)`, opacity: intervalo ? 0 : 1 }}
              />
              {JANELAS.map((item) => {
                const ativo = !intervalo && item.valor === janelaMin
                return (
                  <button
                    key={item.valor}
                    type="button"
                    className={ativo ? 'historico-segmento ativo' : 'historico-segmento'}
                    aria-pressed={ativo}
                    onClick={() => aoMudarJanela(item.valor)}
                  >
                    {item.rotulo}
                  </button>
                )
              })}
            </div>
          </div>
          <form className="historico-intervalo" data-tour="historico-intervalo" onSubmit={aplicarIntervalo} noValidate aria-label="Intervalo de datas">
            <label className="campo">
              <span>De</span>
              <input type="datetime-local" value={deTexto} onChange={(e) => setDeTexto(e.target.value)} />
            </label>
            <label className="campo">
              <span>Até</span>
              <input type="datetime-local" value={ateTexto} onChange={(e) => setAteTexto(e.target.value)} />
            </label>
            <button type="submit" className="botao">Aplicar período</button>
          </form>
        </div>
      </div>
      {erroIntervalo && <p className="feedback erro" role="alert">{erroIntervalo}</p>}

      {carregando && (
        <p className="feedback carregando" aria-live="polite">Carregando histórico...</p>
      )}

      {!carregando && !erro && dadosGrafico && (
        <p className="feedback sucesso" aria-live="polite">
          Histórico carregado: {configGrandeza.rotulo} ({rotuloPeriodo}).
        </p>
      )}

      {erro && (
        <div className="erro historico-erro" role="alert">
          <span>{erro}</span>
          <button
            type="button"
            className="botao secundario"
            onClick={tentarNovamente}
            disabled={carregando}
          >
            Tentar novamente
          </button>
        </div>
      )}

      {carregando && !dadosGrafico && !erro && (
        <div className="historico-skeleton" aria-hidden="true" />
      )}

      {!erro && dadosGrafico && (
        <div className={`historico-conteudo${carregando ? ' carregando' : ''}`}>
          {todosNulos ? (
            <p className="historico-vazio">Sem leituras válidas nesta janela</p>
          ) : (
            <>
              {resumoValido && (
                <div className="historico-resumo-simples">
                  <p className="historico-resumo-metricas">
                    <span>
                      Mínimo{' '}
                      <strong
                        key={`min-${grandezaExibida.chave}-${resumoValido.minimo}`}
                        className="historico-numero-vivo"
                      >
                        {formatarMedida(resumoValido.minimo)}
                      </strong>
                    </span>
                    <span className="historico-separador" aria-hidden="true">·</span>
                    <span>
                      Média{' '}
                      <strong
                        key={`med-${grandezaExibida.chave}-${resumoValido.media}`}
                        className="historico-numero-vivo"
                      >
                        {formatarMedida(resumoValido.media)}
                      </strong>
                    </span>
                    <span className="historico-separador" aria-hidden="true">·</span>
                    <span>
                      Máximo{' '}
                      <strong
                        key={`max-${grandezaExibida.chave}-${resumoValido.maximo}`}
                        className="historico-numero-vivo"
                      >
                        {formatarMedida(resumoValido.maximo)}
                      </strong>
                    </span>
                  </p>
                  {totalLacunas > 0 && (
                    <p className="discreto historico-lacunas">
                      <span key={`lacunas-${totalLacunas}`} className="historico-numero-vivo">
                        {textoLacunas}
                      </span>
                    </p>
                  )}
                </div>
              )}

              <div className="historico-grafico" data-tour="historico-grafico">
                <ResponsiveContainer width="100%" height="100%">
                  <ComposedChart
                    key={`${dadosGrafico.grandeza}-${dadosGrafico.janelaMin}`}
                    data={pontosGrafico}
                    margin={ehCelular ? { top: 8, right: 8, bottom: 4, left: 0 } : { top: 10, right: 16, bottom: 4, left: 8 }}
                  >
                    <defs>
                      <linearGradient id={gradienteId} x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--marca)" stopOpacity={0.18} />
                        <stop offset="100%" stopColor="var(--marca)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid stroke="var(--borda)" strokeDasharray="3 3" />
                    <XAxis
                      dataKey="timestamp"
                      tickFormatter={formatarEixo}
                      minTickGap={ehCelular ? 56 : 32}
                      stroke="var(--borda)"
                      tick={{ fill: 'var(--discreto)', fontSize: '0.875rem' }}
                    />
                    <YAxis
                      width={ehCelular ? 56 : 76}
                      unit={` ${grandezaExibida.unidade}`}
                      domain={['auto', 'auto']}
                      stroke="var(--borda)"
                      tick={{ fill: 'var(--discreto)', fontSize: '0.875rem' }}
                    />
                    <Tooltip
                      content={<TooltipHistorico grandeza={grandezaExibida} />}
                      cursor={{ stroke: 'var(--discreto)', strokeDasharray: '4 4' }}
                    />
                    <Area
                      type="monotone"
                      dataKey="valor"
                      stroke="none"
                      fill={`url(#${gradienteId})`}
                      connectNulls={false}
                      isAnimationActive
                      animationDuration={700}
                      animationEasing="ease-out"
                      tooltipType="none"
                    />
                    <Line
                      type="monotone"
                      dataKey="valor"
                      stroke="var(--destaque)"
                      strokeWidth={2}
                      dot={false}
                      isAnimationActive
                      animationDuration={700}
                      animationEasing="ease-out"
                      connectNulls={false}
                    />
                  </ComposedChart>
                </ResponsiveContainer>
              </div>
            </>
          )}

          <details className="mais-detalhes">
            <summary>Sobre os dados do gráfico</summary>
            <div className="historico-resumo">
              <p className="historico-numeros">
                {totalExibidos} pontos exibidos · {totalSemLeitura} sem leitura válida
              </p>
              <p className="discreto">
                Lacunas no gráfico indicam período sem dados ou leitura inválida, nunca zero.
              </p>
            </div>
          </details>
        </div>
      )}
    </section>
  )
}
