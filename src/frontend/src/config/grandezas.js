// Grupos exibidos no Tempo real, em linguagem de quem coordena facilities.
export const GRUPOS = [
  { id: 'agua', titulo: 'Água', descricao: 'Fluxo e consumo de água do prédio' },
  { id: 'energia', titulo: 'Energia', descricao: 'Carga e consumo do quadro elétrico' },
  { id: 'equipamentos', titulo: 'Equipamentos', descricao: 'Condição de bombas e salas técnicas' },
  { id: 'conectividade', titulo: 'Conectividade', descricao: 'Comunicação do sensor com a plataforma' },
]

// Grandezas exibidas no painel, na ordem dos cartões.
// As chaves seguem o tópico jll/<propriedade>/<device_id>/<grandeza> publicado pelo firmware.
// Faixas de severidade: limites padrão das RN08 (água), RN09 (energia) e RN24 (Wi-Fi), seção 3.3.2.
export const GRANDEZAS = [
  { chave: 'vazao', rotulo: 'Vazão de água', unidade: 'L/min', casas: 2, grupo: 'agua',
    descricao: 'Quanta água está passando agora',
    severidade: (v) => (v > 18 ? 'critico' : v >= 0.2 && v < 3 ? 'atencao' : 'normal') },
  // recipiente: escala visual do consumo acumulado (quantos recipientes já foram gastos).
  { chave: 'volume_acumulado', rotulo: 'Volume acumulado', unidade: 'L', casas: 3, grupo: 'agua',
    descricao: 'Água consumida desde o início da medição',
    recipiente: { forma: 'galao', capacidade: 20, singular: 'galão cheio', plural: 'galões cheios',
      detalhe: '20 L cada', proximo: 'do próximo' } },
  { chave: 'corrente', rotulo: 'Corrente', unidade: 'A', casas: 3, grupo: 'energia',
    descricao: 'Carga elétrica no circuito monitorado',
    severidade: (v) => (v > 20 ? 'critico' : v > 16 ? 'atencao' : 'normal') },
  { chave: 'tensao', rotulo: 'Tensão', unidade: 'V', casas: 1, grupo: 'energia',
    descricao: 'Tensão da rede elétrica' },
  { chave: 'potencia_aparente', rotulo: 'Potência aparente', unidade: 'VA', casas: 1, grupo: 'energia',
    descricao: 'Potência demandada neste momento' },
  { chave: 'consumo_acumulado', rotulo: 'Consumo acumulado', unidade: 'kWh', casas: 4, grupo: 'energia',
    descricao: 'Energia consumida desde o início da medição',
    // Uma carga completa de celular é cerca de 15 Wh (0,015 kWh).
    recipiente: { forma: 'bateria', capacidade: 0.015, singular: 'celular carregado', plural: 'celulares carregados',
      detalhe: '15 Wh cada', proximo: 'do próximo' } },
  { chave: 'temperatura', rotulo: 'Temperatura', unidade: '°C', casas: 1, grupo: 'equipamentos',
    descricao: 'Temperatura da sala técnica' },
  { chave: 'umidade', rotulo: 'Umidade relativa', unidade: '%', casas: 0, grupo: 'equipamentos',
    descricao: 'Umidade da sala técnica, medida junto com a temperatura' },
  // HW-072: o sensor só indica tremor, então o valor é a taxa de disparos (0 parado, 1 a 4 leve, 5 ou mais alta).
  { chave: 'vibracao', rotulo: 'Vibração', unidade: 'pulsos/s', casas: 1, grupo: 'equipamentos',
    descricao: 'Disparos do sensor de vibração da bomba d’água, sinal de desgaste',
    severidade: (v) => (v >= 5 ? 'atencao' : 'normal') },
  { chave: 'rssi', rotulo: 'Sinal Wi-Fi (RSSI)', unidade: 'dBm', casas: 0, grupo: 'conectividade',
    descricao: 'Força do sinal Wi-Fi do sensor',
    severidade: (v) => (v < -85 ? 'critico' : v < -67 ? 'atencao' : 'normal') },
]

// Intervalo padrão de publicação do firmware (s) e quantos intervalos sem leitura indicam "sem comunicação" (RN11).
export const INTERVALO_PADRAO_S = 5
export const INTERVALOS_ATE_SEM_COMUNICACAO = 3
