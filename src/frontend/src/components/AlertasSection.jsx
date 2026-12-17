import { useEffect, useId, useState } from 'react'
import { GRANDEZAS } from '../config/grandezas.js'
import { podeRegistrarCiencia } from '../config/acesso.js'
import { assinarTempoReal, buscarAlertas, registrarCiencia } from '../services/api.js'
import { Comentarios } from './Comentarios.jsx'
import './AlertasSection.css'

const ROTULOS_GRANDEZA = Object.fromEntries(GRANDEZAS.map((g) => [g.chave, g.rotulo]))

const SEVERIDADES = {
  critico: { texto: 'Crítico', classe: 'critico' },
  atencao: { texto: 'Atenção', classe: 'atencao' },
}

const ORIENTACOES = {
  critico: 'Acione a equipe de manutenção; o técnico registra a ciência ao assumir o chamado.',
  atencao: 'Acompanhe a evolução; se persistir, programe uma verificação.',
}

const FILTROS = [
  {
    chave: 'critico',
    rotulo: 'Críticos ativos',
    classe: 'critico',
    corresponde: (alerta) => alerta.status === 'ativo' && alerta.severidade === 'critico',
  },
  {
    chave: 'atencao',
    rotulo: 'Em atenção',
    classe: 'atencao',
    corresponde: (alerta) => alerta.status === 'ativo' && alerta.severidade === 'atencao',
  },
  {
    chave: 'encerrado',
    rotulo: 'Encerrados',
    classe: 'encerrado',
    corresponde: (alerta) => alerta.status !== 'ativo',
  },
]

function formatarDataHora(iso) {
  if (typeof iso !== 'string' || !iso) return '—'
  const data = new Date(iso)
  return Number.isNaN(data.getTime()) ? '—' : data.toLocaleString('pt-BR')
}

function ordenarAlertas(lista) {
  return [...lista].sort((a, b) => {
    const ativoA = a.status === 'ativo' ? 0 : 1
    const ativoB = b.status === 'ativo' ? 0 : 1
    if (ativoA !== ativoB) return ativoA - ativoB
    const inicioA = Date.parse(a.inicio)
    const inicioB = Date.parse(b.inicio)
    const tempoA = Number.isFinite(inicioA) ? inicioA : 0
    const tempoB = Number.isFinite(inicioB) ? inicioB : 0
    return tempoB - tempoA
  })
}

function formatarValorAlerta(alerta) {
  if (alerta.valor == null || alerta.valor === '') return '—'
  return alerta.unidade ? `${alerta.valor} ${alerta.unidade}` : String(alerta.valor)
}

