import { useEffect, useId, useRef, useState } from 'react'
import {
  MAX_AMBIENTES, MAX_ANDARES, MAX_SENSORES, TIPOS_SENSOR, adicionarAmbiente, adicionarAndar, adicionarSensor,
  atualizarPropriedade, localizarAmbiente, moverAndar, nomeSensor, removerAmbiente, removerAndar, removerSensor,
  renomearAmbiente, renomearAndar, sensoresEm, vincularSensor,
} from '../utils/perfilPredio.js'
import './PerfilSection.css'

const novoId = (prefixo) => `${prefixo}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`
const TEMPO_FEEDBACK_MS = 2500

// Aplica o resultado de uma regra do perfil: mostra o erro da regra ou salva e confirma "Salvo".
function useAcao(aoSalvar) {
  const [estado, setEstado] = useState(null)
  const timer = useRef(null)
  useEffect(() => () => clearTimeout(timer.current), [])

  async function executar(resultado) {
    clearTimeout(timer.current)
    if (!resultado.ok) {
      setEstado({ tipo: 'erro', texto: resultado.erro })
      return false
    }
    const salvo = await aoSalvar(resultado.perfil)
    setEstado(salvo.ok ? { tipo: 'sucesso', texto: 'Salvo' } : { tipo: 'erro', texto: salvo.erro })
    if (salvo.ok) timer.current = setTimeout(() => setEstado(null), TEMPO_FEEDBACK_MS)
    return salvo.ok
  }

  return { estado, executar, mostrarErro: (texto) => setEstado({ tipo: 'erro', texto }) }
}

function Feedback({ estado }) {
  if (!estado) return null
  return (
    <p className={`feedback ${estado.tipo} perfil-feedback`} role={estado.tipo === 'erro' ? 'alert' : 'status'}>
      {estado.texto}
    </p>
  )
}

// Edição de nome no próprio lugar: Enter salva, Esc cancela.
function EdicaoInline({ rotulo, valorInicial, aoConfirmar, aoCancelar }) {
  const [valor, setValor] = useState(valorInicial)
  return (
    <form
      className="perfil-inline"
      onSubmit={(e) => { e.preventDefault(); aoConfirmar(valor) }}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); aoCancelar() } }}
    >
      <label className="campo">
        <span className="perfil-oculto">{rotulo}</span>
        <input value={valor} onChange={(e) => setValor(e.target.value)} maxLength={60} autoFocus />
      </label>
      <button type="submit" className="botao">Salvar</button>
      <button type="button" className="botao secundario" onClick={aoCancelar}>Cancelar</button>
    </form>
  )
}

function Confirmacao({ texto, aoConfirmar, aoCancelar }) {
  const cancelarRef = useRef(null)
  useEffect(() => { cancelarRef.current?.focus() }, [])
  return (
    <div className="perfil-confirmacao" role="alertdialog" aria-label={texto}>
      <p>{texto}</p>
      <div className="perfil-acoes">
        <button type="button" className="botao perfil-perigo" onClick={aoConfirmar}>Excluir</button>
        <button ref={cancelarRef} type="button" className="botao secundario" onClick={aoCancelar}>Cancelar</button>
      </div>
    </div>
  )
}

function DadosPropriedade({ perfil, podeEditar, aoSalvar }) {
  const [dados, setDados] = useState(perfil.propriedade)
  const [erros, setErros] = useState({})
  const acao = useAcao(aoSalvar)
  const id = useId()
  const mudou = JSON.stringify(dados) !== JSON.stringify(perfil.propriedade)
  const campos = [
    ['nome', 'Nome do prédio'], ['cliente', 'Cliente'], ['endereco', 'Endereço'], ['ocupantes', 'Número de ocupantes'],
  ]

  async function salvar(e) {
    e.preventDefault()
    const resultado = atualizarPropriedade(perfil, dados)
    setErros(resultado.erros ?? {})
    // Após salvar, o formulário passa a mostrar os valores normalizados (sem espaços, ocupantes como número).
    if (await acao.executar(resultado)) setDados(resultado.perfil.propriedade)
  }

  return (
    <form className="painel perfil-bloco" data-tour="predio-dados" onSubmit={salvar} noValidate>
      <h3>Dados da propriedade</h3>
      <div className="perfil-campos">
        {campos.map(([campo, rotulo]) => (
          <label key={campo} className="campo">
            <span>{rotulo}</span>
            <input
              value={dados[campo]}
              inputMode={campo === 'ocupantes' ? 'numeric' : undefined}
              disabled={!podeEditar}
              aria-invalid={erros[campo] ? 'true' : undefined}
              aria-describedby={erros[campo] ? `${id}-${campo}` : undefined}
              onChange={(e) => setDados((atual) => ({ ...atual, [campo]: e.target.value }))}
            />
            {erros[campo] && <span id={`${id}-${campo}`} className="feedback erro" role="alert">{erros[campo]}</span>}
          </label>
        ))}
      </div>
      {podeEditar && (
        <div className="perfil-acoes">
          <button type="submit" className="botao" disabled={!mudou}>Salvar dados</button>
          <Feedback estado={acao.estado} />
        </div>
      )}
    </form>
  )
}

