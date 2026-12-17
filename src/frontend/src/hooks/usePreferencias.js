import { useEffect, useState } from 'react'

// Preferências de leitura do painel: valem só neste navegador (conveniência do usuário).
// index.html aplica a mesma chave antes da primeira pintura, para o tema não piscar.
export const CHAVE_PREFERENCIAS = 'painel-g05-preferencias'
export const PADRAO = { tema: 'sistema', texto: 'padrao', movimento: 'padrao' }
const VALIDOS = {
  tema: ['sistema', 'claro', 'escuro'],
  texto: ['padrao', 'grande', 'maior'],
  movimento: ['padrao', 'reduzido'],
}

// Dado salvo no navegador pode estar corrompido ou ser antigo: só aceita valores conhecidos.
export function normalizarPreferencias(bruto) {
  const resultado = { ...PADRAO }
  for (const [campo, opcoes] of Object.entries(VALIDOS)) {
    if (opcoes.includes(bruto?.[campo])) resultado[campo] = bruto[campo]
  }
  return resultado
}

function carregar() {
  try {
    return normalizarPreferencias(JSON.parse(localStorage.getItem(CHAVE_PREFERENCIAS) ?? '{}'))
  } catch {
    return PADRAO
  }
}

export function usePreferencias() {
  const [preferencias, setPreferencias] = useState(carregar)

  useEffect(() => {
    const raiz = document.documentElement
    raiz.dataset.tema = preferencias.tema
    raiz.dataset.texto = preferencias.texto
    raiz.dataset.movimento = preferencias.movimento
    try {
      localStorage.setItem(CHAVE_PREFERENCIAS, JSON.stringify(preferencias))
    } catch {
      // Navegação privada ou armazenamento bloqueado: a preferência vale só nesta visita.
    }
  }, [preferencias])

  const alterar = (campo, valor) => setPreferencias((atual) => ({ ...atual, [campo]: valor }))
  return { preferencias, alterar }
}
