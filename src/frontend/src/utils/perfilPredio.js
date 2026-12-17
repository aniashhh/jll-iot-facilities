// Perfil do prédio (RF010, RF011): propriedade, andares, ambientes e os sensores instalados em cada ambiente.
// Funções puras e imutáveis: cada alteração devolve { ok: true, perfil } ou { ok: false, erro }.

export const MAX_ANDARES = 8
export const MAX_AMBIENTES = 4
// Cada sensor sobe por uma prumada própria até o gateway; acima disso o desenho não comporta.
export const MAX_SENSORES = 10
const MAX_NOME = 40

// Tipos de sensor que o gestor pode instalar. O gateway (RSSI) fica sempre na cobertura.
export const TIPOS_SENSOR = [
  { tipo: 'vazao', rotulo: 'Vazão de água', rotuloCurto: 'Vazão' },
  { tipo: 'temperatura', rotulo: 'Temperatura', rotuloCurto: 'Temp.' },
  { tipo: 'corrente', rotulo: 'Corrente', rotuloCurto: 'Corrente' },
  { tipo: 'tensao', rotulo: 'Tensão', rotuloCurto: 'Tensão' },
  { tipo: 'vibracao', rotulo: 'Vibração', rotuloCurto: 'Vibração' },
]
const TIPO_POR_CHAVE = Object.fromEntries(TIPOS_SENSOR.map((t) => [t.tipo, t]))

// "bancada": sensores ligados ao ESP32 da bancada, que têm leituras reais.
// Sensores cadastrados pelo gestor ainda não têm dispositivo vinculado e aparecem sem leitura (RN12).
export const PERFIL_PADRAO = {
  propriedade: { nome: 'Prédio da bancada G05', cliente: 'JLL Corporate Solutions', endereco: 'São Paulo/SP', ocupantes: 120 },
  andares: [
    { id: 'andar-2', nome: '2º andar', subsolo: false, ambientes: [{ id: 'banheiro', nome: 'Banheiro' }, { id: 'escritorios', nome: 'Escritórios' }] },
    { id: 'andar-1', nome: '1º andar', subsolo: false, ambientes: [{ id: 'recepcao', nome: 'Recepção' }, { id: 'sala-tecnica', nome: 'Sala técnica' }] },
    { id: 'terreo', nome: 'Térreo', subsolo: false, ambientes: [{ id: 'quadro-eletrico', nome: 'Quadro elétrico' }, { id: 'hall', nome: 'Hall' }] },
    { id: 'subsolo', nome: 'Subsolo', subsolo: true, ambientes: [{ id: 'casa-bombas', nome: 'Casa de bombas' }] },
  ],
  sensores: [
    { id: 'vazao', tipo: 'vazao', ambienteId: 'banheiro', bancada: true },
    { id: 'temperatura', tipo: 'temperatura', ambienteId: 'sala-tecnica', bancada: true },
    { id: 'corrente', tipo: 'corrente', ambienteId: 'quadro-eletrico', bancada: true },
    { id: 'tensao', tipo: 'tensao', ambienteId: 'quadro-eletrico', bancada: true },
    { id: 'vibracao', tipo: 'vibracao', ambienteId: 'casa-bombas', bancada: true },
  ],
}

const ok = (perfil) => ({ ok: true, perfil })
const falha = (erro) => ({ ok: false, erro })
const mesmoNome = (a, b) => a.trim().toLocaleLowerCase('pt-BR') === b.trim().toLocaleLowerCase('pt-BR')

function validarNome(nome, existentes, tipo) {
  const limpo = String(nome ?? '').trim()
  if (!limpo) return `Informe o nome do ${tipo}.`
  if (limpo.length > MAX_NOME) return `O nome do ${tipo} pode ter até ${MAX_NOME} caracteres.`
  if (existentes.some((n) => mesmoNome(n, limpo))) return `Já existe um ${tipo} chamado "${limpo}".`
  return null
}

const ambientesDe = (perfil) => perfil.andares.flatMap((a) => a.ambientes.map((amb) => ({ ...amb, andar: a })))
export const localizarAmbiente = (perfil, ambienteId) => ambientesDe(perfil).find((a) => a.id === ambienteId) ?? null