const rotulosSensores = (perfil, ambienteIds) => sensoresEm(perfil, ambienteIds).map((s) => nomeSensor(perfil, s, true))

// Cadastro de sensor direto no ambiente: escolhe o tipo e adiciona (RF011).
function NovoSensor({ perfil, ambiente, acao, aoFechar }) {
  const [tipo, setTipo] = useState(TIPOS_SENSOR[0].tipo)
  async function adicionar(e) {
    e.preventDefault()
    if (await acao.executar(adicionarSensor(perfil, { tipo, ambienteId: ambiente.id }, novoId('sensor')))) aoFechar()
  }
  return (
    <form
      className="perfil-inline perfil-novo-sensor"
      onSubmit={adicionar}
      onKeyDown={(e) => { if (e.key === 'Escape') { e.stopPropagation(); aoFechar() } }}
    >
      <label className="campo">
        <span>Tipo de sensor em {ambiente.nome}</span>
        <select value={tipo} onChange={(e) => setTipo(e.target.value)} autoFocus>
          {TIPOS_SENSOR.map((t) => <option key={t.tipo} value={t.tipo}>{t.rotulo}</option>)}
        </select>
      </label>
      <button type="submit" className="botao">Adicionar sensor</button>
      <button type="button" className="botao secundario" onClick={aoFechar}>Cancelar</button>
    </form>
  )
}

function AmbienteChip({ perfil, andar, ambiente, podeEditar, acao }) {
  const [modo, setModo] = useState(null)
  const sensores = rotulosSensores(perfil, [ambiente.id])

  function pedirExclusao() {
    const resultado = removerAmbiente(perfil, ambiente.id)
    if (!resultado.ok) acao.mostrarErro(resultado.erro)
    else setModo('excluir')
  }

  if (modo === 'renomear') {
    return (
      <li>
        <EdicaoInline
          rotulo={`Novo nome do ambiente ${ambiente.nome}`}
          valorInicial={ambiente.nome}
          aoCancelar={() => setModo(null)}
          aoConfirmar={async (nome) => { if (await acao.executar(renomearAmbiente(perfil, ambiente.id, nome))) setModo(null) }}
        />
      </li>
    )
  }
  if (modo === 'excluir') {
    return (
      <li>
        <Confirmacao
          texto={`Excluir o ambiente ${ambiente.nome} do ${andar.nome}?`}
          aoCancelar={() => setModo(null)}
          aoConfirmar={() => acao.executar(removerAmbiente(perfil, ambiente.id))}
        />
      </li>
    )
  }
  if (modo === 'sensor') {
    return (
      <li>
        <NovoSensor perfil={perfil} ambiente={ambiente} acao={acao} aoFechar={() => setModo(null)} />
      </li>
    )
  }
  return (
    <li className="perfil-ambiente">
      <span className="perfil-ambiente-nome">{ambiente.nome}</span>
      {sensores.map((s) => <span key={s} className="selo valida">{s}</span>)}
      {podeEditar && (
        <span className="perfil-ambiente-acoes">
          <button type="button" className="perfil-adicionar-sensor" aria-label={`Adicionar sensor em ${ambiente.nome}`}
            disabled={perfil.sensores.length >= MAX_SENSORES} onClick={() => setModo('sensor')}>+ Sensor</button>
          <button type="button" className="perfil-icone" aria-label={`Renomear ${ambiente.nome}`} onClick={() => setModo('renomear')}>✎</button>
          <button type="button" className="perfil-icone" aria-label={`Excluir ${ambiente.nome}`} onClick={pedirExclusao}>✕</button>
        </span>
      )}
    </li>
  )
}

