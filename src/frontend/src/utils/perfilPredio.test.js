import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  PERFIL_PADRAO, MAX_ANDARES, adicionarAndar, renomearAndar, moverAndar, removerAndar, adicionarAmbiente,
  renomearAmbiente, removerAmbiente, vincularSensor, atualizarPropriedade, perfilValido, montarPlanta,
  adicionarSensor, removerSensor, nomeSensor, MAX_SENSORES,
} from './perfilPredio.js'

const p = PERFIL_PADRAO

test('andar comum entra no topo e subsolo na base', () => {
  const topo = adicionarAndar(p, { nome: '3º andar' }, 'a3')
  assert.equal(topo.perfil.andares[0].id, 'a3')
  const base = adicionarAndar(p, { nome: 'Garagem', subsolo: true }, 'g')
  assert.equal(base.perfil.andares.at(-1).id, 'g')
  assert.equal(p.andares.length, 4, 'perfil original não muda')
})

test('nomes de andar e ambiente são validados', () => {
  assert.equal(adicionarAndar(p, { nome: '  ' }, 'x').ok, false)
  assert.match(adicionarAndar(p, { nome: 'térreo' }, 'x').erro, /Já existe/)
  assert.equal(renomearAndar(p, 'terreo', 'Térreo').ok, true, 'renomear para o próprio nome é permitido')
  assert.equal(adicionarAmbiente(p, 'terreo', 'hall', 'y').ok, false)
  assert.equal(renomearAmbiente(p, 'hall', 'Recepção').perfil.andares[2].ambientes[1].nome, 'Recepção')
})

test('limites de andares e ambientes', () => {
  let perfil = p
  for (let i = perfil.andares.length; i < MAX_ANDARES; i += 1) perfil = adicionarAndar(perfil, { nome: `Andar ${i}` }, `n${i}`).perfil
  assert.equal(adicionarAndar(perfil, { nome: 'Mais um' }, 'z').ok, false)
  let andar = adicionarAmbiente(p, 'subsolo', 'A', 'a').perfil
  andar = adicionarAmbiente(andar, 'subsolo', 'B', 'b').perfil
  andar = adicionarAmbiente(andar, 'subsolo', 'C', 'c').perfil
  assert.equal(adicionarAmbiente(andar, 'subsolo', 'D', 'd').ok, false)
})

test('não exclui andar ou ambiente com sensor instalado (RN05)', () => {
  const andar = removerAndar(p, 'terreo')
  assert.equal(andar.ok, false)
  assert.match(andar.erro, /Corrente, Tensão/)
  assert.equal(removerAmbiente(p, 'casa-bombas').ok, false)
  assert.equal(removerAmbiente(p, 'hall').ok, true)
  const realocado = vincularSensor(vincularSensor(p, 'corrente', 'hall').perfil, 'tensao', null).perfil
  assert.equal(removerAmbiente(realocado, 'quadro-eletrico').ok, true)
})

test('subsolo não sobe acima do térreo', () => {
  assert.equal(moverAndar(p, 'subsolo', 'acima').ok, false)
  assert.equal(moverAndar(p, 'andar-2', 'acima').ok, false)
  assert.deepEqual(moverAndar(p, 'andar-2', 'abaixo').perfil.andares.map((a) => a.id).slice(0, 2), ['andar-1', 'andar-2'])
})

test('vincular sensor exige ambiente existente', () => {
  assert.equal(vincularSensor(p, 'vazao', 'nao-existe').ok, false)
  assert.equal(vincularSensor(p, 'rssi', 'hall').ok, false)
  assert.equal(vincularSensor(p, 'vazao', null).perfil.sensores.find((s) => s.id === 'vazao').ambienteId, null)
})

test('dados da propriedade são validados por campo (RF010)', () => {
  const r = atualizarPropriedade(p, { nome: 'X', cliente: 'JLL', endereco: 'Rua A', ocupantes: '0' })
  assert.equal(r.ok, false)
  assert.deepEqual(Object.keys(r.erros).sort(), ['nome', 'ocupantes'])
  assert.equal(atualizarPropriedade(p, { nome: 'Torre B', cliente: 'JLL', endereco: 'Rua A', ocupantes: '80' }).perfil.propriedade.ocupantes, 80)
})

test('perfil não confiável é rejeitado', () => {
  assert.equal(perfilValido(p), true)
  assert.equal(perfilValido(null), false)
  assert.equal(perfilValido({ ...p, andares: [] }), false)
  assert.equal(perfilValido({ ...p, sensores: { vazao: 'fantasma' } }), false)
})

test('gestor cadastra sensor novo num ambiente, sem leituras próprias (RF011)', () => {
  const r = adicionarSensor(p, { tipo: 'vazao', ambienteId: 'escritorios' }, 's-novo')
  assert.equal(r.ok, true)
  const novo = r.perfil.sensores.at(-1)
  assert.deepEqual(novo, { id: 's-novo', tipo: 'vazao', ambienteId: 'escritorios', bancada: false })
  assert.equal(nomeSensor(r.perfil, novo), 'Vazão de água 2', 'mesmo tipo ganha número')
  assert.equal(nomeSensor(r.perfil, r.perfil.sensores[0]), 'Vazão de água 1')
  assert.equal(adicionarSensor(p, { tipo: 'pressao', ambienteId: 'hall' }, 'x').ok, false)
  assert.equal(adicionarSensor(p, { tipo: 'vazao', ambienteId: 'fantasma' }, 'x').ok, false)
  let cheio = p
  for (let i = p.sensores.length; i < MAX_SENSORES; i += 1) cheio = adicionarSensor(cheio, { tipo: 'corrente', ambienteId: 'hall' }, `c${i}`).perfil
  assert.equal(adicionarSensor(cheio, { tipo: 'corrente', ambienteId: 'hall' }, 'z').ok, false)
})

test('sensor cadastrado pode ser apagado; sensor da bancada não (RN05)', () => {
  const comNovo = adicionarSensor(p, { tipo: 'temperatura', ambienteId: 'hall' }, 't2').perfil
  assert.equal(removerAmbiente(comNovo, 'hall').ok, false, 'sensor novo também protege o ambiente')
  assert.equal(removerSensor(comNovo, 't2').perfil.sensores.length, p.sensores.length)
  assert.match(removerSensor(p, 'vazao').erro, /Não instalado/)
})

test('planta posiciona cômodos, sensores e linha do solo', () => {
  const planta = montarPlanta(p)
  assert.equal(planta.andares.length, 4)
  assert.equal(planta.linhaSolo, planta.andares[3].y)
  const corrente = planta.sensores.find((s) => s.chave === 'corrente')
  const tensao = planta.sensores.find((s) => s.chave === 'tensao')
  assert.equal(corrente.comodo.id, 'quadro-eletrico')
  assert.ok(corrente.x < tensao.x, 'sensores do mesmo cômodo não se sobrepõem')
  assert.equal(corrente.local, 'Térreo · Quadro elétrico')
  assert.equal(planta.sensores.at(-1).chave, 'rssi')
  const semVazao = montarPlanta(vincularSensor(p, 'vazao', null).perfil)
  assert.equal(semVazao.sensores.some((s) => s.chave === 'vazao'), false)
})
