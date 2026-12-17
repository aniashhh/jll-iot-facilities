// Passos do tutorial de cada aba. alvo = valor do atributo data-tour do elemento destacado.
// Passo cujo alvo não está na tela (ex.: botão de ciência só existe com alerta ativo) é pulado.
export const TUTORIAIS = {
  chamados: [
    { alvo: 'chamados-lista', titulo: 'Seus chamados', texto: 'Alertas abertos e encerrados de todos os seus prédios, do mais recente para o mais antigo.' },
    { alvo: 'chamados-ciencia', titulo: 'Registrar ciência', texto: 'Avise que você viu o chamado. O LED do dispositivo pisca em branco para confirmar no local.' },
  ],
  inicio: [
    { alvo: 'inicio-kpis', titulo: 'Resumo do prédio', texto: 'Status do dispositivo, sensores com leitura válida, alertas ativos e hora da última leitura. Clique em "Alertas ativos" para ver a lista.' },
    { alvo: 'inicio-planta', titulo: 'Planta interativa', texto: 'Cada ponto é um sensor. Clique em um para ver o valor atual e abrir o histórico dele.' },
    { alvo: 'inicio-acoes', titulo: 'Atalhos', texto: 'Vá direto para as leituras em tempo real ou para os alertas.' },
  ],
  sustentabilidade: [
    { alvo: 'sust-periodo', titulo: 'Escolha o período', texto: 'Últimos 7, 30 ou 90 dias, ou um intervalo de datas de até um ano.' },
    { alvo: 'sust-indicadores', titulo: 'Indicadores principais', texto: 'Consumo de energia e de água e emissões de CO2e no período. Traço (—) significa sem dado, nunca zero.' },
    { alvo: 'sust-mais-indicadores', titulo: 'Mais indicadores', texto: 'EUI e WUI (por m²), consumo por ocupante, intensidade de carbono e origem das leituras ficam aqui.' },
    { alvo: 'sust-graficos', titulo: 'Consumo por dia', texto: 'Barras claras são leituras manuais; dia sem barra não teve leitura.' },
    { alvo: 'sust-comparacao', titulo: 'Compare os prédios', texto: 'Veja os seus prédios lado a lado, por área e por pessoa. O maior valor fica em destaque.' },
    { alvo: 'sust-exportar', titulo: 'Exportar CSV', texto: 'Baixe o relatório diário para abrir no Excel, já com as colunas por pessoa e de CO2e.' },
  ],
  'tempo-real': [
    { alvo: 'status-no', titulo: 'Status do dispositivo', texto: 'Mostra se o dispositivo está online e quando chegou a última leitura.' },
    { alvo: 'tempo-real-grupos', titulo: 'Leituras ao vivo', texto: 'Os sensores aparecem por grupo. Cada cartão traz o valor atual e se a leitura é válida.' },
  ],
  historico: [
    { alvo: 'historico-grandeza', titulo: 'O que ver', texto: 'Escolha a grandeza medida (temperatura, corrente etc.).' },
    { alvo: 'historico-janela', titulo: 'Janela de tempo', texto: 'Troque rapidamente entre as últimas horas e dias.' },
    { alvo: 'historico-intervalo', titulo: 'Intervalo de datas', texto: 'Ou informe um início e um fim exatos e clique em Aplicar.' },
    { alvo: 'historico-grafico', titulo: 'Gráfico', texto: 'Passe o mouse para ver cada leitura. Buracos na linha são períodos sem dado, não zero.' },
  ],
  alertas: [
    { alvo: 'alertas-filtros', titulo: 'Filtrar por situação', texto: 'Clique em um contador para ver só os alertas daquela situação.' },
    { alvo: 'alertas-lista', titulo: 'Lista de alertas', texto: 'Cada cartão mostra gravidade, mensagem e início. Abra "Ver detalhes e orientação" para saber o que fazer.' },
    { alvo: 'alertas-ciencia', titulo: 'Registrar ciência', texto: 'O técnico confirma que viu o alerta; o gestor acompanha quem deu ciência e quando.' },
  ],
  comandos: [
    { alvo: 'status-no', titulo: 'Dispositivo online?', texto: 'O comando só pode ser enviado com o dispositivo online.' },
    { alvo: 'comandos-presets', titulo: 'Escolha rápida', texto: 'Valores comuns com um clique.' },
    { alvo: 'comandos-intervalo', titulo: 'Intervalo de publicação', texto: 'Ou digite de quantos em quantos segundos o dispositivo envia leituras. Depois, clique em Aplicar intervalo, no fim do formulário.' },
    { alvo: 'comandos-historico', titulo: 'Últimos comandos', texto: 'Quem enviou, quando e se o dispositivo confirmou.' },
  ],
  predio: [
    { alvo: 'predio-papel', titulo: 'Visualizar como', texto: 'Veja a tela como gestor (edita) ou como técnico (só consulta).' },
    { alvo: 'predio-dados', titulo: 'Dados da propriedade', texto: 'Nome, cliente, endereço e número de ocupantes do prédio.' },
    { alvo: 'predio-andares', titulo: 'Andares e ambientes', texto: 'Organize andares e ambientes; use os ícones para renomear, mover ou excluir.' },
    { alvo: 'predio-novo-andar', titulo: 'Novo andar', texto: 'Adicione andares ou subsolos ao prédio.' },
    { alvo: 'predio-sensores', titulo: 'Sensores', texto: 'Veja onde cada sensor está e mova-o de ambiente quando precisar.' },
  ],
  chat: [
    { alvo: 'chat-canais', titulo: 'Canais', texto: 'Escolha o canal geral ou o canal de um prédio.' },
    { alvo: 'chat-conversa', titulo: 'Conversa', texto: 'Leia as mensagens e escreva a sua no campo abaixo delas.' },
  ],
  manual: [
    { alvo: 'manual-busca', titulo: 'Buscar no manual', texto: 'Digite uma palavra para filtrar as seções.' },
    { alvo: 'manual-destaques', titulo: 'Atalhos', texto: 'Acesse direto os tópicos mais procurados.' },
    { alvo: 'manual-sumario', titulo: 'Sumário', texto: 'Navegue pelas seções do manual.' },
  ],
}