function NovoAmbiente({ perfil, andar, acao }) {
  const [nome, setNome] = useState('')
  const cheio = andar.ambientes.length >= MAX_AMBIENTES
  async function adicionar(e) {
    e.preventDefault()
    if (await acao.executar(adicionarAmbiente(perfil, andar.id, nome, novoId('amb')))) setNome('')
  }
  return (
    <form className="perfil-inline" onSubmit={adicionar}>
      <label className="campo">
        <span className="perfil-oculto">Novo ambiente no {andar.nome}</span>
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Novo ambiente" maxLength={60} disabled={cheio} />
      </label>
      <button type="submit" className="botao secundario" disabled={cheio}>Adicionar</button>
      {cheio && <span className="discreto">Limite de {MAX_AMBIENTES} ambientes por andar.</span>}
    </form>
  )
}

function AcoesAndar({ perfil, andar, indice, acao, aoRenomear, aoExcluir }) {
  const acima = perfil.andares[indice - 1]
  const abaixo = perfil.andares[indice + 1]
  return (
    <div className="perfil-andar-acoes">
      <button type="button" className="perfil-icone" aria-label={`Mover ${andar.nome} para cima`}
        disabled={!acima || acima.subsolo !== andar.subsolo}
        onClick={() => acao.executar(moverAndar(perfil, andar.id, 'acima'))}>↑</button>
      <button type="button" className="perfil-icone" aria-label={`Mover ${andar.nome} para baixo`}
        disabled={!abaixo || abaixo.subsolo !== andar.subsolo}
        onClick={() => acao.executar(moverAndar(perfil, andar.id, 'abaixo'))}>↓</button>
      <button type="button" className="perfil-icone" aria-label={`Renomear ${andar.nome}`} onClick={aoRenomear}>✎</button>
      <button type="button" className="perfil-icone" aria-label={`Excluir ${andar.nome}`} onClick={aoExcluir}>✕</button>
    </div>
  )
}

function AndarCartao({ perfil, andar, indice, podeEditar, aoSalvar }) {
  const [modo, setModo] = useState(null)
  const acao = useAcao(aoSalvar)
  const sensores = rotulosSensores(perfil, andar.ambientes.map((a) => a.id))

  function pedirExclusao() {
    const resultado = removerAndar(perfil, andar.id)
    if (!resultado.ok) acao.mostrarErro(resultado.erro)
    else setModo('excluir')
  }

  return (
    <li className={`perfil-andar${andar.subsolo ? ' subsolo' : ''}`} style={{ '--i': indice }}>
      <div className="perfil-andar-topo">
        {modo === 'renomear' ? (
          <EdicaoInline
            rotulo={`Novo nome do ${andar.nome}`}
            valorInicial={andar.nome}
            aoCancelar={() => setModo(null)}
            aoConfirmar={async (nome) => { if (await acao.executar(renomearAndar(perfil, andar.id, nome))) setModo(null) }}
          />
        ) : (
          <h4>
            {andar.nome}
            {andar.subsolo && <span className="selo indisponivel">Subsolo</span>}
            <span className="discreto">{sensores.length ? `${sensores.length} sensor(es)` : 'sem sensores'}</span>
          </h4>
        )}
        {podeEditar && modo !== 'renomear' && (
          <AcoesAndar perfil={perfil} andar={andar} indice={indice} acao={acao}
            aoRenomear={() => setModo('renomear')} aoExcluir={pedirExclusao} />
        )}
      </div>
      {modo === 'excluir' && (
        <Confirmacao
          texto={`Excluir o ${andar.nome} e seus ambientes?`}
          aoCancelar={() => setModo(null)}
          aoConfirmar={() => acao.executar(removerAndar(perfil, andar.id))}
        />
      )}
      <ul className="perfil-ambientes" aria-label={`Ambientes do ${andar.nome}`}>
        {andar.ambientes.map((amb) => (
          <AmbienteChip key={amb.id} perfil={perfil} andar={andar} ambiente={amb} podeEditar={podeEditar} acao={acao} />
        ))}
        {!andar.ambientes.length && <li className="discreto">Nenhum ambiente cadastrado.</li>}
      </ul>
      {podeEditar && <NovoAmbiente perfil={perfil} andar={andar} acao={acao} />}
      <Feedback estado={acao.estado} />
    </li>
  )
}

