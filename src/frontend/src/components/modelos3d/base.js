import { createContext, useEffect, useMemo } from 'react'
import { useThree } from '@react-three/fiber'
import * as THREE from 'three'

// Utilitários compartilhados pelos modelos 3D das peças (sem JSX).
export const PI = Math.PI
export const COR_DESTAQUE = '#e30613'

// Intensidade do brilho vermelho de destaque da peça (0 = sem destaque).
export const Destaque = createContext(0)

export const movimentoReduzido = () => document.documentElement.dataset.movimento === 'reduzido'
  || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

// Textura desenhada em canvas, com a filtragem máxima da placa de vídeo para continuar nítida no zoom.
export function useTextura(desenhar, largura, altura) {
  const gl = useThree((estado) => estado.gl)
  const textura = useMemo(() => {
    const canvas = document.createElement('canvas')
    canvas.width = largura
    canvas.height = altura
    desenhar(canvas.getContext('2d'), largura, altura)
    const t = new THREE.CanvasTexture(canvas)
    t.colorSpace = THREE.SRGBColorSpace
    t.anisotropy = gl.capabilities.getMaxAnisotropy()
    return t
  }, [desenhar, largura, altura, gl])
  useEffect(() => () => textura.dispose(), [textura])
  return textura
}

// Arco de jumper entre dois pontos, subindo "altura" acima do mais alto.
export function arco(a, b, altura) {
  const topo = Math.max(a[1], b[1]) + altura
  const em = (t, y) => [a[0] + (b[0] - a[0]) * t, y, a[2] + (b[2] - a[2]) * t]
  return [a, em(0.02, a[1] + altura * 0.6), em(0.25, topo), em(0.75, topo), em(0.98, b[1] + altura * 0.6), b]
}
