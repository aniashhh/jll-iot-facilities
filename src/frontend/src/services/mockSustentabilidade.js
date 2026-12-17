// Relatório de sustentabilidade simulado, no formato proposto para GET /api/properties/:id/sustainability?from=&to=.
import { PREDIOS } from '../config/acesso.js'
import { calcularIndicadores, diasDoPeriodo, relatorioCsv } from '../utils/sustentabilidade.js'

// Perfil de consumo de cada prédio: EUI anual típico (kWh/m²·ano) e água por ocupante num dia útil (L).
// Valores diferentes de propósito, para a comparação entre prédios mostrar quem consome mais.
const CONSUMO = {
  'prop-01': { eui: 190, aguaPorPessoa: 50 },
  'prop-02': { eui: 245, aguaPorPessoa: 68 },
  'prop-03': { eui: 160, aguaPorPessoa: 44 },
}
const USO_FIM_DE_SEMANA = 0.4
const FATOR_SEMANA = (5 + 2 * USO_FIM_DE_SEMANA) / 7
const CHANCE_SEM_LEITURA = 0.06
const CHANCE_MANUAL = 0.2
const LATENCIA_MS = 500

// Pseudoaleatório estável (FNV-1a + mistura final do MurmurHash3): o mesmo prédio e dia sempre geram o mesmo valor,
// e textos quase iguais (dias seguidos) não caem todos na mesma faixa.
function sorteio(texto) {
  let h = 2166136261
  for (const c of texto) {
    h ^= c.charCodeAt(0)
    h = Math.imul(h, 16777619)
  }
  h ^= h >>> 16
  h = Math.imul(h, 0x85ebca6b)
  h ^= h >>> 13
  h = Math.imul(h, 0xc2b2ae35)
  h ^= h >>> 16
  return (h >>> 0) / 2 ** 32
}

const arredondar = (v) => Math.round(v * 100) / 100

function gerarDiario(predio, de, ate) {
  const consumo = CONSUMO[predio.id]
  return diasDoPeriodo(de, ate).map((data) => {
    const chance = sorteio(`${predio.id}|${data}`)
    if (chance < CHANCE_SEM_LEITURA) return { data, agua_l: null, energia_kwh: null, origem: null }
    const [ano, mes, dia] = data.split('-').map(Number)
    const fimDeSemana = [0, 6].includes(new Date(ano, mes - 1, dia).getDay())
    const variacao = 0.9 + sorteio(`${data}|${predio.id}`) * 0.2
    const energiaDia = (predio.area_m2 * consumo.eui) / 365 / FATOR_SEMANA
    return {
      data,
      energia_kwh: arredondar(energiaDia * (fimDeSemana ? USO_FIM_DE_SEMANA : 1) * variacao),
      agua_l: arredondar(predio.ocupantes * consumo.aguaPorPessoa * (fimDeSemana ? 0.3 : 1) * variacao),
      origem: chance < CHANCE_MANUAL ? 'manual' : 'sensor',
    }
  })
}

export async function sustentabilidadeMock(propriedadeId, de, ate) {
  await new Promise((resolve) => setTimeout(resolve, LATENCIA_MS))
  const predio = PREDIOS.find((p) => p.id === propriedadeId)
  if (!predio) throw new Error('Prédio não encontrado')
  const diario = gerarDiario(predio, de, ate)
  return { propriedade_id: predio.id, area_m2: predio.area_m2, de, ate, diario, ...calcularIndicadores(diario, predio.area_m2, predio.ocupantes) }
}

export async function exportarCsvMock(propriedadeId, de, ate) {
  const relatorio = await sustentabilidadeMock(propriedadeId, de, ate)
  const { ocupantes } = PREDIOS.find((p) => p.id === propriedadeId)
  return relatorioCsv(relatorio.diario, ocupantes)
}
