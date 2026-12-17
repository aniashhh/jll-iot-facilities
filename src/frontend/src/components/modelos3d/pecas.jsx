import { useContext, useRef } from 'react'
import { useFrame } from '@react-three/fiber'
import { RoundedBox } from '@react-three/drei'
import { Destaque, movimentoReduzido, PI, COR_DESTAQUE, useTextura } from './base.js'
import { Anel, BarraPinos, Caixa, Cilindro, Mat, Parafuso, Plano, Tubo } from './primitivas.jsx'
import {
  ESCALA, desenharEtiquetaModulo, desenharEtiquetaSct, desenharEtiquetaYf, desenharPlacaEsp32, desenharProtoboard,
  desenharSmd103, desenharTelaLcd, desenharTextoZmpt,
} from './texturas.js'

// Peças em escala real (1 unidade = 1 cm), modeladas pelas fotos da bancada e das peças dos fabricantes.
const t = (logico) => logico * ESCALA

export function Protoboard() {
  const topo = useTextura(desenharProtoboard, t(1650), t(550))
  return (
    <group>
      <RoundedBox args={[16.5, 0.85, 5.5]} radius={0.08} smoothness={3}><Mat cor="#eeede6" rugosidade={0.55} /></RoundedBox>
      <Plano largura={16.4} altura={5.4} mapa={topo} position={[0, 0.427, 0]} />
      {/* Canal central e encaixes laterais (rabo de andorinha) das protoboards modulares */}
      <Caixa tamanho={[16.3, 0.06, 0.28]} cor="#d2d0c5" position={[0, 0.4, 0]} />
      {[-6, -2, 2, 6].map((x) => (
        <group key={x}>
          <Caixa tamanho={[0.6, 0.5, 0.18]} cor="#e6e4dc" position={[x, -0.1, 2.83]} />
          <Caixa tamanho={[0.6, 0.5, 0.18]} cor="#e6e4dc" position={[x, -0.1, -2.83]} />
        </group>
      ))}
    </group>
  )
}

export function Esp32() {
  const placa = useTextura(desenharPlacaEsp32, t(550), t(280))
  const etiqueta = useTextura(desenharEtiquetaModulo, t(220), t(160))
  return (
    <group>
      <Caixa tamanho={[5.5, 0.16, 2.8]} cor="#141414" rugosidade={0.7} position={[0, 0.08, 0]} />
      <Plano largura={5.5} altura={2.8} mapa={placa} position={[0, 0.162, 0]} />
      <Caixa tamanho={[1.85, 0.08, 1.9]} cor="#1e1e1e" position={[1.75, 0.2, 0]} />
      <RoundedBox args={[1.55, 0.3, 1.62]} radius={0.04} position={[1.7, 0.39, 0]}>
        <Mat cor="#cfd3d8" metal={0.9} rugosidade={0.28} />
      </RoundedBox>
      <Plano largura={1.35} altura={1.0} mapa={etiqueta} position={[1.7, 0.545, 0]} />
      <Cilindro raio={0.1} altura={0.12} cor="#d4a72c" metal={0.95} rugosidade={0.25} position={[2.5, 0.3, 0.74]} />
      <Caixa tamanho={[0.75, 0.28, 0.8]} cor="#c9ccd1" metal={0.9} rugosidade={0.3} position={[-2.5, 0.3, 0]} />
      {[0.95, -0.95].map((z) => (
        <group key={z} position={[-1.95, 0.16, z]}>
          <Caixa tamanho={[0.42, 0.18, 0.32]} cor="#dadada" metal={0.6} position={[0, 0.09, 0]} />
          <Caixa tamanho={[0.2, 0.1, 0.16]} cor="#1a1a1a" position={[0, 0.22, 0]} />
        </group>
      ))}
      {/* Conversor USB-serial, regulador AMS1117 (com aba) e capacitor de tântalo laranja */}
      <Caixa tamanho={[0.5, 0.08, 0.5]} cor="#0d0d0d" position={[-1.05, 0.2, 0.3]} />
      <Caixa tamanho={[0.65, 0.14, 0.35]} cor="#0d0d0d" position={[-0.85, 0.23, -0.75]} />
      <Caixa tamanho={[0.35, 0.03, 0.3]} cor="#b8bcc2" metal={0.8} position={[-0.85, 0.18, -0.48]} />
      <Caixa tamanho={[0.3, 0.14, 0.18]} cor="#e08a1e" position={[-0.25, 0.23, -0.8]} />
      {[[-2.58, -1.18], [2.58, -1.18], [-2.58, 1.18], [2.58, 1.18]].map(([x, z]) => (
        <Anel key={`${x}${z}`} interno={0.1} externo={0.17} position={[x, 0.163, z]} />
      ))}
      <BarraPinos quantidade={19} position={[0, -0.125, 1.27]} />
      <BarraPinos quantidade={19} position={[0, -0.125, -1.27]} />
    </group>
  )
}

