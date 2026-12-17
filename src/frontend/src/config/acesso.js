// Prédios atendidos. deviceId é o nó que envia a telemetria; só o prédio da bancada tem nó físico.
// simulado: o nó não existe no backend, então o prédio usa os dados simulados mesmo com a API ligada.
// area_m2 é a área de referência para EUI e WUI (prop-01 vem do seed do backend).
export const PREDIOS = [
  { id: 'prop-01', nome: 'Prédio Paulista', deviceId: 'ESP32-T26-G05', area_m2: 2500, ocupantes: 120 },
  { id: 'prop-02', nome: 'Prédio Berrini', deviceId: 'ESP32-T26-G06', area_m2: 4200, ocupantes: 260, simulado: true },
  { id: 'prop-03', nome: 'Prédio Jardins', deviceId: 'ESP32-T26-G07', area_m2: 3100, ocupantes: 180, simulado: true },
]

// Perfis com os nomes devolvidos pelo backend no login (tecnico, gestor, analista_sustentabilidade).
// escolhePredio: gestor e analista escolhem o prédio após o login; o técnico abre direto nos chamados.
export const PERFIS_ACESSO = {
  tecnico: {
    cargo: 'Técnico de manutenção', escolhePredio: false,
    predios: ['prop-01', 'prop-02'], inicio: 'chamados', secoes: ['chamados', 'tempo-real', 'historico', 'chat', 'manual'],
  },
  gestor: {
    cargo: 'Gestão de Facilities', escolhePredio: true,
    predios: ['prop-01', 'prop-02', 'prop-03'], inicio: 'inicio',
    secoes: ['inicio', 'tempo-real', 'historico', 'sustentabilidade', 'alertas', 'comandos', 'predio', 'chat', 'manual'],
  },
  analista_sustentabilidade: {
    cargo: 'Análise de Sustentabilidade', escolhePredio: true,
    predios: ['prop-01', 'prop-03'], inicio: 'sustentabilidade',
    secoes: ['sustentabilidade', 'tempo-real', 'historico', 'chat', 'manual'],
  },
}

export const SECOES = [
  { id: 'chamados', rotulo: 'Chamados' },
  { id: 'inicio', rotulo: 'Início' },
  { id: 'sustentabilidade', rotulo: 'Sustentabilidade' },
  { id: 'tempo-real', rotulo: 'Tempo real' },
  { id: 'historico', rotulo: 'Histórico' },
  { id: 'alertas', rotulo: 'Alertas' },
  { id: 'comandos', rotulo: 'Comandos' },
  { id: 'predio', rotulo: 'Prédio' },
  { id: 'chat', rotulo: 'Chat' },
  { id: 'manual', rotulo: 'Manual' },
]

// Monta o usuário da sessão a partir da resposta do login ({ user_id, perfil }).
export function usuarioDaSessao({ user_id: login, perfil }) {
  const config = PERFIS_ACESSO[perfil]
  return config ? { login, perfil, ...config } : null
}

export const predioPorId = (id) => PREDIOS.find((p) => p.id === id) ?? null
export const prediosDo = (usuario) => usuario.predios.map(predioPorId).filter(Boolean)

// Ciência de alerta: só técnico e administrador (RN18); o gestor acompanha quem deu ciência.
export const podeRegistrarCiencia = (usuario) => ['tecnico', 'administrador'].includes(usuario?.perfil)
