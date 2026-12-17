import { useEffect, useId, useMemo, useRef, useState } from 'react'
import { GRANDEZAS } from '../config/grandezas.js'
import { assinarTempoReal, buscarAlertas } from '../services/api.js'
import { montarPlanta } from '../utils/perfilPredio.js'
import { descreverQualidade, formatarHorario, formatarValor, valorExibivel } from '../utils/telemetria.js'
import './HeroSection.css'

const SITUACOES = {
  online: { texto: 'Online', classe: 'ok' },
  offline: { texto: 'Offline', classe: 'critico' },
  sem_comunicacao: { texto: 'Sem comunicação', classe: 'atencao' },
  aguardando: { texto: 'Aguardando', classe: 'neutro' },
}

const VIEWBOX_LARGURA = 520
const VIEWBOX_ALTURA = 380

const LEGENDA_ESTADOS = [
  { texto: 'Normal', cor: 'var(--ok)' },
  { texto: 'Atenção', cor: 'var(--atencao)' },
  { texto: 'Crítico', cor: 'var(--critico)' },
  { texto: 'Indisponível', cor: 'var(--neutro)' },
]

const GRANDEZAS_POR_CHAVE = Object.fromEntries(GRANDEZAS.map((g) => [g.chave, g]))

const ESTADOS_SENSOR = {
  normal: { cor: 'var(--ok)', pulso: true, resumo: 'Funcionando normalmente', classeResumo: 'normal' },
  atencao: { cor: 'var(--atencao)', pulso: true, resumo: 'Fora do esperado: vale acompanhar', classeResumo: 'atencao' },
  critico: { cor: 'var(--critico)', pulso: true, resumo: 'Crítico: acione a manutenção', classeResumo: 'critico' },
  invalida: { cor: 'var(--invalida)', pulso: true, resumo: 'Leitura com erro do sensor', classeResumo: 'invalida' },
  indisponivel: { cor: 'var(--neutro)', pulso: false, resumo: 'Sensor sem leitura no momento', classeResumo: 'neutro' },
}

function estadoSensor(grandeza, leitura) {
  const qualidade = descreverQualidade(leitura)
  const valida = valorExibivel(leitura)
  const severidade = valida && grandeza?.severidade ? grandeza.severidade(leitura.valor) : ''

  let chave = 'normal'
  if (!valida) {
    chave = qualidade.classe === 'invalida' ? 'invalida' : 'indisponivel'
  } else if (severidade === 'critico' || severidade === 'atencao') {
    chave = severidade
  }

  return {
    ...ESTADOS_SENSOR[chave],
    qualidade,
    severidade: valida ? severidade || 'normal' : '',
  }
}

// Rótulos do SVG não quebram linha: corta com reticências para não invadir o desenho.
const encurtar = (texto, maximo) => (texto.length > maximo ? `${texto.slice(0, Math.max(maximo - 1, 1))}…` : texto)

function obterUltimaLeituraTexto(leituras) {
  const tempos = leituras
    .filter((l) => l?.ts_confiavel && typeof l.timestamp === 'string')
    .map((l) => Date.parse(l.timestamp))
    .filter(Number.isFinite)
  if (!tempos.length) return '—'
  return new Date(Math.max(...tempos)).toLocaleTimeString('pt-BR', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  })
}

function calcularPosicaoTooltip(sensor) {
  const left = (sensor.x / VIEWBOX_LARGURA) * 100
  const top = (sensor.y / VIEWBOX_ALTURA) * 100
  const abaixo = top < 36
  let alinhamento = 'centro'
  if (left > 68) alinhamento = 'direita'
  else if (left < 30) alinhamento = 'esquerda'

  return {
    left: `${left.toFixed(2)}%`,
    top: `${top.toFixed(2)}%`,
    classePosicao: `pos-${abaixo ? 'abaixo' : 'acima'} align-${alinhamento}`,
  }
}