// Conversor de nível lógico: placa azul com 8 furos metalizados e componentes SMD (transistores, resistores "103").
export function ConversorNivel() {
  const smd = useTextura(desenharSmd103, t(60), t(30))
  return (
    <group>
      <Caixa tamanho={[1.35, 0.16, 1.65]} cor="#1f5fd6" rugosidade={0.6} position={[0, 0.08, 0]} />
      {[-0.381, -0.127, 0.127, 0.381].flatMap((x) => [0.67, -0.67].map((z) => (
        <Anel key={`${x}${z}`} interno={0.05} externo={0.11} position={[x, 0.162, z]} />
      )))}
      {[-0.25, 0.25].map((x) => (
        <group key={x} position={[x, 0.2, 0]}>
          <Caixa tamanho={[0.2, 0.08, 0.13]} cor="#111111" />
          {[-0.06, 0.06].map((dx) => <Caixa key={dx} tamanho={[0.03, 0.02, 0.08]} cor="#c9ccd1" metal={0.8} position={[dx, -0.03, 0.09]} />)}
        </group>
      ))}
      {[[-0.32, -0.32], [0.32, -0.32], [-0.32, 0.32], [0.32, 0.32]].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0.19, z]}>
          <Caixa tamanho={[0.22, 0.06, 0.12]} cor="#111111" />
          <Plano largura={0.2} altura={0.1} mapa={smd} position={[0, 0.031, 0]} />
        </group>
      ))}
      {[-0.52, 0.52].map((x) => <Caixa key={x} tamanho={[0.14, 0.08, 0.22]} cor="#d8c8a8" position={[x, 0.2, 0.1]} />)}
      <BarraPinos quantidade={4} position={[0, -0.125, 0.67]} />
      <BarraPinos quantidade={4} position={[0, -0.125, -0.67]} />
    </group>
  )
}

// Resistor de terminais: corpo bege com as faixas de cor do valor.
function Resistor({ position, faixas }) {
  return (
    <group position={position}>
      <mesh rotation-z={PI / 2} position-y={0.32}>
        <capsuleGeometry args={[0.1, 0.42, 4, 12]} />
        <Mat cor="#d9c29b" rugosidade={0.5} />
      </mesh>
      {faixas.map((cor, i) => (
        <Cilindro key={i} raio={0.106} altura={0.05} cor={cor} segmentos={14} rotation-z={PI / 2} position={[-0.17 + i * 0.11, 0.32, 0]} />
      ))}
      {[-0.4, 0.4].map((x) => <Cilindro key={x} raio={0.022} altura={0.34} cor="#b8bcc2" metal={0.9} segmentos={8} position={[x, 0.17, 0]} />)}
    </group>
  )
}
const FAIXAS_220 = ['#d32f2f', '#d32f2f', '#5d3a1a', '#c9a227']

