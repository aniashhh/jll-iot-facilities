import { Component, useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { CameraControls, ContactShadows, Environment, Html, Lightformer } from '@react-three/drei'
import * as THREE from 'three'
import { COMPONENTES_3D } from '../config/componentes3d.js'
import { arco, Destaque, movimentoReduzido, PI } from './modelos3d/base.js'
import { Caixa, Tubo } from './modelos3d/primitivas.jsx'
import {
  Botao, ConversorNivel, DisplayLcd, Esp32, LedRgb, ModuloTensao, Protoboard, SensorCorrente, SensorVazao,
} from './modelos3d/pecas.jsx'
import './Visualizador3D.css'

// Visualizador 3D das peças do protótipo (modelos em ./modelos3d, em escala real: 1 unidade = 1 cm).
const MODELOS = {
  protoboard: Protoboard,
  esp32: Esp32,
  nivel: ConversorNivel,
  led: LedRgb,
  botao: Botao,
  tensao: ModuloTensao,
  lcd: DisplayLcd,
  corrente: SensorCorrente,
  vazao: SensorVazao,
}

// ---------- Fiação (só na vista montada) ----------
// Coordenadas de mundo calculadas a partir das posições montadas de COMPONENTES_3D.
const Y_PLACA = 0.43
const FIOS = [
  // Módulo de tensão até a protoboard (VCC, sinal e GND)
  { cor: '#f59e0b', pontos: arco([-10.15, 0.45, -4.32], [-7.5, Y_PLACA, -2.03], 1.6) },
  { cor: '#facc15', pontos: arco([-10.1, 0.45, -4.07], [-7.25, Y_PLACA, -2.03], 2.0) },
  { cor: '#7c4a2d', pontos: arco([-10.05, 0.45, -3.82], [-7.0, Y_PLACA, -2.03], 1.3) },
  // Plugue do SCT-013 até a protoboard
  { cor: '#16a34a', pontos: arco([-8.85, -0.05, 1.75], [-7.5, Y_PLACA, 2.03], 0.9) },
  { cor: '#2563eb', pontos: arco([-8.8, -0.05, 1.95], [-7.25, Y_PLACA, 1.78], 1.2) },
  // Conector do sensor de vazão até a protoboard (vermelho, preto e amarelo)
  { cor: '#dc2626', pontos: arco([9.25, -0.02, -2.55], [7.6, Y_PLACA, -2.29], 1.0) },
  { cor: '#111111', pontos: arco([9.2, -0.02, -2.65], [7.35, Y_PLACA, -2.29], 1.3) },
  { cor: '#facc15', pontos: arco([9.3, -0.02, -2.45], [7.1, Y_PLACA, -2.29], 1.6) },
  // LCD (I²C: GND, VCC, SDA e SCL) até a protoboard
  { cor: '#e5e7eb', pontos: arco([8.15, 0.03, 2.55], [6.6, Y_PLACA, 2.29], 1.1) },
  { cor: '#dc2626', pontos: arco([8.07, 0.03, 2.8], [6.35, Y_PLACA, 2.29], 1.4) },
  { cor: '#facc15', pontos: arco([8.0, 0.03, 3.05], [6.1, Y_PLACA, 2.03], 1.7) },
  { cor: '#16a34a', pontos: arco([7.92, 0.03, 3.3], [5.85, Y_PLACA, 2.03], 2.0) },
  // Jumpers sobre a protoboard
  { cor: '#dc2626', pontos: arco([-6.1, Y_PLACA, 2.45], [-5.85, Y_PLACA, 1.03], 0.6) },
  { cor: '#2563eb', pontos: arco([-3.9, Y_PLACA, -2.45], [-2.6, Y_PLACA, -0.52], 0.9) },
  { cor: '#16a34a', pontos: arco([-0.5, Y_PLACA, 0.77], [3.2, Y_PLACA, 1.78], 1.4) },
  { cor: '#facc15', pontos: arco([-2.4, Y_PLACA, 1.03], [2.95, Y_PLACA, -1.78], 1.8) },
  { cor: '#e5e7eb', pontos: arco([1.1, Y_PLACA, 2.45], [3.7, Y_PLACA, 1.52], 1.0) },
  { cor: '#f97316', pontos: arco([-4.4, Y_PLACA, -0.52], [4.2, Y_PLACA, -1.52], 2.2) },
]
// Cabo USB que alimenta o ESP32 (sai do micro-USB para a frente da bancada).
const CABO_USB = [[8.55, 1.58, 0], [9.2, 1.2, 0.25], [9.0, -0.3, 1.4], [7.0, -0.36, 3.6], [5.2, -0.36, 6.2], [4.2, -0.36, 9.5]]

function Fiacao() {
  return (
    <group>
      {FIOS.map((f, i) => <Tubo key={i} pontos={f.pontos} cor={f.cor} />)}
      <Tubo pontos={CABO_USB} raio={0.16} cor="#141414" />
      <Caixa tamanho={[0.9, 0.42, 0.72]} cor="#1a1a1a" position={[8.75, 1.58, 0]} />
    </group>
  )
}

// ---------- Cena ----------

// Cada peça desliza até a posição de montagem ou até a vista explodida e se registra para o enquadramento.
function Peca({ comp, explodida, selecionada, oculta, emFoco, aoSelecionar, aoFocar, registrar }) {
  const ref = useRef()
  const alvo = useMemo(() => new THREE.Vector3(...(explodida ? comp.explodida : comp.posicao)), [comp, explodida])
  useEffect(() => {
    registrar(comp.id, ref.current)
    return () => registrar(comp.id, null)
  }, [comp.id, registrar])
  useFrame((_, delta) => {
    if (!ref.current) return
    if (movimentoReduzido()) ref.current.position.copy(alvo)
    else ref.current.position.lerp(alvo, 1 - Math.exp(-delta * 6))
  })
  const Modelo = MODELOS[comp.id]
  return (
    <group
      ref={ref}
      visible={!oculta}
      position={comp.posicao}
      rotation={comp.rotacao ?? [0, 0, 0]}
      onClick={(e) => { e.stopPropagation(); aoSelecionar(comp.id) }}
      onPointerOver={(e) => { e.stopPropagation(); aoFocar(comp.id); document.body.style.cursor = 'pointer' }}
      onPointerOut={() => { aoFocar(null); document.body.style.cursor = '' }}
    >
      {/* Em foco a peça fica sozinha em cena, com a cor real: o brilho vermelho só sinaliza o hover. */}
      <Destaque.Provider value={emFoco && !selecionada ? 0.14 : 0}>
        <Modelo />
      </Destaque.Provider>
      {/* Rótulo só no hover: a peça selecionada já fica descrita no painel, sem cobrir as vizinhas. */}
      {emFoco && !selecionada && (
        <Html position={[0, 3.6, 0]} center zIndexRange={[20, 0]} className="v3d-rotulo-wrap">
          <span className="v3d-rotulo">{comp.nome}</span>
        </Html>
      )}
    </group>
  )
}

// Caixa que a peça (ou o conjunto) vai ocupar no destino, mesmo que ainda esteja deslizando até lá.
function caixaNoDestino(pecas, ids, explodida) {
  const caixa = new THREE.Box3()
  for (const id of ids) {
    const grupo = pecas[id]
    const comp = COMPONENTES_3D.find((c) => c.id === id)
    if (!grupo || !comp) continue
    const parcial = new THREE.Box3().setFromObject(grupo)
    const destino = new THREE.Vector3(...(explodida ? comp.explodida : comp.posicao))
    caixa.union(parcial.translate(destino.sub(grupo.position)))
  }
  return caixa
}

// Câmera: gira devagar enquanto ninguém interage e, ao selecionar uma peça, voa até ela e a enquadra.
function Diretor({ controles, pecas, selecionada, explodida, girando, aoInteragir }) {
  const tamanho = useThree((estado) => estado.size)
  useFrame((_, delta) => {
    if (girando && controles.current && !movimentoReduzido()) controles.current.rotate(delta * 0.12, 0, false)
  })
  useEffect(() => {
    const c = controles.current
    if (!c) return undefined
    c.addEventListener('controlstart', aoInteragir)
    return () => c.removeEventListener('controlstart', aoInteragir)
  }, [controles, aoInteragir])
  useEffect(() => {
    const quadro = requestAnimationFrame(() => {
      const c = controles.current
      if (!c) return
      const ids = selecionada ? [selecionada] : COMPONENTES_3D.map((p) => p.id)
      const caixa = caixaNoDestino(pecas.current, ids, explodida)
      if (caixa.isEmpty()) return
      // Mantém o ângulo de cima (fitToBox giraria a câmera para a face da caixa, deixando a vista rente à mesa).
      const animar = !movimentoReduzido()
      const camera = c.camera
      const tanMeio = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
      const centro = caixa.getCenter(new THREE.Vector3())
      const medida = caixa.getSize(new THREE.Vector3())
      let distancia
      if (selecionada) {
        const raio = caixa.getBoundingSphere(new THREE.Sphere()).radius
        distancia = (raio * 0.85) / Math.min(tanMeio, tanMeio * camera.aspect)
      } else {
        // Girando, a diagonal da bancada chega a ficar de frente: ela precisa caber na largura do quadro.
        const meiaLargura = (Math.hypot(medida.x, medida.z) / 2) * 1.02
        distancia = Math.max(meiaLargura / (tanMeio * camera.aspect), (medida.y + medida.z * 0.6) / tanMeio)
      }
      c.setTarget(centro.x, centro.y, centro.z, animar)
      c.rotatePolarTo(selecionada ? PI / 3.2 : 1.05, animar)
      c.dollyTo(distancia, animar)
    })
    return () => cancelAnimationFrame(quadro)
  }, [controles, pecas, selecionada, explodida, tamanho.width, tamanho.height])
  return null
}

// Reflexos nos metais e no plástico sem baixar mapa de ambiente: painéis de luz montados na própria cena.
function Iluminacao() {
  return (
    <>
      <ambientLight intensity={0.35} />
      <directionalLight position={[10, 18, 10]} intensity={1.1} />
      <directionalLight position={[-12, 8, -8]} intensity={0.35} />
      <Environment resolution={256} frames={1}>
        <Lightformer form="rect" intensity={2.2} position={[0, 12, 0]} rotation-x={PI / 2} scale={[24, 24, 1]} />
        <Lightformer form="rect" intensity={1} position={[-14, 5, 8]} rotation-y={PI / 2} scale={[24, 5, 1]} />
        <Lightformer form="rect" intensity={0.8} position={[14, 4, -8]} rotation-y={-PI / 2} scale={[24, 5, 1]} />
        <Lightformer form="ring" intensity={1.2} position={[0, 6, 16]} scale={6} />
      </Environment>
    </>
  )
}

// Sem WebGL (máquina antiga ou bloqueado), a lista de peças continua funcionando.
class LimiteErro3D extends Component {
  constructor(props) {
    super(props)
    this.state = { falhou: false }
  }

  static getDerivedStateFromError() {
    return { falhou: true }
  }

  render() {
    if (this.state.falhou) {
      return (
        <div className="v3d-sem-webgl" role="status">
          Não foi possível exibir o modelo 3D neste navegador. Use a lista de peças ao lado.
        </div>
      )
    }
    return this.props.children
  }
}

export default function Visualizador3D({ detalhes, aoAbrirSecao }) {
  // Começa sem seleção: o destaque alteraria as cores reais da peça na primeira impressão.
  const [selecionada, setSelecionada] = useState(null)
  const [emFoco, setEmFoco] = useState(null)
  const [explodida, setExplodida] = useState(false)
  const [interagiu, setInteragiu] = useState(false)
  const controles = useRef()
  const pecas = useRef({})
  const registrar = useCallback((id, grupo) => { pecas.current[id] = grupo }, [])
  const aoInteragir = useCallback(() => setInteragiu(true), [])
  const peca = COMPONENTES_3D.find((c) => c.id === selecionada)
  const info = detalhes[selecionada]

  return (
    <div className="v3d">
      <div className="v3d-palco">
        <LimiteErro3D>
          <div className="v3d-tela" role="img" aria-label="Modelo 3D do dispositivo de monitoramento. Use a lista de peças para navegar pelo teclado.">
            <Canvas camera={{ position: [0, 16, 30], fov: 40 }} dpr={[1, 2]} onPointerMissed={() => setEmFoco(null)}>
              <Iluminacao />
              {COMPONENTES_3D.map((c) => (
                <Peca key={c.id} comp={c} explodida={explodida} selecionada={selecionada === c.id}
                  oculta={Boolean(selecionada) && selecionada !== c.id}
                  emFoco={emFoco === c.id} aoSelecionar={setSelecionada} aoFocar={setEmFoco} registrar={registrar} />
              ))}
              {!explodida && !selecionada && <Fiacao />}
              <ContactShadows position={[0, -0.43, 0]} opacity={0.45} scale={48} blur={2.2} far={10} resolution={1024} />
              <CameraControls ref={controles} makeDefault minDistance={2.5} maxDistance={70}
                maxPolarAngle={PI / 2.05} smoothTime={0.55} />
              <Diretor controles={controles} pecas={pecas} selecionada={selecionada} explodida={explodida}
                girando={!interagiu && !selecionada} aoInteragir={aoInteragir} />
            </Canvas>
          </div>
        </LimiteErro3D>
        <p className="v3d-dica discreto">Arraste para girar, role ou faça pinça para aproximar. Clique numa peça para focar nela.</p>
      </div>

      <div className="v3d-painel">
        <div className="v3d-barra">
          <button type="button" className="botao secundario v3d-explodir" aria-pressed={explodida} onClick={() => setExplodida((v) => !v)}>
            {explodida ? 'Montar o dispositivo' : 'Separar as peças'}
          </button>
          {selecionada && (
            <button type="button" className="botao secundario" onClick={() => setSelecionada(null)}>Ver o conjunto</button>
          )}
        </div>
        <ul className="v3d-lista" aria-label="Peças do dispositivo">
          {COMPONENTES_3D.map((c) => (
            <li key={c.id}>
              <button type="button" aria-pressed={selecionada === c.id} onClick={() => setSelecionada(c.id)}
                onMouseEnter={() => setEmFoco(c.id)} onMouseLeave={() => setEmFoco(null)}
                onFocus={() => setEmFoco(c.id)} onBlur={() => setEmFoco(null)}>
                {c.nome}
              </button>
            </li>
          ))}
        </ul>
        {!peca && (
          <p className="v3d-detalhe v3d-dica-selecao">
            Selecione uma peça no modelo ou na lista: a câmera aproxima dela e o painel mostra para que serve e como descartá-la.
          </p>
        )}
        {peca && info && (
          <article key={peca.id} className="v3d-detalhe" aria-live="polite">
            <h4>{peca.nome}</h4>
            {info.funcao && <p><strong>Para que serve:</strong> {info.funcao}</p>}
            <p><strong>Como descartar ({info.grupo}):</strong> {info.descarte ?? 'Consulte a seção de descarte do manual.'}</p>
            {info.material && <p className="discreto">Material: {info.material}</p>}
            <div className="v3d-acoes">
              <button type="button" className="botao secundario" onClick={() => aoAbrirSecao('componentes')}>Ver componentes no manual</button>
              <button type="button" className="botao secundario" onClick={() => aoAbrirSecao('descarte')}>Ver descarte no manual</button>
            </div>
          </article>
        )}
      </div>
    </div>
  )
}
