// Desenhos em canvas das etiquetas, telas e serigrafias das peças, com base nas fotos das peças reais.
// Cada desenho trabalha em coordenadas "lógicas" e é ampliado por ESCALA, para a textura continuar nítida no zoom.
const PI = Math.PI
const MONO = '"Consolas", "Courier New", monospace'
const SANS = '"Arial", "Helvetica", sans-serif'
export const ESCALA = 2

const emEscala = (desenhar) => (ctx, w, h) => {
  ctx.scale(ESCALA, ESCALA)
  desenhar(ctx, w / ESCALA, h / ESCALA)
}
const centralizado = (ctx, texto, x, y) => ctx.fillText(texto, x - ctx.measureText(texto).width / 2, y)

export const desenharProtoboard = emEscala((ctx, w, h) => {
  ctx.fillStyle = '#f4f3ee'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#dcdad0'
  ctx.fillRect(0, h / 2 - 14, w, 28)
  ctx.fillRect(0, 98, w, 5)
  ctx.fillRect(0, h - 103, w, 5)
  const linha = (y, cor) => { ctx.fillStyle = cor; ctx.fillRect(45, y, w - 90, 3) }
  linha(22, '#d63a3a'); linha(86, '#2a7fd7'); linha(h - 89, '#d63a3a'); linha(h - 25, '#2a7fd7')
  ctx.font = `bold 20px ${SANS}`
  ctx.fillStyle = '#d63a3a'; ctx.fillText('+', 18, 30); ctx.fillText('+', w - 34, h - 82)
  ctx.fillStyle = '#2a7fd7'; ctx.fillText('−', 18, 94); ctx.fillText('−', w - 34, h - 18)
  const furo = (x, y) => {
    ctx.fillStyle = '#e4e2d8'; ctx.fillRect(x - 6, y - 6, 12, 12)
    ctx.fillStyle = '#2e2e2e'; ctx.fillRect(x - 4, y - 4, 8, 8)
  }
  for (const y of [42, 66, h - 70, h - 46]) {
    for (let g = 0; g < 10; g += 1) for (let i = 0; i < 5; i += 1) furo(96 + g * 150 + i * 25.4, y)
  }
  const linhas = [130, 155.4, 180.8, 206.2, 231.6, 318.4, 343.8, 369.2, 394.6, 420]
  ctx.font = `bold 13px ${MONO}`
  ctx.fillStyle = '#8b8b8b'
  'abcdefghij'.split('').forEach((letra, i) => { ctx.fillText(letra, 22, linhas[i] + 5); ctx.fillText(letra, w - 32, linhas[i] + 5) })
  for (let c = 0; c < 63; c += 1) {
    const x = 52.7 + c * 25.4
    for (const y of linhas) furo(x, y)
    if ((c + 1) % 5 === 0 || c === 0) { centralizado(ctx, String(c + 1), x, 114); centralizado(ctx, String(c + 1), x, 446) }
  }
})

export const desenharPlacaEsp32 = emEscala((ctx, w, h) => {
  ctx.fillStyle = '#141414'
  ctx.fillRect(0, 0, w, h)
  ctx.strokeStyle = '#d8d8d8'
  ctx.lineWidth = 2
  for (const [x, y] of [[18, 18], [w - 18, 18], [18, h - 18], [w - 18, h - 18]]) {
    ctx.beginPath(); ctx.arc(x, y, 12, 0, PI * 2); ctx.stroke()
  }
  ctx.fillStyle = '#e6e6e6'
  ctx.font = `bold 12px ${MONO}`
  const cima = ['5V', 'CMD', 'D3', 'D2', '13', 'GND', '12', '14', '27', '26', '25', '33', '32', '35', '34', 'VN', 'VP', 'EN', '3V3']
  const baixo = ['CLK', 'D0', 'D1', '15', '2', '0', '4', '16', '17', '5', '18', '19', 'GND', '21', 'RX', 'TX', '22', '23', 'GND']
  cima.forEach((t, i) => centralizado(ctx, t, 46 + i * 25.4 * 0.95, 34))
  baixo.forEach((t, i) => centralizado(ctx, t, 46 + i * 25.4 * 0.95, h - 24))
  ctx.font = `bold 14px ${MONO}`
  ctx.fillText('EN', 58, 116)
  ctx.fillText('BOOT', 50, 178)
})

export const desenharEtiquetaModulo = emEscala((ctx, w, h) => {
  ctx.fillStyle = '#f7f7f4'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#111'
  ctx.font = `bold 52px ${MONO}`
  centralizado(ctx, 'T26-G5', w / 2, 82)
  ctx.font = `bold 22px ${MONO}`
  centralizado(ctx, 'ESP-32U', w / 2, 130)
})