// Nome de exibição: "Vazão de água" ou, se houver mais de um do mesmo tipo, "Vazão de água 2".
export function nomeSensor(perfil, sensor, curto = false) {
  const tipo = TIPO_POR_CHAVE[sensor.tipo]
  const base = curto ? tipo.rotuloCurto : tipo.rotulo
  const mesmos = perfil.sensores.filter((s) => s.tipo === sensor.tipo)
  return mesmos.length > 1 ? `${base} ${mesmos.indexOf(sensor) + 1}` : base
}

// Sensores instalados num conjunto de ambientes: é o que impede excluir sem antes realocar (RN05).
export const sensoresEm = (perfil, ambienteIds) => perfil.sensores.filter((s) => ambienteIds.includes(s.ambienteId))

function bloqueioPorSensores(perfil, ambienteIds, alvo) {
  const sensores = sensoresEm(perfil, ambienteIds)
  if (!sensores.length) return null
  const nomes = sensores.map((s) => nomeSensor(perfil, s)).join(', ')
  return `Não é possível excluir ${alvo}: mova antes os sensores instalados (${nomes}) para outro ambiente. Assim o histórico continua ligado ao lugar certo.`
}

// Subsolos ficam sempre abaixo dos andares acima do solo, preservando a ordem relativa.
const ordenar = (andares) => [...andares.filter((a) => !a.subsolo), ...andares.filter((a) => a.subsolo)]

export function adicionarAndar(perfil, { nome, subsolo = false }, id) {
  if (perfil.andares.length >= MAX_ANDARES) return falha(`O prédio pode ter até ${MAX_ANDARES} andares neste painel.`)
  const erro = validarNome(nome, perfil.andares.map((a) => a.nome), 'andar')
  if (erro) return falha(erro)
  const novo = { id, nome: nome.trim(), subsolo: Boolean(subsolo), ambientes: [] }
  // Andar comum entra no topo; subsolo entra na base.
  const andares = subsolo ? [...perfil.andares, novo] : [novo, ...perfil.andares]
  return ok({ ...perfil, andares: ordenar(andares) })
}

export function renomearAndar(perfil, andarId, nome) {
  const erro = validarNome(nome, perfil.andares.filter((a) => a.id !== andarId).map((a) => a.nome), 'andar')
  if (erro) return falha(erro)
  return ok({ ...perfil, andares: perfil.andares.map((a) => (a.id === andarId ? { ...a, nome: nome.trim() } : a)) })
}

export function moverAndar(perfil, andarId, direcao) {
  const i = perfil.andares.findIndex((a) => a.id === andarId)
  const j = direcao === 'acima' ? i - 1 : i + 1
  if (i < 0 || j < 0 || j >= perfil.andares.length) return falha('Não há para onde mover este andar.')
  if (perfil.andares[i].subsolo !== perfil.andares[j].subsolo) {
    return falha('Subsolos ficam sempre abaixo do térreo.')
  }
  const andares = [...perfil.andares]
  ;[andares[i], andares[j]] = [andares[j], andares[i]]
  return ok({ ...perfil, andares })
}

export function removerAndar(perfil, andarId) {
  const andar = perfil.andares.find((a) => a.id === andarId)
  if (!andar) return falha('Andar não encontrado.')
  const bloqueio = bloqueioPorSensores(perfil, andar.ambientes.map((a) => a.id), `o ${andar.nome}`)
  if (bloqueio) return falha(bloqueio)
  if (perfil.andares.length === 1) return falha('O prédio precisa ter ao menos um andar.')
  return ok({ ...perfil, andares: perfil.andares.filter((a) => a.id !== andarId) })
}

function alterarAndar(perfil, andarId, alterar) {
  return { ...perfil, andares: perfil.andares.map((a) => (a.id === andarId ? alterar(a) : a)) }
}

export function adicionarAmbiente(perfil, andarId, nome, id) {
  const andar = perfil.andares.find((a) => a.id === andarId)
  if (!andar) return falha('Andar não encontrado.')
  if (andar.ambientes.length >= MAX_AMBIENTES) return falha(`Cada andar pode ter até ${MAX_AMBIENTES} ambientes neste painel.`)
  const erro = validarNome(nome, andar.ambientes.map((a) => a.nome), 'ambiente')
  if (erro) return falha(erro)
  return ok(alterarAndar(perfil, andarId, (a) => ({ ...a, ambientes: [...a.ambientes, { id, nome: nome.trim() }] })))
}

