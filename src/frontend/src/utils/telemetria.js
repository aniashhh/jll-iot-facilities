// Regras puras de exibição da telemetria (sem React), testadas em telemetria.test.js.

// Uma leitura só tem valor exibível se for válida e numérica; caso contrário o painel mostra "—", nunca 0 (RN12).
export function valorExibivel(leitura) {
  return Boolean(leitura) && leitura.qualidade === 'valida'
    && typeof leitura.valor === 'number' && Number.isFinite(leitura.valor)
}

export function formatarValor(leitura, casas) {
  return valorExibivel(leitura) ? leitura.valor.toFixed(casas) : '—'
}

// Rótulo e classe visual da qualidade da leitura.
export function descreverQualidade(leitura) {
  if (!leitura) return { texto: 'Sem leitura', classe: 'indisponivel' }
  if (valorExibivel(leitura)) return { texto: 'Válida', classe: 'valida' }
  if (leitura.qualidade === 'invalida') return { texto: 'Inválida', classe: 'invalida' }
  return { texto: 'Indisponível', classe: 'indisponivel' }
}

// Frase curta para quem não é técnico: o que a leitura significa e se exige ação.
export function resumoSimples(leitura, grandeza) {
  if (leitura?.qualidade === 'invalida') return { texto: 'Leitura com erro do sensor', classe: 'atencao' }
  if (!valorExibivel(leitura)) return { texto: 'Sem leitura no momento', classe: 'neutro' }
  const severidade = grandeza?.severidade?.(leitura.valor) ?? 'normal'
  if (severidade === 'critico') return { texto: 'Crítico: acione a manutenção', classe: 'critico' }
  if (severidade === 'atencao') return { texto: 'Fora do esperado: acompanhe', classe: 'atencao' }
  return { texto: 'Tudo certo', classe: 'normal' }
}

// Situação de comunicação do nó (RF014, RN11): combina o Last Will (online/offline)
// com a idade da última leitura recebida.
export function situacaoComunicacao({ status, ultimaLeituraMs, intervaloS, intervalosLimite, agoraMs }) {
  if (status === 'offline') return 'offline'
  if (!ultimaLeituraMs) return 'aguardando'
  const idadeS = (agoraMs - ultimaLeituraMs) / 1000
  return idadeS > intervaloS * intervalosLimite ? 'sem_comunicacao' : 'online'
}

// Horário da leitura só é mostrado quando o firmware marcou o timestamp como confiável (NTP, RN02).
export function formatarHorario(leitura) {
  if (!leitura?.ts_confiavel || typeof leitura.timestamp !== 'string') return 'sem hora confiável'
  const data = new Date(leitura.timestamp)
  return Number.isNaN(data.getTime()) ? 'sem hora confiável' : data.toLocaleTimeString('pt-BR')
}

// O backend só devolve as leituras que chegaram. Quando o intervalo entre duas leituras passa de
// 3 vezes o intervalo típico (mediana, no mínimo 15 s), insere um ponto nulo entre elas para o gráfico
// mostrar o período sem dados como buraco, nunca ligando os pontos nem preenchendo com 0 (RN11, RN12).
export function inserirLacunas(pontos, { minimoMs = 15_000, fator = 3 } = {}) {
  const tempos = pontos.map((p) => Date.parse(p.timestamp))
  const passos = tempos.slice(1).map((t, i) => t - tempos[i]).filter((d) => d > 0).sort((a, b) => a - b)
  if (!passos.length) return pontos
  const limiteMs = Math.max(minimoMs, fator * passos[Math.floor(passos.length / 2)])
  return pontos.flatMap((ponto, i) => {
    if (i === 0 || tempos[i] - tempos[i - 1] <= limiteMs) return [ponto]
    const meio = new Date((tempos[i] + tempos[i - 1]) / 2).toISOString()
    return [{ timestamp: meio, valor: null, qualidade: 'indisponivel' }, ponto]
  })
}