// Seção inicial com visão executiva do nó e planta esquemática interativa dos sensores.
export function HeroSection({ dados, situacao, leituraPorGrandeza, aoNavegar, perfil, deviceId }) {
  const tituloId = useId()
  const [sensorAtivo, setSensorAtivo] = useState(null)
  const [ehMobile, setEhMobile] = useState(() => (
    typeof window !== 'undefined' && typeof window.matchMedia === 'function'
      ? window.matchMedia('(max-width: 640px)').matches
      : false
  ))
  const [alertasAtivos, setAlertasAtivos] = useState(0)
  const [carregandoAlertas, setCarregandoAlertas] = useState(true)
  const [erroAlertas, setErroAlertas] = useState(null)
  const tipoPonteiroRef = useRef(null)
  const estavaAtivoNoToqueRef = useRef(false)

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return undefined
    const consulta = window.matchMedia('(max-width: 640px)')
    const aoMudar = (e) => setEhMobile(e.matches)
    consulta.addEventListener('change', aoMudar)
    return () => consulta.removeEventListener('change', aoMudar)
  }, [])

  useEffect(() => {
    let ativo = true
    async function carregarAlertas() {
      setCarregandoAlertas(true)
      setErroAlertas(null)
      try {
        const lista = await buscarAlertas(deviceId)
        if (!ativo) return
        const total = Array.isArray(lista) ? lista.filter((a) => a.status === 'ativo').length : 0
        setAlertasAtivos(total)
      } catch (e) {
        if (ativo) setErroAlertas(e.message || 'Falha ao carregar alertas.')
      } finally {
        if (ativo) setCarregandoAlertas(false)
      }
    }
    carregarAlertas()
    return () => { ativo = false }
  }, [deviceId])

  // Novo alerta ou alerta encerrado chega pelo SSE: atualiza o contador sem recarregar a página.
  useEffect(() => assinarTempoReal('alert', () => {
    buscarAlertas(deviceId)
      .then((lista) => setAlertasAtivos(Array.isArray(lista) ? lista.filter((a) => a.status === 'ativo').length : 0))
      .catch(() => {})
  }), [deviceId])

  const mapaLeituras = leituraPorGrandeza ?? Object.fromEntries((dados?.leituras ?? []).map((l) => [l.grandeza, l]))
  const listaLeituras = dados?.leituras?.length ? dados.leituras : Object.values(mapaLeituras)

  const infoSituacao = SITUACOES[situacao] ?? SITUACOES.aguardando
  const totalValidas = GRANDEZAS.filter((g) => valorExibivel(mapaLeituras[g.chave])).length
  const ultimaLeituraTexto = obterUltimaLeituraTexto(listaLeituras)
  const fluxoInativo = situacao === 'offline' || situacao === 'sem_comunicacao'

  // A planta vem do perfil do prédio (aba Prédio): andares, cômodos e sensores na escala do SVG.
  const planta = useMemo(() => (perfil ? montarPlanta(perfil) : null), [perfil])
  const sensoresPlanta = planta?.sensores ?? []
  const semSensores = Boolean(planta) && sensoresPlanta.length <= 1
  const sensorSelecionado = sensoresPlanta.find((s) => s.chave === sensorAtivo)
  // Só sensores da bancada têm leituras; os cadastrados pelo gestor ainda aguardam dispositivo (RN12).
  const leituraDe = (sensor) => (sensor.bancada ? mapaLeituras[sensor.tipo] : undefined)
  const abrirSensor = (sensor) => (sensor.bancada ? aoNavegar?.('historico', sensor.tipo) : aoNavegar?.('predio'))
  const grandezaSelecionada = sensorSelecionado ? GRANDEZAS_POR_CHAVE[sensorSelecionado.tipo] : null
  const leituraSelecionada = sensorSelecionado ? leituraDe(sensorSelecionado) : null
  const estadoSelecionado = sensorSelecionado ? estadoSensor(grandezaSelecionada, leituraSelecionada) : null
  const tooltipPos = !ehMobile && sensorSelecionado ? calcularPosicaoTooltip(sensorSelecionado) : null
  const comodoAtivoId = sensorSelecionado?.comodo.id ?? null
  const valorAlertas = carregandoAlertas ? '…' : erroAlertas ? '—' : alertasAtivos

  const cartaoDetalhes = sensorSelecionado && grandezaSelecionada && estadoSelecionado ? (
    <div
      className="hero-tooltip-cartao"
      style={{ '--tooltip-cor': estadoSelecionado.cor }}
    >
      <div className="hero-tooltip-topo">
        <strong>{sensorSelecionado.nome ?? grandezaSelecionada.rotulo}</strong>
        <span className={`selo ${estadoSelecionado.qualidade.classe}`}>
          {estadoSelecionado.qualidade.texto}
        </span>
      </div>
      <p className="hero-tooltip-valor">
        {formatarValor(leituraSelecionada, grandezaSelecionada.casas)}
        <span className="hero-tooltip-unidade">{grandezaSelecionada.unidade}</span>
      </p>
      <p className={`hero-tooltip-resumo ${estadoSelecionado.classeResumo}`}>
        {estadoSelecionado.resumo}
      </p>
      <p className="hero-tooltip-meta">
        {sensorSelecionado.local} · {leituraSelecionada ? formatarHorario(leituraSelecionada) : 'sem dados'}
      </p>
      {ehMobile ? (
        <button
          type="button"
          className="botao hero-detalhe-botao"
          onClick={() => abrirSensor(sensorSelecionado)}
        >
          {sensorSelecionado.bancada ? 'Ver histórico' : 'Ver no perfil do prédio'}
        </button>
      ) : (
        <p className="hero-tooltip-dica">
          {sensorSelecionado.bancada ? 'Clique para ver o histórico' : 'Sensor cadastrado, aguardando dados. Clique para editar.'}
        </p>
      )}
    </div>
  ) : null

  return (
    <section className="hero" aria-labelledby={tituloId}>
      <div className="hero-grade">
        <div className="hero-conteudo entrada-cascata">
          <p className="hero-sobretitulo" style={{ '--i': 0 }}>JLL Corporate Solutions · Prova de conceito</p>
          <h2 id={tituloId} className="hero-titulo" style={{ '--i': 1 }}>Facilities monitorados em tempo real</h2>
          <p className="hero-descricao" style={{ '--i': 2 }}>
            Sensores de água, energia e vibração enviam leituras pela bancada IoT. O painel mostra o estado de cada
            ativo, o histórico e os alertas para técnicos e gestores agirem antes da falha.
          </p>

          <div className="hero-acoes" data-tour="inicio-acoes" style={{ '--i': 3 }}>
            <button type="button" className="botao" onClick={() => aoNavegar?.('tempo-real')}>
              Ver leituras em tempo real
            </button>
            <button type="button" className="botao secundario" onClick={() => aoNavegar?.('alertas')}>
              Ver alertas
            </button>
          </div>

          <div className="hero-kpis" data-tour="inicio-kpis" style={{ '--i': 4 }}>
            <div className="hero-kpi">
              <span className="hero-kpi-rotulo">Status do nó</span>
              <div className="hero-kpi-valor">
                <span className={`pilula ${infoSituacao.classe}`}>{infoSituacao.texto}</span>
              </div>
            </div>

            <div className="hero-kpi">
              <span className="hero-kpi-rotulo">Grandezas válidas</span>
              <strong className="hero-kpi-valor">
                <span key={totalValidas} className="hero-kpi-numero">{totalValidas}</span> de {GRANDEZAS.length}
              </strong>
            </div>

            <button
              type="button"
              className="hero-kpi hero-kpi-botao"
              onClick={() => aoNavegar?.('alertas')}
            >
              <span className="hero-kpi-rotulo">Alertas ativos</span>
              <strong className="hero-kpi-valor">
                <span key={String(valorAlertas)} className="hero-kpi-numero">{valorAlertas}</span>
              </strong>
              <span
                className={`hero-kpi-estado${erroAlertas ? ' erro-texto' : ''}`}
                aria-live="polite"
                role={erroAlertas ? 'alert' : undefined}
              >
                {carregandoAlertas ? 'Consultando…' : erroAlertas || 'Ver alertas'}
              </span>
            </button>

            <div className="hero-kpi">
              <span className="hero-kpi-rotulo">Última leitura</span>
              <strong className="hero-kpi-valor hero-kpi-tempo">
                <span key={ultimaLeituraTexto} className="hero-kpi-numero">{ultimaLeituraTexto}</span>
              </strong>
            </div>
          </div>
        </div>

        <div className="hero-visual" data-tour="inicio-planta">
          <div className="hero-palco">
            {!planta && (
              <div className="hero-esqueleto" role="status">
                <span>Carregando o prédio...</span>
              </div>
            )}
            {planta && <svg
              className="hero-svg"
              viewBox={`0 0 ${VIEWBOX_LARGURA} ${VIEWBOX_ALTURA}`}
              width="100%"
              role="group"
              aria-label="Corte esquemático do edifício com pontos de sensores IoT em tempo real"
            >
              {/* Fundo estilo blueprint */}
              <rect className="hero-bp-fundo" x="8" y="8" width="504" height="364" rx="6" />
              <g className="hero-bp-grade" aria-hidden="true">
                {[88, 188, 288, 388].map((x) => <line key={`v${x}`} x1={x} y1="8" x2={x} y2="372" />)}
                {[...planta.andares.map((a) => a.y), planta.predio.base].map((y) => (
                  <line key={`h${y}`} x1="8" y1={y} x2="512" y2={y} />
                ))}
              </g>

              {/* Estrutura do prédio desenhada a partir do perfil: andares, divisórias e cobertura técnica */}
              <g className="hero-bp-estrutura" aria-hidden="true">
                <rect
                  x={planta.predio.x}
                  y={planta.predio.topo}
                  width={planta.predio.largura}
                  height={planta.predio.base - planta.predio.topo}
                />
                {planta.andares.slice(1).map((a) => (
                  <line key={a.id} x1={planta.predio.x} y1={a.y} x2={planta.predio.x + planta.predio.largura} y2={a.y} />
                ))}
                {planta.comodos.filter((c) => c.x > planta.predio.x).map((c) => (
                  <line key={`div-${c.id}`} x1={c.x} y1={c.y} x2={c.x} y2={c.y + c.altura} />
                ))}
                <line className="hero-bp-solo" x1="28" y1={planta.linhaSolo} x2="492" y2={planta.linhaSolo} />

                {/* Cobertura e antena do gateway */}
                <rect x="348" y="42" width="84" height="30" />
                <line x1="395" y1="42" x2="395" y2="20" />
                <path d="M 387 28 Q 395 20 403 28" />
                <path d="M 382 23 Q 395 12 408 23" />
              </g>

              {/* Cômodos interativos: ficam sobre as paredes para destacar o contorno sem cobrir os sensores */}
              <g className="hero-comodos" aria-hidden="true">
                {planta.comodos.map((comodo, indice) => {
                  const ativo = comodoAtivoId === comodo.id
                  const esmaecido = Boolean(comodoAtivoId && !ativo)
                  const classesComodo = [
                    'hero-comodo',
                    ativo && 'is-ativo',
                    esmaecido && 'is-esmaecido',
                  ]
                    .filter(Boolean)
                    .join(' ')

                  return (
                    <g key={comodo.id} className="hero-comodo-entrada" style={{ '--i': indice }}>
                      <rect
                        className={classesComodo}
                        x={comodo.x}
                        y={comodo.y}
                        width={comodo.largura}
                        height={comodo.altura}
                        rx="2"
                        style={ativo && estadoSelecionado ? { '--comodo-cor': estadoSelecionado.cor } : undefined}
                      />
                    </g>
                  )
                })}
              </g>

              {/* Rótulos dos pavimentos e dos cômodos, encurtados quando não cabem */}
              <g className="hero-bp-textos" aria-hidden="true">
                {planta.andares.map((a) => (
                  <text
                    key={a.id}
                    x={planta.predio.x - 8}
                    y={a.y + a.altura / 2 + 3}
                    textAnchor="end"
                    style={{ fontSize: Math.min(9, a.altura * 0.28) }}
                  >
                    {encurtar(a.nome.toUpperCase(), 12)}
                  </text>
                ))}
                {planta.comodos.filter((c) => c.largura >= 60 && c.altura >= 26).map((c) => (
                  <text key={c.id} className="hero-bp-zona" x={c.x + 8} y={c.y + 12}>
                    {encurtar(c.nome.toUpperCase(), Math.floor((c.largura - 12) / 5))}
                  </text>
                ))}
                <text className="hero-bp-zona" x="348" y="37">
                  {dados?.device_id || 'GATEWAY ESP32'}
                </text>
              </g>

              {/* Linhas de fluxo de dados até o gateway */}
              <g className="hero-fluxos-entrada" aria-hidden="true">
                {sensoresPlanta.map((sensor) => {
                  const ativo = sensorAtivo === sensor.chave
                  const esmaecida = Boolean(sensorAtivo && !ativo)
                  const classesFluxo = [
                    'hero-fluxo',
                    fluxoInativo && 'inativo',
                    !fluxoInativo && ativo && 'ativo',
                    esmaecida && 'esmaecida',
                  ]
                    .filter(Boolean)
                    .join(' ')
                  return <path key={`fluxo-${sensor.chave}`} className={classesFluxo} d={sensor.caminho} />
                })}
              </g>

              {/* Pontos interativos dos sensores */}
              {sensoresPlanta.map((sensor, indice) => {
                const grandeza = GRANDEZAS_POR_CHAVE[sensor.tipo]
                const leitura = leituraDe(sensor)
                const { cor, pulso, qualidade, severidade } = estadoSensor(grandeza, leitura)
                const valorTexto = formatarValor(leitura, grandeza?.casas ?? 1)
                const qualidadeTexto =
                  severidade === 'critico' || severidade === 'atencao'
                    ? `${qualidade.texto} (${severidade === 'critico' ? 'Crítico' : 'Atenção'})`
                    : qualidade.texto
                const ariaLabel = `${grandeza?.rotulo ?? sensor.rotuloCurto}: ${valorTexto} ${grandeza?.unidade ?? ''}, ${qualidadeTexto}. ${sensor.bancada ? 'Abrir histórico' : 'Sensor cadastrado, aguardando dados. Abrir perfil do prédio'}`
                const ativo = sensorAtivo === sensor.chave
                const esmaecido = Boolean(sensorAtivo && !ativo)
                const classesSensor = [
                  'hero-sensor',
                  ativo && 'is-ativo',
                  esmaecido && 'is-esmaecido',
                ]
                  .filter(Boolean)
                  .join(' ')

                return (
                  <g key={sensor.chave} className="hero-sensor-entrada" style={{ '--i': indice }}>
                    <g
                      className={classesSensor}
                      role="button"
                      tabIndex={0}
                      aria-label={ariaLabel}
                      style={{ '--sensor-cor': cor }}
                      onPointerDown={(e) => {
                        // Guarda o estado antes de eventos de compatibilidade (hover/foco) dispararem antes do click.
                        tipoPonteiroRef.current = e.pointerType
                        estavaAtivoNoToqueRef.current = sensorAtivo === sensor.chave
                      }}
                      onPointerEnter={(e) => {
                        if (e.pointerType !== 'touch') setSensorAtivo(sensor.chave)
                      }}
                      onPointerLeave={(e) => {
                        if (!ehMobile && e.pointerType !== 'touch') {
                          setSensorAtivo((atual) => (atual === sensor.chave ? null : atual))
                        }
                      }}
                      onFocus={() => setSensorAtivo(sensor.chave)}
                      onBlur={() => {
                        // No celular mantém o cartão aberto para permitir o toque no botão abaixo do SVG.
                        if (!ehMobile) {
                          setSensorAtivo((atual) => (atual === sensor.chave ? null : atual))
                        }
                      }}
                      onClick={() => {
                        const ponteiro = tipoPonteiroRef.current
                        const jaAtivo = estavaAtivoNoToqueRef.current
                        tipoPonteiroRef.current = null
                        estavaAtivoNoToqueRef.current = false
                        if (ponteiro === 'touch' && !jaAtivo) {
                          setSensorAtivo(sensor.chave)
                          return
                        }
                        abrirSensor(sensor)
                      }}
                      onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          abrirSensor(sensor)
                        }
                      }}
                    >
                      <circle className="hero-sensor-foco" cx={sensor.x} cy={sensor.y} r="13" />
                      {pulso && <circle className="hero-sensor-pulso" cx={sensor.x} cy={sensor.y} r="7" />}
                      <circle className="hero-sensor-alvo" cx={sensor.x} cy={sensor.y} r="26" />
                      <circle className="hero-sensor-ponto" cx={sensor.x} cy={sensor.y} r="7" />
                      <text
                        className="hero-sensor-rotulo"
                        x={sensor.rotuloX}
                        y={sensor.rotuloY}
                        textAnchor={sensor.rotuloAlinhamento ?? 'middle'}
                      >
                        {sensor.rotuloCurto}
                      </text>
                    </g>
                  </g>
                )
              })}
            </svg>}

            {!ehMobile && cartaoDetalhes && tooltipPos && (
              <div
                key={sensorSelecionado.chave}
                className={`hero-tooltip ${tooltipPos.classePosicao}`}
                style={{ left: tooltipPos.left, top: tooltipPos.top }}
                role="status"
                aria-live="polite"
              >
                {cartaoDetalhes}
              </div>
            )}
          </div>

          {ehMobile && cartaoDetalhes && (
            <div
              key={sensorSelecionado.chave}
              className="hero-detalhe-mobile"
              role="status"
              aria-live="polite"
            >
              {cartaoDetalhes}
            </div>
          )}

          <div className="hero-rodape-visual">
            <div className="hero-dica-espaco">
              {!sensorAtivo && (
                <p className="discreto hero-dica">
                  Toque, passe o mouse ou use Tab nos sensores para ver as leituras ao vivo.
                </p>
              )}
            </div>

            {semSensores && (
              <div className="hero-sem-sensores">
                <p className="discreto">Nenhum sensor está posicionado no prédio.</p>
                <button type="button" className="botao secundario" onClick={() => aoNavegar?.('predio')}>
                  Configurar o prédio
                </button>
              </div>
            )}

            <ul className="hero-legenda" aria-label="Legenda de estados dos sensores">
              {LEGENDA_ESTADOS.map((item) => (
                <li key={item.texto} className="hero-legenda-item">
                  <span className="hero-legenda-bolinha" style={{ backgroundColor: item.cor }} aria-hidden="true" />
                  <span>{item.texto}</span>
                </li>
              ))}
            </ul>

            <button type="button" className="hero-editar-predio" onClick={() => aoNavegar?.('predio')}>
              Editar perfil do prédio
            </button>
          </div>
        </div>
      </div>
    </section>
  )
}