// O LED alterna as cores de severidade (verde, amarelo e vermelho), como na bancada.
export function LedRgb() {
  const material = useRef()
  const destaque = useContext(Destaque)
  useFrame(({ clock }) => {
    if (!material.current || movimentoReduzido()) return
    material.current.emissive.set(['#22c55e', '#eab308', '#ef4444'][Math.floor(clock.elapsedTime / 1.2) % 3])
  })
  return (
    <group>
      {[-0.19, -0.06, 0.06, 0.19].map((x) => <Cilindro key={x} raio={0.022} altura={0.32} cor="#b8bcc2" metal={0.9} segmentos={8} position={[x, 0.16, 0]} />)}
      <Cilindro raio={0.29} altura={0.08} cor="#f1f1f1" position={[0, 0.36, 0]} />
      <mesh position={[0, 0.62, 0]}>
        <cylinderGeometry args={[0.25, 0.25, 0.5, 32]} />
        <meshStandardMaterial ref={material} color="#f5f5f5" roughness={0.35} transparent opacity={0.92}
          emissive="#22c55e" emissiveIntensity={destaque ? 1 : 0.75} />
      </mesh>
      <mesh position={[0, 0.87, 0]}>
        <sphereGeometry args={[0.25, 32, 16, 0, PI * 2, 0, PI / 2]} />
        <meshStandardMaterial color="#f5f5f5" roughness={0.35} transparent opacity={0.92} />
      </mesh>
      {[-0.5, 0, 0.5].map((z) => <Resistor key={z} position={[1, 0, z]} faixas={FAIXAS_220} />)}
    </group>
  )
}

// Botão tátil 6x6 mm com o capacitor do filtro RC de debounce ao lado.
export function Botao() {
  return (
    <group>
      <Caixa tamanho={[0.6, 0.35, 0.6]} cor="#1b1b1b" position={[0, 0.175, 0]} />
      <Caixa tamanho={[0.62, 0.04, 0.62]} cor="#c9ccd1" metal={0.85} rugosidade={0.3} position={[0, 0.37, 0]} />
      <Cilindro raio={0.17} altura={0.2} cor="#111111" position={[0, 0.49, 0]} />
      <group position={[0.85, 0, 0]}>
        <Cilindro raio={0.25} altura={0.55} cor="#1c1c1c" rugosidade={0.35} position={[0, 0.3, 0]} />
        <Caixa tamanho={[0.08, 0.5, 0.18]} cor="#9aa0a6" position={[0.22, 0.3, 0]} />
        <Cilindro raio={0.2} altura={0.02} cor="#b8bcc2" metal={0.9} position={[0, 0.585, 0]} />
      </group>
    </group>
  )
}

// ZMPT101B: transformador azul-turquesa com o texto moldado na lateral, borne verde, trimpot e LM358.
export function ModuloTensao() {
  const texto = useTextura(desenharTextoZmpt, t(320), t(200))
  const turquesa = '#4fb3d9'
  return (
    <group>
      <Caixa tamanho={[4.9, 0.16, 1.95]} cor="#1f4fc4" rugosidade={0.65} position={[0, 0.2, 0]} />
      {[[-2.25, -0.75], [2.25, -0.75], [-2.25, 0.75], [2.25, 0.75]].map(([x, z]) => (
        <Anel key={`${x}${z}`} interno={0.1} externo={0.17} position={[x, 0.282, z]} />
      ))}
      <RoundedBox args={[1.9, 1.55, 1.75]} radius={0.1} position={[0.1, 1.05, 0]}><Mat cor={turquesa} rugosidade={0.5} /></RoundedBox>
      <mesh position={[0.1, 1.05, 0.878]}>
        <planeGeometry args={[1.75, 1.1]} />
        <Mat mapa={texto} transparente rugosidade={0.5} />
      </mesh>
      <Caixa tamanho={[0.8, 0.95, 1.0]} cor="#2e8b3a" rugosidade={0.5} position={[1.75, 0.75, 0]} />
      {[-0.25, 0.25].map((z) => <Parafuso key={z} position={[1.75, 1.23, z]} />)}
      <Caixa tamanho={[0.55, 0.45, 0.55]} cor="#2155c9" position={[-0.6, 0.5, -0.55]} />
      <Cilindro raio={0.12} altura={0.06} cor="#d4a72c" metal={0.9} rugosidade={0.3} position={[-0.6, 0.75, -0.55]} />
      <Caixa tamanho={[0.5, 0.15, 0.4]} cor="#111111" position={[-1.15, 0.36, 0.35]} />
      {[-1.5, -1.0].map((x) => <Caixa key={x} tamanho={[0.16, 0.06, 0.08]} cor="#222222" position={[x, 0.31, -0.6]} />)}
      <BarraPinos quantidade={4} vertical position={[-2.2, 0.4, 0]} rotation-y={PI / 2} />
    </group>
  )
}

// Cabo do SCT-013 até o plugue P2 (coordenadas locais da peça).
const CABO_SCT = [[0, 0.6, -3.05], [0, 0.45, -3.8], [1.4, 0.25, -4.4], [3.3, 0.22, -3.5], [4.2, 0.3, -2.0], [4.25, 0.35, -1.25]]