export const desenharTelaLcd = emEscala((ctx, w, h) => {
  const fundo = ctx.createLinearGradient(0, 0, 0, h)
  fundo.addColorStop(0, '#2f63ea')
  fundo.addColorStop(1, '#1f48c6')
  ctx.fillStyle = fundo
  ctx.fillRect(0, 0, w, h)
  const celula = { w: (w - 40) / 16, h: (h - 40) / 2 }
  ctx.fillStyle = 'rgba(255,255,255,0.06)'
  for (let l = 0; l < 2; l += 1) for (let c = 0; c < 16; c += 1) ctx.fillRect(20 + c * celula.w + 3, 20 + l * celula.h + 6, celula.w - 6, celula.h - 12)
  ctx.fillStyle = '#eef3ff'
  ctx.font = `bold ${Math.floor(celula.h * 0.72)}px ${MONO}`
  ;['AGUA  6.21L/min', 'CORR  9.08A  OK'].forEach((texto, l) => {
    texto.split('').forEach((ch, c) => ctx.fillText(ch, 20 + c * celula.w + celula.w * 0.14, 20 + l * celula.h + celula.h * 0.78))
  })
})

// Etiqueta redonda do YF-S201: logo "Sea" rosa, dados do modelo e selo PASS QC (como na foto do fabricante).
export const desenharEtiquetaYf = emEscala((ctx, w, h) => {
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = '#f7f7f5'
  ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2 - 2, 0, PI * 2); ctx.fill()
  ctx.strokeStyle = '#c2185b'
  ctx.lineWidth = 3
  ctx.beginPath(); ctx.arc(w / 2, h / 2, w / 2 - 8, 0, PI * 2); ctx.stroke()
  ctx.fillStyle = '#c2185b'
  ctx.font = `italic bold 40px "Georgia", serif`
  ctx.fillText('Sea', 52, 82)
  ctx.fillStyle = '#1e88e5'
  ctx.fillRect(56, 88, 60, 4)
  ctx.fillStyle = '#7b1fa2'
  ctx.font = `bold 13px ${SANS}`
  ctx.fillText('中江虹', 124, 74)
  ctx.save()
  ctx.translate(w / 2, h / 2 + 18)
  ctx.rotate(-0.32)
  ctx.fillStyle = '#4a2a4a'
  ctx.font = `bold 14px ${SANS}`
  ;['Water Flow Sensor', 'Model:YF-S201', 'working range:1-30L/min', 'water pressure:≤1.75MPa'].forEach((t, i) => {
    centralizado(ctx, t, -4, -20 + i * 19)
  })
  ctx.restore()
  ctx.strokeStyle = '#4a2a4a'
  ctx.lineWidth = 2
  ctx.beginPath(); ctx.arc(200, 92, 20, 0, PI * 2); ctx.stroke()
  ctx.fillStyle = '#4a2a4a'
  ctx.font = `bold 11px ${SANS}`
  centralizado(ctx, 'PASS', 200, 90)
  centralizado(ctx, 'QC', 200, 103)
})

// Texto em relevo escuro do SCT-013, lido com a janela acima (como na peça).
export const desenharEtiquetaSct = emEscala((ctx, w, h) => {
  ctx.clearRect(0, 0, w, h)
  ctx.save()
  ctx.translate(w / 2, h / 2)
  ctx.rotate(PI)
  ctx.fillStyle = '#16213d'
  ctx.font = `italic bold 58px ${SANS}`
  centralizado(ctx, 'YHDC®', 0, -50)
  ctx.font = `bold 34px ${SANS}`
  centralizado(ctx, 'CE', 0, -4)
  ctx.font = `bold 32px ${SANS}`
  centralizado(ctx, 'SCT013', 0, 46)
  ctx.font = `bold 28px ${SANS}`
  centralizado(ctx, '30A:1V', 0, 88)
  ctx.restore()
})

// Texto moldado na lateral do transformador do ZMPT101B (mesma cor do plástico, um tom mais escuro).
export const desenharTextoZmpt = emEscala((ctx, w, h) => {
  ctx.clearRect(0, 0, w, h)
  ctx.fillStyle = 'rgba(28, 110, 140, 0.9)'
  ctx.font = `bold 46px "Georgia", serif`
  centralizado(ctx, 'ZMPT101B', w / 2, h / 2 - 8)
  ctx.font = `bold 40px "Georgia", serif`
  centralizado(ctx, '2mA:2mA', w / 2, h / 2 + 46)
})

// Etiquetas "103" dos resistores SMD do conversor de nível.
export const desenharSmd103 = emEscala((ctx, w, h) => {
  ctx.fillStyle = '#111'
  ctx.fillRect(0, 0, w, h)
  ctx.fillStyle = '#e8e8e8'
  ctx.font = `bold ${Math.floor(h * 0.62)}px ${MONO}`
  centralizado(ctx, '103', w / 2, h * 0.75)
})
