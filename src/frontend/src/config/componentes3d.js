// Peças do protótipo no visualizador 3D, em escala real (1 unidade = 1 cm) e no arranjo das fotos da bancada.
// O texto de cada peça não fica aqui: vem do manual, pelas linhas das Tabelas 1.1 e 6.2 (buscaTabela, trecho do
// nome do componente). grupoDescarte é só o rótulo exibido no painel.
// A protoboard tem o topo em y = 0,425 e a mesa fica em y = -0,425; "explodida" afasta a peça para a vista explodida.
export const COMPONENTES_3D = [
  { id: 'protoboard', nome: 'Protoboard de 830 pontos', buscaTabela: 'Protoboard', grupoDescarte: 'Base de montagem',
    posicao: [0, 0, 0], explodida: [0, -1.2, 0] },
  { id: 'esp32', nome: 'ESP32-WROOM-32U', buscaTabela: 'ESP32', grupoDescarte: 'Placas e módulos eletrônicos',
    posicao: [5.6, 1.28, 0], rotacao: [0, Math.PI, 0], explodida: [5.6, 5.4, 0] },
  { id: 'nivel', nome: 'Conversor de nível lógico', buscaTabela: 'Conversor de nível', grupoDescarte: 'Placas e módulos eletrônicos',
    posicao: [-0.8, 1.28, -1.3], explodida: [-0.8, 4.4, -2.8] },
  { id: 'led', nome: 'LED RGB de severidade', buscaTabela: 'LED RGB', grupoDescarte: 'Componentes discretos',
    posicao: [-3.4, 0.425, 1.4], explodida: [-3.4, 3.8, 3] },
  { id: 'botao', nome: 'Botão tátil', buscaTabela: 'Botão tátil', grupoDescarte: 'Componentes discretos',
    posicao: [-5.6, 0.425, 1.4], explodida: [-5.6, 3.2, 3.2] },
  { id: 'tensao', nome: 'Módulo de tensão ZMPT101B', buscaTabela: 'ZMPT101B', grupoDescarte: 'Placas e módulos eletrônicos',
    posicao: [-12.2, -0.425, -3.4], rotacao: [0, 0.25 + Math.PI, 0], explodida: [-14.2, 2.4, -5.2] },
  { id: 'lcd', nome: 'Display LCD 16×2', buscaTabela: 'LCD 16', grupoDescarte: 'Display',
    posicao: [12.8, -0.425, 4.2], rotacao: [0, -0.3, 0], explodida: [14.8, 3, 6.2] },
  { id: 'corrente', nome: 'Sensor de corrente SCT-013', buscaTabela: 'SCT-013', grupoDescarte: 'Sensores',
    posicao: [-12.6, -0.425, 4.2], rotacao: [0, 0.35, 0], explodida: [-14.6, 2.6, 6.4] },
  { id: 'vazao', nome: 'Sensor de vazão YF-S201', buscaTabela: 'YF-S201', grupoDescarte: 'Sensores',
    posicao: [12.6, -0.425, -3.8], rotacao: [0, -0.2, 0], explodida: [14.8, 2.6, -5.8] },
]