// SCT-013: corpo azul com janela de 13 x 13 mm, núcleo de ferrite aparente, trava lateral e texto escuro.
export function SensorCorrente() {
  const etiqueta = useTextura(desenharEtiquetaSct, t(300), t(300))
  const azul = '#2a7de1'
  return (
    <group>
      <RoundedBox args={[3.2, 2.35, 3.2]} radius={0.24} position={[0, 1.175, -1.15]}><Mat cor={azul} rugosidade={0.4} /></RoundedBox>
      {[-1.125, 1.125].map((x) => (
        <RoundedBox key={x} args={[0.95, 2.35, 1.6]} radius={0.12} position={[x, 1.175, 1.2]}><Mat cor={azul} rugosidade={0.4} /></RoundedBox>
      ))}
      <RoundedBox args={[3.2, 2.35, 0.85]} radius={0.2} position={[0, 1.175, 2.32]}><Mat cor={azul} rugosidade={0.4} /></RoundedBox>
      {/* Núcleo de ferrite cinza-escuro dentro da janela e linha de abertura do núcleo bipartido */}
      {[-0.62, 0.62].map((x) => <Caixa key={x} tamanho={[0.06, 1.6, 1.4]} cor="#3a3d42" metal={0.4} position={[x, 1.175, 1.2]} />)}
      <Caixa tamanho={[1.24, 1.6, 0.06]} cor="#3a3d42" metal={0.4} position={[0, 1.175, 1.94]} />
      <Caixa tamanho={[3.22, 0.03, 0.04]} cor="#1a5cb8" position={[0, 2.36, 0.42]} />
      <Caixa tamanho={[0.45, 1.6, 1.3]} cor="#2470d0" position={[1.8, 1.05, 1.1]} />
      <Cilindro raio={0.1} altura={2.0} cor="#1f68c8" position={[-1.62, 1.175, 0.45]} />
      <Plano largura={2.7} altura={2.7} mapa={etiqueta} transparente position={[0, 2.356, -1.15]} />
      <Cilindro raio={0.26} altura={0.6} cor="#151515" rotation-x={PI / 2} position={[0, 0.6, -3.0]} />
      <Tubo pontos={CABO_SCT} raio={0.11} cor="#151515" />
      <group position={[4.25, 0.35, -1.0]} rotation-x={PI / 2}>
        <Cilindro raio={0.22} altura={0.7} cor="#1b1b1b" />
        <Cilindro raio={0.09} altura={0.55} cor="#d4d7dc" metal={0.95} rugosidade={0.2} position={[0, 0.6, 0]} />
      </group>
    </group>
  )
}

const ANEIS_ROSCA = [-0.5, -0.32, -0.14, 0.04, 0.22, 0.4]
const CABO_VAZAO = [[-1.05, 1.55, -1.2], [-1.9, 1.2, -2.2], [-2.8, 0.45, -2.6], [-3.3, 0.35, -0.6], [-3.1, 0.4, 1.55]]
const FIOS_VAZAO = [['#facc15', -0.08], ['#dc2626', 0], ['#111111', 0.08]]