export function renomearAmbiente(perfil, ambienteId, nome) {
  const ambiente = localizarAmbiente(perfil, ambienteId)
  if (!ambiente) return falha('Ambiente não encontrado.')
  const irmaos = ambiente.andar.ambientes.filter((a) => a.id !== ambienteId).map((a) => a.nome)
  const erro = validarNome(nome, irmaos, 'ambiente')
  if (erro) return falha(erro)
  return ok(alterarAndar(perfil, ambiente.andar.id, (a) => ({
    ...a, ambientes: a.ambientes.map((amb) => (amb.id === ambienteId ? { ...amb, nome: nome.trim() } : amb)),
  })))
}

export function removerAmbiente(perfil, ambienteId) {
  const ambiente = localizarAmbiente(perfil, ambienteId)
  if (!ambiente) return falha('Ambiente não encontrado.')
  const bloqueio = bloqueioPorSensores(perfil, [ambienteId], `o ambiente ${ambiente.nome}`)
  if (bloqueio) return falha(bloqueio)
  return ok(alterarAndar(perfil, ambiente.andar.id, (a) => ({ ...a, ambientes: a.ambientes.filter((amb) => amb.id !== ambienteId) })))
}

// Cadastra um sensor novo num ambiente (RF011). Ele entra sem dispositivo vinculado, portanto sem leituras.
export function adicionarSensor(perfil, { tipo, ambienteId }, id) {
  if (!TIPO_POR_CHAVE[tipo]) return falha('Escolha o tipo de sensor.')
  if (!localizarAmbiente(perfil, ambienteId)) return falha('Ambiente não encontrado.')
  if (perfil.sensores.length >= MAX_SENSORES) return falha(`O prédio pode ter até ${MAX_SENSORES} sensores neste painel.`)
  return ok({ ...perfil, sensores: [...perfil.sensores, { id, tipo, ambienteId, bancada: false }] })
}

// Sensores da bancada têm histórico de leituras: só podem ser desinstalados, nunca apagados (RN05).
export function removerSensor(perfil, sensorId) {
  const sensor = perfil.sensores.find((s) => s.id === sensorId)
  if (!sensor) return falha('Sensor não encontrado.')
  if (sensor.bancada) {
    return falha('Este sensor já tem leituras registradas e não pode ser apagado. Para tirá-lo do prédio, escolha "Não instalado".')
  }
  return ok({ ...perfil, sensores: perfil.sensores.filter((s) => s.id !== sensorId) })
}

// ambienteId null = sensor ainda não instalado (sai da ilustração).
export function vincularSensor(perfil, sensorId, ambienteId) {
  if (!perfil.sensores.some((s) => s.id === sensorId)) return falha('Sensor não encontrado.')
  if (ambienteId !== null && !localizarAmbiente(perfil, ambienteId)) return falha('Ambiente não encontrado.')
  return ok({ ...perfil, sensores: perfil.sensores.map((s) => (s.id === sensorId ? { ...s, ambienteId } : s)) })
}

// Dados da propriedade (RF010). Devolve os erros por campo; objeto vazio = válido.
export function validarPropriedade({ nome, cliente, endereco, ocupantes }) {
  const erros = {}
  const texto = (v) => String(v ?? '').trim()
  if (texto(nome).length < 2 || texto(nome).length > 80) erros.nome = 'Informe o nome do prédio (2 a 80 caracteres).'
  if (texto(cliente).length < 2 || texto(cliente).length > 80) erros.cliente = 'Informe o cliente (2 a 80 caracteres).'
  if (texto(endereco).length < 2 || texto(endereco).length > 120) erros.endereco = 'Informe o endereço (2 a 120 caracteres).'
  const n = Number(ocupantes)
  if (!/^\d+$/.test(String(ocupantes ?? '').trim()) || n < 1 || n > 100000) erros.ocupantes = 'Informe o número de ocupantes (1 a 100.000).'
  return erros
}

export function atualizarPropriedade(perfil, dados) {
  const erros = validarPropriedade(dados)
  if (Object.keys(erros).length) return { ok: false, erro: 'Corrija os campos destacados.', erros }
  const propriedade = {
    nome: dados.nome.trim(), cliente: dados.cliente.trim(), endereco: dados.endereco.trim(), ocupantes: Number(dados.ocupantes),
  }
  return ok({ ...perfil, propriedade })
}

