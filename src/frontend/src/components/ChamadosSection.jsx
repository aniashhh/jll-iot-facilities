import { useCallback, useEffect, useId, useState } from 'react'
import { podeRegistrarCiencia } from '../config/acesso.js'
import { assinarTempoReal, buscarAlertas, registrarCiencia } from '../services/api.js'
import { Comentarios } from './Comentarios.jsx'
import './Chamados.css'

const SEVERIDADES = { critico: 'Crítico', atencao: 'Atenção' }

// Ativos primeiro, críticos antes, depois o mais recente.
function ordenarChamados(a, b) {
  return (b.status === 'ativo') - (a.status === 'ativo')
    || (b.severidade === 'critico') - (a.severidade === 'critico')
    || Date.parse(b.inicio) - Date.parse(a.inicio)
}

const horario = (iso) => new Date(iso).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })

// Chamados do técnico: alertas de todos os prédios dele, cada um com o prédio e o local do equipamento.
// O técnico registra a ciência aqui, em nome do usuário logado; o alerta segue ativo até normalizar (RF031, RN16).
export function ChamadosSection({ predios, usuario }) {
  const [chamados, setChamados] = useState([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState(null)
  const [registrando, setRegistrando] = useState({})
  const tituloId = useId()
  const registraCiencia = podeRegistrarCiencia(usuario)

  const buscarTodos = useCallback(() => Promise.all(predios.map((predio) => buscarAlertas(predio.deviceId)
    .then((lista) => (Array.isArray(lista) ? lista : [])
      .map((a) => ({ ...a, predioNome: predio.nome, deviceId: predio.deviceId })))))
    .then((listas) => listas.flat().sort(ordenarChamados)), [predios])

  useEffect(() => {
    let ativo = true
    setCarregando(true)
    setErro(null)
    buscarTodos()
      .then((lista) => { if (ativo) setChamados(lista) })
      .catch((e) => { if (ativo) setErro(e.message || 'Falha ao carregar os chamados.') })
      .finally(() => { if (ativo) setCarregando(false) })
    return () => { ativo = false }
  }, [buscarTodos])

  // Chamado novo ou encerrado chega pelo SSE: atualiza a lista sem recarregar a página.
  useEffect(() => assinarTempoReal('alert', () => {
    buscarTodos().then(setChamados).catch(() => {})
  }), [buscarTodos])

  async function darCiencia(chamado) {
    setRegistrando((atual) => ({ ...atual, [chamado.id]: { carregando: true } }))
    try {
      const { entregueAoNo, ...atualizado } = await registrarCiencia(chamado.id, usuario.login, chamado.deviceId)
      setChamados((lista) => lista.map((c) => (c.id === chamado.id ? { ...c, ...atualizado } : c)))
      setRegistrando((atual) => ({ ...atual, [chamado.id]: { entregueAoNo } }))
    } catch (e) {
      setRegistrando((atual) => ({ ...atual, [chamado.id]: { erro: e.message || 'Falha ao registrar a ciência.' } }))
    }
  }

  return (
    <section className="painel" aria-labelledby={tituloId}>
      <h2 id={tituloId} className="titulo-secao">Chamados</h2>
      {erro && <p className="erro" role="alert">{erro}</p>}
      {carregando && <p className="feedback carregando" role="status">Carregando os chamados...</p>}
      {!carregando && !erro && chamados.length === 0 && <p className="discreto">Nenhum chamado nos seus prédios.</p>}
      <ul className="chamados" data-tour="chamados-lista">
        {chamados.map((c, indice) => {
          const estado = registrando[c.id]
          return (
            <li key={`${c.deviceId}|${c.id}`} className={`chamado ${c.severidade} ${c.status}`}>
              {/* Informação à esquerda e a ação principal à direita, sempre no mesmo lugar em todos os chamados. */}
              <div className="chamado-corpo">
                <div className="chamado-info">
                  <div className="chamado-topo">
                    <span className={`selo-severidade ${c.severidade}`}>{SEVERIDADES[c.severidade] ?? c.severidade}</span>
                    <span className="discreto">{c.status === 'ativo' ? 'Em aberto' : 'Encerrado'} · {horario(c.inicio)}</span>
                  </div>
                  <p className="chamado-mensagem">{c.mensagem}</p>
                  <p className="chamado-local">
                    <strong>{c.predioNome}</strong>
                    {c.local && <> · {c.local}</>}
                  </p>
                  <p className="chamado-detalhe">
                    {c.valor != null && <>Valor: <strong>{c.valor} {c.unidade}</strong> · </>}
                    {c.ciencia ? `Ciente: ${c.ciencia.user_id}` : 'Sem ciência registrada'}
                  </p>
                </div>
                {registraCiencia && c.status === 'ativo' && !c.ciencia && (
                  <div className="chamado-acoes" data-tour={indice === 0 ? 'chamados-ciencia' : undefined}>
                    <button
                      type="button"
                      className="botao botao-principal"
                      disabled={Boolean(estado?.carregando)}
                      onClick={() => darCiencia(c)}
                    >
                      {estado?.carregando ? 'Registrando...' : 'Registrar ciência'}
                    </button>
                    {estado?.erro && <p className="feedback erro" role="alert">{estado.erro}</p>}
                  </div>
                )}
              </div>
              {estado?.entregueAoNo === true && (
                <p className="feedback sucesso" role="status">Ciência enviada ao nó: o LED RGB pisca em branco.</p>
              )}
              {estado?.entregueAoNo === false && (
                <p className="feedback erro" role="status">
                  Ciência registrada no sistema, mas não chegou ao nó (falha no broker).
                </p>
              )}
              <Comentarios alertaId={c.id} usuario={usuario} />
            </li>
          )
        })}
      </ul>
    </section>
  )
}
