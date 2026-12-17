import { useContext, useEffect, useMemo } from 'react'
import * as THREE from 'three'
import { COR_DESTAQUE, Destaque, PI } from './base.js'

// Formas básicas das peças. O material reage ao destaque da peça selecionada.
export function Mat({ cor = '#ffffff', metal = 0.1, rugosidade = 0.6, mapa, transparente = false, lados }) {
  const destaque = useContext(Destaque)
  return (
    <meshStandardMaterial
      color={cor}
      map={mapa ?? null}
      metalness={metal}
      roughness={rugosidade}
      transparent={transparente}
      depthWrite={!transparente}
      side={lados ?? THREE.FrontSide}
      emissive={destaque ? COR_DESTAQUE : '#000000'}
      emissiveIntensity={destaque}
    />
  )
}

export const Caixa = ({ tamanho, cor, metal, rugosidade, ...props }) => (
  <mesh {...props}><boxGeometry args={tamanho} /><Mat cor={cor} metal={metal} rugosidade={rugosidade} /></mesh>
)

export const Cilindro = ({ raio, altura, cor, metal, rugosidade, segmentos = 24, ...props }) => (
  <mesh {...props}>
    <cylinderGeometry args={[raio, raio, altura, segmentos]} />
    <Mat cor={cor} metal={metal} rugosidade={rugosidade} />
  </mesh>
)

// Plano deitado (virado para cima) com textura.
export const Plano = ({ largura, altura, mapa, transparente, ...props }) => (
  <mesh rotation-x={-PI / 2} {...props}>
    <planeGeometry args={[largura, altura]} />
    <Mat mapa={mapa} transparente={transparente} rugosidade={0.55} />
  </mesh>
)

// Furo de fixação metalizado (anel deitado).
export const Anel = ({ interno = 0.11, externo = 0.2, cor = '#d6d9de', ...props }) => (
  <mesh rotation-x={-PI / 2} {...props}>
    <ringGeometry args={[interno, externo, 24]} />
    <Mat cor={cor} metal={0.9} rugosidade={0.3} />
  </mesh>
)

// Parafuso Phillips: cabeça abaulada metálica com a fenda em cruz.
export const Parafuso = ({ raio = 0.17, ...props }) => (
  <group {...props}>
    <mesh scale={[1, 0.45, 1]}>
      <sphereGeometry args={[raio, 20, 10, 0, PI * 2, 0, PI / 2]} />
      <Mat cor="#c9ccd1" metal={0.9} rugosidade={0.25} />
    </mesh>
    <Caixa tamanho={[raio * 1.2, 0.03, 0.04]} cor="#4a4d52" position={[0, raio * 0.42, 0]} />
    <Caixa tamanho={[0.04, 0.03, raio * 1.2]} cor="#4a4d52" position={[0, raio * 0.42, 0]} />
  </group>
)

// Fios e cabos: tubo ao longo de uma curva suave. Os pontos são constantes de módulo (não recriar a cada render).
export function Tubo({ pontos, raio = 0.055, cor }) {
  const geometria = useMemo(
    () => new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pontos.map((p) => new THREE.Vector3(...p))), 64, raio, 10, false),
    [pontos, raio],
  )
  useEffect(() => () => geometria.dispose(), [geometria])
  return <mesh geometry={geometria}><Mat cor={cor} rugosidade={0.4} /></mesh>
}

// Barra de pinos macho: base plástica preta e pinos dourados.
export function BarraPinos({ quantidade, vertical = false, comprimento = 0.7, ...props }) {
  const posicoes = useMemo(
    () => Array.from({ length: quantidade }, (_, i) => (i - (quantidade - 1) / 2) * 0.254),
    [quantidade],
  )
  return (
    <group {...props}>
      <Caixa tamanho={[quantidade * 0.254, 0.25, 0.25]} cor="#111111" />
      {posicoes.map((x) => (
        <Caixa key={x} tamanho={vertical ? [0.064, comprimento, 0.064] : [0.064, comprimento, 0.064]} cor="#d4b14a"
          metal={0.95} rugosidade={0.3} position={[x, vertical ? comprimento / 2 - 0.1 : -comprimento / 2, 0]} />
      ))}
    </group>
  )
}