// Perfil vindo de armazenamento ou da API é dado não confiável: confere a forma antes de usar.
export function perfilValido(p) {
  const nomeOk = (v) => typeof v === 'string' && v.trim().length > 0 && v.length <= MAX_NOME
  const sensorOk = (s) => s && typeof s.id === 'string' && Boolean(TIPO_POR_CHAVE[s.tipo]) && typeof s.bancada === 'boolean'
    && (s.ambienteId === null || Boolean(localizarAmbiente(p, s.ambienteId)))
  return Boolean(p) && typeof p === 'object'
    && Object.keys(validarPropriedade(p.propriedade ?? {})).length === 0
    && Array.isArray(p.andares) && p.andares.length >= 1 && p.andares.length <= MAX_ANDARES
    && p.andares.every((a) => a && typeof a.id === 'string' && nomeOk(a.nome) && typeof a.subsolo === 'boolean'
      && Array.isArray(a.ambientes) && a.ambientes.length <= MAX_AMBIENTES
      && a.ambientes.every((amb) => amb && typeof amb.id === 'string' && nomeOk(amb.nome)))
    && Array.isArray(p.sensores) && p.sensores.length <= MAX_SENSORES && p.sensores.every(sensorOk)
    && new Set(p.sensores.map((s) => s.id)).size === p.sensores.length
}

// --- Planta da ilustração (tela Início) ---
// Mesma área do desenho original: prédio de x 86 a 446, andares de y 72 a 344, gateway na cobertura.
const PREDIO = { x: 86, largura: 360, topo: 72, base: 344 }
export const GATEWAY = {
  chave: 'rssi', tipo: 'rssi', bancada: true, rotuloCurto: 'Wi-Fi', local: 'Cobertura · Gateway ESP32',
  comodo: { id: 'cobertura', x: 348, y: 42, largura: 84, altura: 30 },
  x: 395, y: 52, rotuloX: 416, rotuloY: 56, rotuloAlinhamento: 'start', caminho: 'M 395 52 L 395 22',
}

// Calcula andares, cômodos e sensores na escala do viewBox 520 x 380 a partir do perfil.
// Em cada sensor: chave = id único (identidade no desenho), tipo = grandeza lida, bancada = tem leituras reais.
export function montarPlanta(perfil) {
  const altura = (PREDIO.base - PREDIO.topo) / perfil.andares.length
  const andares = perfil.andares.map((a, i) => ({ id: a.id, nome: a.nome, subsolo: a.subsolo, y: PREDIO.topo + i * altura, altura }))
  const primeiroSubsolo = andares.find((a) => a.subsolo)
  const comodos = perfil.andares.flatMap((a, i) => {
    const largura = PREDIO.largura / Math.max(a.ambientes.length, 1)
    return a.ambientes.map((amb, k) => ({
      id: amb.id, nome: amb.nome, andarId: a.id, x: PREDIO.x + k * largura, y: andares[i].y, largura, altura,
    }))
  })
  const instalados = perfil.sensores.filter((s) => comodos.some((c) => c.id === s.ambienteId))
  const sensores = instalados.map((s, indice) => {
    const comodo = comodos.find((c) => c.id === s.ambienteId)
    const vizinhos = instalados.filter((o) => o.ambienteId === comodo.id)
    const posicao = vizinhos.indexOf(s)
    const x = comodo.x + (comodo.largura * (posicao + 1)) / (vizinhos.length + 1)
    const y = comodo.y + comodo.altura * 0.45
    // Cada sensor sobe por uma prumada própria do lado de fora do prédio até o gateway.
    const prumada = PREDIO.x + PREDIO.largura + 8 + indice * 6
    const andar = andares.find((a) => a.id === comodo.andarId)
    return {
      chave: s.id, tipo: s.tipo, bancada: s.bancada, nome: nomeSensor(perfil, s), rotuloCurto: nomeSensor(perfil, s, true),
      local: `${andar.nome} · ${comodo.nome}`,
      comodo: { id: comodo.id, x: comodo.x, y: comodo.y, largura: comodo.largura, altura: comodo.altura },
      x, y, rotuloX: x, rotuloY: y + Math.min(19, comodo.altura * 0.42),
      caminho: `M ${x} ${y} L ${prumada} ${y} L ${prumada} ${GATEWAY.y} L ${GATEWAY.x} ${GATEWAY.y}`,
    }
  })
  return {
    predio: PREDIO, andares, comodos, sensores: [...sensores, GATEWAY],
    linhaSolo: primeiroSubsolo ? primeiroSubsolo.y : PREDIO.base,
  }
}