// Painel de alertas operacionais com registro de ciência sem encerramento automático (RF031, RN16).
// A ciência fica em nome do usuário logado; só técnico e administrador a registram (RN18).
export function AlertasSection({ deviceId, usuario }) {
  const [alertas, setAlertas] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erroLista, setErroLista] = useState(null)
  const [tentativa, setTentativa] = useState(0)

  const [estadoPorAlerta, setEstadoPorAlerta] = useState({})
  const [filtro, setFiltro] = useState(null)

  const tituloId = useId()
  const registraCiencia = podeRegistrarCiencia(usuario)

  useEffect(() => {
    let ativo = true
    async function carregar() {
      setCarregando(true)
      setErroLista(null)
      try {
        const resposta = await buscarAlertas(deviceId)
        if (!ativo) return
        setAlertas(Array.isArray(resposta) ? resposta : [])
      } catch (e) {
        if (ativo) setErroLista(e.message || 'Falha ao carregar os alertas.')
      } finally {
        if (ativo) setCarregando(false)
      }
    }
    carregar()
    return () => { ativo = false }
  }, [tentativa, deviceId])

  // Alerta aberto, encerrado ou com ciência em outro painel chega pelo SSE: atualiza a lista sem piscar.
  useEffect(() => assinarTempoReal('alert', () => {
    buscarAlertas(deviceId)
      .then((resposta) => setAlertas(Array.isArray(resposta) ? resposta : []))
      .catch(() => {})
  }), [deviceId])

  function atualizarFeedbackAlerta(alertaId, proximo) {
    setEstadoPorAlerta((anterior) => ({ ...anterior, [alertaId]: proximo }))
  }

  async function aoRegistrarCiencia(alertaId) {
    atualizarFeedbackAlerta(alertaId, { carregando: true, erro: null, sucesso: null })

    try {
      const { entregueAoNo, ...atualizado } = await registrarCiencia(alertaId, usuario.login, deviceId)
      setAlertas((anteriores) => anteriores.map((item) => (item.id === alertaId ? { ...item, ...atualizado } : item)))
      atualizarFeedbackAlerta(alertaId, {
        carregando: false,
        erro: entregueAoNo === false
          ? 'Ciência registrada no sistema, mas não chegou ao nó (falha no broker).'
          : null,
        sucesso: entregueAoNo === true
          ? 'Ciência enviada ao nó: o LED RGB pisca em branco.'
          : entregueAoNo === false
            ? null
            : 'Ciência registrada com sucesso.',
      })
    } catch (e) {
      atualizarFeedbackAlerta(alertaId, {
        carregando: false,
        erro: e.message || 'Falha ao registrar ciência.',
        sucesso: null,
      })
    }
  }

  const alertasOrdenados = ordenarAlertas(alertas)
  const totalAtivos = alertas.filter((alerta) => alerta.status === 'ativo').length
  const contagens = Object.fromEntries(
    FILTROS.map((item) => [item.chave, alertasOrdenados.filter(item.corresponde).length]),
  )
  const filtroAtivo = FILTROS.find((item) => item.chave === filtro)
  const alertasFiltrados = filtroAtivo ? alertasOrdenados.filter(filtroAtivo.corresponde) : alertasOrdenados

  return (
    <section className="painel" aria-labelledby={tituloId}>
      <div className="alertas-cabecalho">
        <div>
          <h2 id={tituloId} className="titulo-secao">
            Alertas ({totalAtivos} ativos)
          </h2>
          <p className="discreto">Acompanhamento de eventos fora da faixa e registro de ciência (RN16).</p>
        </div>
      </div>

      {!carregando && !erroLista && (
        <div className="alertas-resumo" role="group" aria-label="Filtrar alertas por situação" data-tour="alertas-filtros">
          <div className="alertas-contadores">
            {FILTROS.map((item) => {
              const selecionado = filtro === item.chave
              return (
                <button
                  key={item.chave}
                  type="button"
                  className={`alerta-contador c-${item.classe}${selecionado ? ' selecionado' : ''}`}
                  aria-pressed={selecionado}
                  onClick={() => setFiltro((atual) => (atual === item.chave ? null : item.chave))}
                >
                  <span className="alerta-contador-numero">{contagens[item.chave]}</span>
                  <span className="alerta-contador-rotulo">{item.rotulo}</span>
                </button>
              )
            })}
          </div>
          {filtro && (
            <button
              type="button"
              className="botao secundario"
              onClick={() => setFiltro(null)}
            >
              Mostrar todos
            </button>
          )}
        </div>
      )}

      {carregando && (
        <p className="feedback carregando" aria-live="polite">
          Carregando alertas...
        </p>
      )}

      {!carregando && erroLista && (
        <div className="erro alertas-erro-lista" role="alert">
          <span>{erroLista}</span>
          <button
            type="button"
            className="botao secundario"
            disabled={carregando}
            onClick={() => setTentativa((n) => n + 1)}
          >
            Tentar novamente
          </button>
        </div>
      )}

      {!carregando && !erroLista && alertasOrdenados.length === 0 && (
        <p className="discreto">Nenhum alerta registrado</p>
      )}

      {!carregando && !erroLista && alertasOrdenados.length > 0 && alertasFiltrados.length === 0 && (
        <p className="discreto">Nenhum alerta nesta categoria.</p>
      )}

      {!carregando && !erroLista && alertasFiltrados.length > 0 && (
        <div key={filtro ?? 'todos'} className="alertas-lista entrada-cascata" data-tour="alertas-lista">
          {alertasFiltrados.map((alerta, indice) => {
            const ativo = alerta.status === 'ativo'
            const severidade = SEVERIDADES[alerta.severidade] ?? { texto: alerta.severidade, classe: 'neutro' }
            const rotuloGrandeza = ROTULOS_GRANDEZA[alerta.grandeza] ?? alerta.grandeza
            const textoStatus = ativo ? 'Ativo' : `Encerrado em ${formatarDataHora(alerta.encerrado_em)}`
            const feedback = estadoPorAlerta[alerta.id]
            const semCienciaCritica = ativo && alerta.severidade === 'critico' && !alerta.ciencia
            const classesCartao = [
              'alerta-cartao',
              `s-${severidade.classe}`,
              semCienciaCritica && 'sem-ciencia',
              !ativo && 'encerrado',
            ]

            return (
              <article
                key={alerta.id}
                className={classesCartao.filter(Boolean).join(' ')}
                style={{ '--i': indice }}
              >
                <header className="alerta-topo">
                  <div className="alerta-badges">
                    <span className={`pilula ${severidade.classe}`}>{severidade.texto}</span>
                    <span className={`selo ${ativo ? 'invalida' : 'valida'}`}>{textoStatus}</span>
                  </div>
                  <span className="discreto">Início: {formatarDataHora(alerta.inicio)}</span>
                </header>

                <p className="alerta-mensagem">{alerta.mensagem}</p>

                <details className="mais-detalhes">
                  <summary>Ver detalhes e orientação</summary>
                  <div className="alerta-detalhes">
                    <span>
                      Grandeza: <strong>{rotuloGrandeza}</strong>
                    </span>
                    <span>
                      Valor: <strong>{formatarValorAlerta(alerta)}</strong>
                    </span>
                  </div>

                  {ativo ? (
                    <p className="alerta-orientacao">
                      <strong>O que fazer:</strong> {ORIENTACOES[alerta.severidade] ?? ORIENTACOES.atencao}
                    </p>
                  ) : (
                    <p className="alerta-orientacao encerrada">
                      <strong>Resolvido:</strong> as leituras voltaram ao normal.
                    </p>
                  )}
                </details>

                {alerta.ciencia && (
                  <div className="alerta-ciencia">
                    <div className="alerta-ciencia-linha">
                      <svg className="alerta-check" viewBox="0 0 20 20" width="18" height="18" aria-hidden="true">
                        <circle
                          cx="10"
                          cy="10"
                          r="8"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="1.75"
                        />
                        <path
                          className="alerta-check-traco"
                          d="M6 10.5l2.6 2.6L14.2 7.5"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        />
                      </svg>
                      <p>
                        Ciência registrada por {alerta.ciencia.user_id} em {formatarDataHora(alerta.ciencia.em)}
                      </p>
                    </div>
                    {ativo && (
                      <p className="discreto">
                        A ciência não encerra o alerta: ele segue ativo até as leituras voltarem à faixa normal (RN15, RN16).
                      </p>
                    )}
                  </div>
                )}

                {ativo && !alerta.ciencia && !registraCiencia && (
                  <p className="discreto">Aguardando a ciência do técnico responsável.</p>
                )}

                {(ativo && !alerta.ciencia && registraCiencia) || feedback ? (
                  <div className="alerta-acoes" data-tour={indice === 0 ? 'alertas-ciencia' : undefined}>
                    {ativo && !alerta.ciencia && (
                      <button
                        type="button"
                        className="botao botao-principal alerta-botao-ciencia"
                        disabled={Boolean(feedback?.carregando)}
                        onClick={() => aoRegistrarCiencia(alerta.id)}
                      >
                        {feedback?.carregando && <span className="alerta-spinner" aria-hidden="true" />}
                        {feedback?.carregando ? 'Registrando...' : 'Registrar ciência'}
                      </button>
                    )}
                    {feedback?.carregando && (
                      <p className="feedback carregando" aria-live="polite">
                        Registrando ciência...
                      </p>
                    )}
                    {feedback?.sucesso && (
                      <p className="feedback sucesso" aria-live="polite">
                        {feedback.sucesso}
                      </p>
                    )}
                    {feedback?.erro && (
                      <p className="feedback erro" role="alert" aria-live="polite">
                        {feedback.erro}
                      </p>
                    )}
                  </div>
                ) : null}
                <Comentarios alertaId={alerta.id} usuario={usuario} />
              </article>
            )
          })}
        </div>
      )}
    </section>
  )
}