// YF-S201: corpo preto com nervuras, 4 colunas com parafusos Phillips, etiqueta "Sea" e cabo com conector.
export function SensorVazao() {
  const etiqueta = useTextura(desenharEtiquetaYf, t(256), t(256))
  const preto = '#141414'
  return (
    <group>
      {[-2.3, 2.3].map((x) => (
        <group key={x} position={[x, 1.05, 0]}>
          <Cilindro raio={0.98} altura={1.6} cor={preto} rugosidade={0.5} segmentos={40} rotation-z={PI / 2} />
          {ANEIS_ROSCA.map((d) => (
            <mesh key={d} position-x={Math.sign(x) * (0.15 + d)} rotation-y={PI / 2}>
              <torusGeometry args={[0.99, 0.05, 10, 40]} />
              <Mat cor="#1c1c1c" rugosidade={0.45} />
            </mesh>
          ))}
          <mesh position-x={Math.sign(x) * 0.81} rotation-y={Math.sign(x) * PI / 2}>
            <ringGeometry args={[0.6, 0.98, 32]} />
            <meshStandardMaterial color="#1a1a1a" roughness={0.6} />
          </mesh>
          <mesh position-x={Math.sign(x) * 0.8} rotation-y={Math.sign(x) * PI / 2}>
            <circleGeometry args={[0.6, 32]} />
            <meshStandardMaterial color="#030303" roughness={0.95} />
          </mesh>
        </group>
      ))}
      <Cilindro raio={1.65} altura={2.75} cor={preto} rugosidade={0.5} segmentos={48} position={[0, 1.42, 0]} />
      {[0.55, 1.15, 1.75, 2.35].map((y) => (
        <mesh key={y} position-y={y} rotation-x={PI / 2}>
          <torusGeometry args={[1.66, 0.035, 8, 48]} />
          <Mat cor="#1d1d1d" rugosidade={0.45} />
        </mesh>
      ))}
      {[[-1.3, -1.3], [1.3, -1.3], [-1.3, 1.3], [1.3, 1.3]].map(([x, z]) => (
        <group key={`${x}${z}`} position={[x, 0, z]}>
          <Cilindro raio={0.32} altura={2.85} cor={preto} rugosidade={0.5} position={[0, 1.42, 0]} />
          <Parafuso position={[0, 2.85, 0]} />
        </group>
      ))}
      <mesh rotation-x={-PI / 2} position={[0, 2.8, 0]}>
        <circleGeometry args={[1.3, 64]} />
        <Mat mapa={etiqueta} transparente rugosidade={0.5} />
      </mesh>
      {/* Saída do cabo: fios amarelo, vermelho e preto aparentes antes da capa preta */}
      {FIOS_VAZAO.map(([cor, dz]) => (
        <Cilindro key={cor} raio={0.05} altura={0.5} cor={cor} segmentos={10} rotation-z={PI / 2}
          rotation-y={0.6} position={[-1.65, 1.6, -0.9 + dz]} />
      ))}
      <Tubo pontos={CABO_VAZAO} raio={0.13} cor="#151515" />
      <Caixa tamanho={[0.75, 0.45, 0.5]} cor="#101010" rugosidade={0.5} position={[-3.1, 0.4, 1.85]} />
    </group>
  )
}

const PINOS_LCD = 16

export function DisplayLcd() {
  const tela = useTextura(desenharTelaLcd, t(1024), t(260))
  const destaque = useContext(Destaque)
  return (
    <group>
      <Caixa tamanho={[4.2, 0.16, 1.9]} cor="#1d4fbf" position={[0.2, 0.35, 0]} />
      {[[-3.6, -1.4], [3.6, -1.4], [-3.6, 1.4], [3.6, 1.4]].map(([x, z]) => (
        <Cilindro key={`${x}${z}`} raio={0.12} altura={0.95} cor="#2a2a2a" position={[x, 0.5, z]} />
      ))}
      <Caixa tamanho={[8, 0.16, 3.6]} cor="#1f7a45" rugosidade={0.6} position={[0, 1.05, 0]} />
      {[[-3.65, -1.45], [3.65, -1.45], [-3.65, 1.45], [3.65, 1.45]].map(([x, z]) => (
        <Anel key={`${x}${z}`} cor="#d4b14a" position={[x, 1.132, z]} />
      ))}
      {/* Barra de 16 pinos em pé ao longo da borda, como na foto do módulo */}
      <BarraPinos quantidade={PINOS_LCD} vertical comprimento={0.6} position={[-1.3, 1.25, -1.52]} />
      <RoundedBox args={[7.1, 0.7, 2.45]} radius={0.04} position={[0, 1.48, 0.15]}><Mat cor="#101010" rugosidade={0.45} /></RoundedBox>
      <mesh rotation-x={-PI / 2} position={[0, 1.835, 0.15]}>
        <planeGeometry args={[6.45, 1.64]} />
        <meshStandardMaterial map={tela} emissiveMap={tela} emissive={destaque ? COR_DESTAQUE : '#ffffff'}
          emissiveIntensity={destaque ? 0.5 : 0.55} roughness={0.25} />
      </mesh>
      <BarraPinos quantidade={4} position={[-4.25, 0.45, 0]} rotation={[0, PI / 2, PI / 2]} />
    </group>
  )
}