function NovoAndar({ perfil, aoSalvar }) {
  const [nome, setNome] = useState('')
  const [subsolo, setSubsolo] = useState(false)
  const acao = useAcao(aoSalvar)
  const cheio = perfil.andares.length >= MAX_ANDARES
  async function adicionar(e) {
    e.preventDefault()
    if (await acao.executar(adicionarAndar(perfil, { nome, subsolo }, novoId('andar')))) {
      setNome('')
      setSubsolo(false)
    }
  }
  return (
    <form className="perfil-novo-andar" data-tour="predio-novo-andar" onSubmit={adicionar}>
      <label className="campo">
        <span>Novo andar</span>
        <input value={nome} onChange={(e) => setNome(e.target.value)} placeholder="Ex.: 3º andar" maxLength={60} disabled={cheio} />
      </label>
      <label className="perfil-checkbox">
        <input type="checkbox" checked={subsolo} onChange={(e) => setSubsolo(e.target.checked)} disabled={cheio} />
        <span>É subsolo</span>
      </label>
      <button type="submit" className="botao" disabled={cheio}>Adicionar andar</button>
      {cheio && <span className="discreto">Limite de {MAX_ANDARES} andares neste painel.</span>}
      <Feedback estado={acao.estado} />
    </form>
  )
}

function Andares({ perfil, podeEditar, aoSalvar }) {
  const ultimoAcimaDoSolo = perfil.andares.findLastIndex((a) => !a.subsolo)
  return (
    <section className="painel perfil-bloco" data-tour="predio-andares" aria-labelledby="perfil-andares">
      <h3 id="perfil-andares">Andares e ambientes</h3>
      <p className="discreto">Do topo para a base, como o prédio aparece na tela Início.</p>
      <ol className="perfil-andares entrada-cascata">
        {perfil.andares.flatMap((andar, i) => [
          <AndarCartao key={andar.id} perfil={perfil} andar={andar} indice={i} podeEditar={podeEditar} aoSalvar={aoSalvar} />,
          ...(i === ultimoAcimaDoSolo && perfil.andares[i + 1]?.subsolo
            ? [<li key="solo" className="perfil-solo" aria-hidden="true"><span>nível do solo</span></li>]
            : []),
        ])}
      </ol>
      {podeEditar && <NovoAndar perfil={perfil} aoSalvar={aoSalvar} />}
    </section>
  )
}

function localDoSensor(perfil, sensor) {
  const ambiente = sensor.ambienteId && localizarAmbiente(perfil, sensor.ambienteId)
  return ambiente ? `${ambiente.andar.nome} · ${ambiente.nome}` : 'Não instalado'
}

// Uma linha por sensor. Mudar o local exige clicar em "Mover": o select não salva sozinho,
// para que setas do teclado ou rolagem com o campo em foco não troquem o sensor de lugar sem querer.
function SensorLinha({ perfil, sensor, podeEditar, aoSalvar }) {
  const [destino, setDestino] = useState(sensor.ambienteId ?? '')
  const [confirmando, setConfirmando] = useState(false)
  const acao = useAcao(aoSalvar)
  const nome = nomeSensor(perfil, sensor)
  const mudou = destino !== (sensor.ambienteId ?? '')

  async function mover(e) {
    e.preventDefault()
    await acao.executar(vincularSensor(perfil, sensor.id, destino || null))
  }

  return (
    <li className="perfil-sensor-linha">
      <div className="perfil-sensor-info">
        <strong>{nome}</strong>
        <span className={`selo ${sensor.bancada ? 'valida' : 'indisponivel'}`}>
          {sensor.bancada ? 'Bancada · com leituras' : 'Cadastrado · aguardando dados'}
        </span>
        <span className="discreto">{localDoSensor(perfil, sensor)}</span>
      </div>
      {podeEditar && (
        <form className="perfil-inline" onSubmit={mover}>
          <label className="campo">
            <span className="perfil-oculto">Novo local de {nome}</span>
            <select value={destino} onChange={(e) => setDestino(e.target.value)}>
              <option value="">Não instalado</option>
              {perfil.andares.map((andar) => (
                <optgroup key={andar.id} label={andar.nome}>
                  {andar.ambientes.map((amb) => <option key={amb.id} value={amb.id}>{amb.nome}</option>)}
                </optgroup>
              ))}
            </select>
          </label>
          <button type="submit" className="botao secundario" disabled={!mudou}>Mover</button>
          {!sensor.bancada && (
            <button type="button" className="perfil-icone" aria-label={`Remover ${nome}`} onClick={() => setConfirmando(true)}>✕</button>
          )}
        </form>
      )}
      {confirmando && (
        <Confirmacao
          texto={`Remover o sensor ${nome} do prédio?`}
          aoCancelar={() => setConfirmando(false)}
          aoConfirmar={() => acao.executar(removerSensor(perfil, sensor.id))}
        />
      )}
      <Feedback estado={acao.estado} />
    </li>
  )
}

