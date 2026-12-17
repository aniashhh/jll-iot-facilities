// Quantos recipientes cheios o consumo acumulado já representa, e a fração do próximo já gasta (0 a 1).
export function calcularRecipientes(valor, capacidade) {
  const total = valor / capacidade
  const cheios = Math.floor(total)
  return { cheios, parcial: total - cheios }
}