function Sensores({ perfil, podeEditar, aoSalvar }) {
  return (
    <section className="painel perfil-bloco" data-tour="predio-sensores" aria-labelledby="perfil-sensores">
      <h3 id="perfil-sensores">Sensores do prédio</h3>
      <details className="mais-detalhes">
        <summary>Como instalar, mover e excluir</summary>
        <p className="discreto">
          Para instalar um sensor novo, use "+ Sensor" no ambiente desejado. Sensores da bancada já enviam leituras;
          os cadastrados aguardam a instalação de um dispositivo. Para excluir um andar ou ambiente, mova antes os
          sensores dele, assim o histórico continua ligado ao lugar certo.
        </p>
      </details>
      <p className="discreto">{perfil.sensores.length} de {MAX_SENSORES} sensores cadastrados.</p>
      <ul className="perfil-sensores">
        {perfil.sensores.map((s) => (
          <SensorLinha key={s.id} perfil={perfil} sensor={s} podeEditar={podeEditar} aoSalvar={aoSalvar} />
        ))}
      </ul>
    </section>
  )
}

// Perfil do prédio (RF010, RF011, RF013): o gestor organiza andares, ambientes e sensores; o técnico só consulta.
export function PerfilSection({ perfil, salvando, erro, aoSalvar, aoNavegar }) {
  const [papel, setPapel] = useState('gestor')
  const podeEditar = papel === 'gestor'

  return (
    <section className="perfil" aria-labelledby="perfil-titulo">
      <div className="perfil-cabecalho">
        <div>
          <h2 id="perfil-titulo" className="titulo-secao">Perfil do prédio</h2>
          <p className="discreto">
            Organize os andares e ambientes do prédio e indique onde cada sensor está instalado.
            A ilustração da tela Início acompanha estas mudanças.
          </p>
        </div>
        <div className="perfil-papel" data-tour="predio-papel" role="group" aria-label="Visualizando como">
          <span className="discreto">Visualizando como</span>
          {[['gestor', 'Gestor'], ['tecnico', 'Técnico']].map(([valor, rotulo]) => (
            <button key={valor} type="button" aria-pressed={papel === valor} onClick={() => setPapel(valor)}>{rotulo}</button>
          ))}
        </div>
      </div>
      {!podeEditar && (
        <p className="perfil-aviso">
          Somente gestores podem alterar o perfil do prédio (RF013). Nesta prova de conceito o perfil de acesso é simulado.
        </p>
      )}
      {erro && <p className="erro" role="alert">{erro}</p>}
      {salvando && <p className="feedback carregando" role="status">Salvando...</p>}
      {!perfil ? (
        <div className="painel perfil-esqueleto" role="status">Carregando o perfil do prédio...</div>
      ) : (
        <>
          <DadosPropriedade perfil={perfil} podeEditar={podeEditar} aoSalvar={aoSalvar} />
          <Andares perfil={perfil} podeEditar={podeEditar} aoSalvar={aoSalvar} />
          <Sensores perfil={perfil} podeEditar={podeEditar} aoSalvar={aoSalvar} />
        </>
      )}
      <button type="button" className="botao secundario perfil-ver-inicio" onClick={() => aoNavegar?.('inicio')}>
        Ver o prédio na tela Início
      </button>
    </section>
  )
}
