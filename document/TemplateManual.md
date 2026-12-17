# MANUAL DE INSTRUÇÕES - Plataforma IoT para Gestão Predial
<br><br>
**Parceiro de Negócio:** JLL (Jones Lang LaSalle)<br>
**Grupo:** Grupo 5 <br>
**Integrantes:** André Fischer de Carvalho, Arthur Souza Ventura, Enzo Santos Bezerra, Guilherme Beltrame Munhoz, Lucas Vinicius Cerdeira da Cunha, Matheus Sedlacek Moana Martiniuk e Pedro Lucas Lopes Cavalcante Melo<br>
**Instituição:** Inteli - Instituto de Tecnologia e Liderança
<br><br>
---

### Quem é o parceiro

A JLL (Jones Lang LaSalle) é uma empresa global de serviços profissionais especializada no setor imobiliário e na gestão de investimentos. No contexto deste projeto, a empresa busca aprimorar o monitoramento de ativos, da manutenção e do consumo de água e energia nos edifícios que administra, reduzindo a dependência de controles manuais e descentralizados.

## Controle do Documento & Histórico de Revisões

| Data | Versão | Autor | Resumo da Atividade / Alterações |
| :---: | :---: | :--- | :--- |
| 10/11/2026 | 0.1 | Arthur Ventura | Registro inicial e atualização das informações do parceiro, do grupo e da identificação do manual. |
| 12/11/2026 | 0.2 | Arthur Ventura | Revisão da seção 1: descrição dos componentes atuais e previstos, uso do Wi-Fi para conexão e RSSI, operação local sem telemetria e integração MQTT prevista. |
| 16/11/2026 | 0.3 | Grupo 5 | Completa a seção 1.1 com passivos, acessórios, quantidades documentadas da montagem e componentes adicionados na Sprint 3 (#95). |
| 17/11/2026 | 0.4 | Arthur Ventura | Reescreve a seção 1.2 com as interfaces de comunicação local, os requisitos da rede Wi-Fi e a classificação do RSSI, o procedimento de verificação do sinal antes da instalação e a integração MQTT/JSON prevista (RF004, RF006, RNF22 e RNF23). |
| 17/11/2026 | 0.5 | Arthur Ventura | Preenche a seção 6 com o plano de descarte consciente: cuidados antes da desmontagem, apagamento dos dados do microSD, componentes reaproveitáveis, descarte por grupo de componentes, pontos de coleta e referências legais (PNRS e Decreto nº 10.240/2020). |
| 17/11/2026 | 0.6 | Arthur Ventura | Insere na seção 1.1 as Figuras 1.1 a 1.5 com fotos dos componentes do protótipo físico, com legenda, fonte e referência no texto, e adiciona as imagens em `assets/manual/`. |
| 18/11/2026 | 0.7 | Arthur Ventura | Corrige os apontamentos da revisão: atualiza as seções 1.1 e 1.2 com a telemetria MQTT já implementada no firmware (tópicos, TLS, NTP, campos do JSON, `secrets.h` e reconexão), inclui os LEDs na Tabela 1.2.1, numera a Tabela 1.1, referencia as tabelas no texto, adiciona os integrantes no cabeçalho e remove a imagem de exemplo quebrada da seção 2. |
| 18/11/2026 | 0.8 | Arthur Ventura | Ajustes finais da revisão: inclui o tópico MQTT de comandos (`/cmd`) na seção 1.2.4, explica as siglas técnicas e o *debounce* para o leitor não desenvolvedor, referencia as Tabelas 6.1 e 6.2 no texto, centraliza as Figuras 1.1 a 1.5 e adiciona a data de acesso às referências da seção 6. |
| 19/11/2026 | 0.9 | Guilherme Munhoz | Revisão geral de coerência com o firmware e a documentação: inclui o broker EMQX Cloud, o painel web de bancada, os comandos `intervalo_publicacao` e `ciencia_alerta`, o QoS de cada mensagem e os estados do LED de conectividade; descreve as cores do LED RGB conforme o firmware; padroniza legendas, fontes e referências segundo a ABNT; e substitui o texto-modelo das seções previstas para a Sprint 4 por orientações provisórias. |
| 25/11/2026 | 1.0 | André Fischer | Atualiza a seção 1.1 para o protótipo físico da Sprint 4: inclui como montados o sensor de temperatura e umidade BME280 (módulo GY-BME/BMP280, no barramento I²C) e o sensor digital de vibração HW-072 (GPIO 27), adiciona a coluna de especificações essenciais à Tabela 1.1, ajusta a quantidade de jumpers macho-fêmea e insere a Figura 1.6 com legenda, fonte e citação no texto (#170). |
| 25/11/2026 | 1.1 | André Fischer | Atualiza a seção 1.2 para a Sprint 4: inclui o barramento I²C compartilhado pelo LCD e pelo BME280 e o sensor digital de vibração HW-072 no GPIO 27 (endereços, níveis de tensão e cuidados de cabeamento), as grandezas de temperatura, umidade e vibração (exibidas no LCD e gravadas no microSD, com publicação por MQTT prevista), a conferência do RSSI também no painel web e a nova subseção 1.2.5 sobre a comunicação entre broker, *backend*, banco de dados e *frontend*, com a tabela de portas que a rede precisa liberar (#171). |
| 30/11/2026 | 1.2 | André Fischer | Redige a seção 2 (Guia de Montagem): cuidados elétricos, preparação e barramentos da protoboard, etapas de montagem do ESP32, dos sensores de água, energia, temperatura e vibração, do LCD I²C, dos LEDs, do botão com *debounce* RC e do MicroSD, com as Tabelas 2.1 a 2.3 e as Figuras 2.1 a 2.9, e a conferência antes da primeira energização. |
| 01/12/2026 | 1.3 | André Fischer | Adiciona a seção 1.3 (Esquema de Pinagem), com a Figura 1.7, a Tabela 1.3 e as restrições de uso dos pinos do ESP32; revisa a coerência das seções 1 e 6: situação do *backend* e da conexão ao broker, remissões duplicadas à Tabela 1.2.3, bibliotecas do firmware, nome do módulo de temperatura na Figura 1.6 e inclusão dos módulos de temperatura e de vibração nas Tabelas 6.1 e 6.2 (#173). |
| 01/12/2026 | 1.4 | Arthur Ventura | Redige a seção 3 (Guia de Instalação): pré-requisitos do local (ponto de energia de 5 V, cobertura Wi-Fi conforme a Seção 1.2.3, proteção contra umidade, temperatura, proximidade do ativo e equipe habilitada), escolha do ponto e fixação do nó, acoplamento de cada sensor ao ativo (SCT-013-030 não invasivo, ZMPT101B, YF-S201 na tubulação, temperatura e vibração) e energização no local, com as Tabelas 3.1 e 3.2 (#174). |
| 01/12/2026 | 1.5 | Arthur Ventura | Completa a seção 3 com a subseção 3.4 (segurança elétrica e mecânica), com destaque para a rede de 127 V / 220 V no módulo de tensão e no quadro elétrico, cuidados com a garra de corrente, partes móveis e superfícies quentes, e a subseção 3.6 (checklist pós-instalação), com a Tabela 3.3 para validar no local a alimentação, os LEDs, as telas do LCD e os primeiros sinais; renumera a energização para 3.5, alinha o acoplamento do SCT-013-030 à Seção 6.1 (disjuntor desligado) e referencia o checklist na Seção 1.2.3 (#175). |
| 01/12/2026 | 1.6 | Arthur Ventura | Redige a primeira parte da seção 4 (Guia de Configuração): preparação da Arduino IDE, do pacote ESP32 e das bibliotecas (Tabela 4.1), preparação do broker EMQX Cloud com usuário próprio por nó, criação do `secrets.h` a partir do `secrets.example.h` com os parâmetros de Wi-Fi, broker, TLS e certificado da CA (Tabela 4.2), identificação do nó (`DEVICE_ID` e `MQTT_PROPERTY_ID`), gravação do firmware e verificação da conexão pelo LED de conectividade, pelo LCD e pelo Monitor Serial (Tabela 4.3) (#176). |
| 01/12/2026 | 1.7 | Arthur Ventura | Completa a seção 4 com a subseção 4.6 (configuração da aplicação web e vínculo do nó): pré-requisitos, variáveis de ambiente do *backend* e do *frontend* (Tabela 4.4), criação do banco, inicialização do *backend* e do painel, usuários de teste (Tabela 4.5) e verificação do vínculo do `device_id` com envio de uma leitura no formato do nó, com a situação atual da integração com o broker e a limitação da unidade de vibração; atualiza na Tabela 1.2.3 a situação da integração do *frontend* com a API (#177). |
| 02/12/2026 | 1.8 | Pedro Melo | Redige a seção 5 (Guia de Operação) com a operação remota pelo painel web (subseção 5.2): caminho dos dados do nó até o painel, perfis de acesso e navegação (Tabela 5.1), acompanhamento em tempo real com as situações do nó e dos cartões (Tabelas 5.2 e 5.3), consulta ao histórico, tratamento de alertas com as regras padrão, a ciência do técnico e o acompanhamento do gestor (Tabela 5.4), alteração do intervalo de publicação com as situações do comando (Tabela 5.5), relatório de sustentabilidade com exportação em CSV, cuidados com leituras imprecisas e erros e rotina de uso sugerida, com as Figuras 5.1 a 5.7 em `assets/manual/` (#179). |
| 03/12/2026 | 1.9 | Pedro Melo | Redige a operação local do nó na subseção 5.1: uso do botão de troca de telas e cinco passos de conferência inicial na partida (Tabela 5.1), leitura das cinco telas fixas do visor LCD, confirmação local de ciência de alerta e avisos de falha física em sensores (Tabelas 5.2 e 5.3), interpretação das cores e luzes dos dois LEDs do nó (Tabela 5.4) e passo a passo de gravação, retirada segura e leitura do arquivo `dados_sensores.csv` do cartão MicroSD (Tabela 5.5), com as Figuras 5.1 a 5.4; renumera os itens da subseção 5.2 para Tabelas 5.6 a 5.10 e Figuras 5.5 a 5.11 (#178). |
| 03/12/2026 | 1.10 | Grupo 5 | Atualiza a seção 6 (descarte) para o protótipo da Sprint 4: inclui a Tabela 6.2 consolidada, com os materiais utilizados, a vida útil estimada (e o sinal que indica a hora de trocar), o método de descarte e o risco de todos os componentes da Tabela 1.1, da antena, dos cabos e dos materiais de instalação; cria a subseção 6.2, sobre os materiais tóxicos e de risco e o que acontece no descarte incorreto (Tabela 6.1); acrescenta à seção 6.1 o cuidado de não abrir a fonte; inclui a rotina de conferência dos componentes; renumera o reaproveitamento (seção 6.4 e Tabela 6.3) e os pontos de coleta (seção 6.5), com o MTR e o CDF para os edifícios da JLL; e completa as referências da seção no padrão ABNT (#187). |
| 04/12/2026 | 1.11 | Pedro Melo | Revisão final da Sprint 4: atualiza as seções 1.1, 1.2 e 4.6 para o *backend* que já recebe as leituras pelo broker, renumera a pinagem como Figura 1.8, troca a foto repetida da Figura 2.5 pela do sensor de vibração, corrige a referência do BME280, ajusta a conferência do HW-072 para toda semana e padroniza as legendas. Revisa a linguagem das seções 1, 2 e 6 (termo simples primeiro e nome técnico entre parênteses) e cria a subseção 1.4 com a Tabela 1.4 de termos, atendendo ao feedback da Sprint 3. |
| 04/12/2026 | 1.12 | Pedro Melo | Inclui na subseção 5.1.1 o toque longo no botão (segurar 3 s e soltar), que apaga e acende a luz do visor, e o caso do visor sem luz na Tabela 5.3. |
| 15/12/2026 | 2.0 | André Fischer | Versão final. Inclui na seção 5.2 as melhorias da Sprint 5 (consumo por pessoa, CO2e, tutorial por aba, avisos de alerta e perfil do prédio), torna obrigatório o preenchimento da `SEED_DEFAULT_PASSWORD` e acrescenta a opção de HTTPS na seção 4, registra a decisão de encapsulamento nas seções 2 e 3 e substitui o texto provisório da seção 7 por um guia de solução de problemas. A lista abaixo detalha cada alteração e o feedback que a motivou (#212). |
| 16/12/2026 | 2.1 | Enzo Bezerra | Remove o painel web de bancada (`src/dashboard`), substituído pela aplicação web, das seções 1.1, 1.2, 4.2 e 4.5, e descreve a tela de configuração do painel publicado sem `VITE_API_URL` (#229). |
| 17/12/2026 | 2.2 | Enzo Bezerra | Aponta as bibliotecas do firmware para a Tabela 4.1, já que o `libraries.txt` passou a ser só da simulação no Wokwi (`src/firmware/simulacao_wokwi/`), e passa a versão mínima do Node.js para 22.13, exigida pelo `node:sqlite` (#217). |
| 17/12/2026 | 2.3 | Grupo 5 | Consolida a Seção 7, de solução de problemas (#211), as correções de operação e de descarte apontadas nas avaliações dos Artefatos 13 e 15 (#230) e a revisão final (#240), incluindo nota sobre o medidor demonstrativo TUF-2000M (Seção 1.1) e correção do link da referência `[9]` (Hirose U.FL). |

### Alterações da versão 2.x e feedbacks atendidos

| Origem | Feedback ou ponto revisado | Alteração feita no manual | Onde |
| :--- | :--- | :--- | :--- |
| Avaliação da Sprint 4 | A senha padrão dos usuários está escrita no código. | O preenchimento da `SEED_DEFAULT_PASSWORD` no `.env` passa a ser obrigatório: sem ela, a criação do banco é interrompida com erro. | Seção 4.6.2 e Tabela 4.4 |
| Avaliação da Sprint 4 | A comunicação entre o painel e o *backend* não usa HTTPS. | Nova subseção com a publicação por HTTPS, por meio de um proxy reverso, e a porta 443 na lista de portas. | Seção 4.6.5 e Tabela 1.2.4 |
| Avaliação da Sprint 4 | A API aceita chamadas de qualquer origem (CORS aberto). | A API passa a aceitar só o endereço do painel, com a orientação de trocá-lo fora da avaliação local. | Tabela 4.4 e Seção 4.6.5 |
| Avaliação da Sprint 4 | A tela Sustentabilidade usa dados simulados. | O aviso de que os números são de demonstração foi mantido e passa a cobrir os indicadores novos. | Seção 5.2.6 |
| Avaliação da Sprint 4 | Depois de uma queda de energia, o nó fica parado na conferência inicial, e o arquivo do cartão recomeça do zero. | O firmware foi corrigido: as telas da partida avançam sozinhas, e o arquivo do cartão continua de onde parou. O guia de solução de problemas mostra o que fazer se algo parecido ocorrer. | Tabelas 7.1 e 7.3 |
| Revisão da arquitetura | Faltava justificar o protótipo sem caixa definitiva. | Nota com a decisão de usar a protoboard na prova de conceito e orientações para a placa (PCB) em caixa IP54 na implantação. | Seções 2 e 3.2 e Tabela 3.1 |
| Revisão da arquitetura | O broker Mosquitto local sem TLS não atende ao RNF15. | Ressalva explícita junto à descrição do plano B. | Seção 1.2.4 |
| Revisão da arquitetura | O aviso `offline` do broker era confundido com a detecção de falta de comunicação. | Requisitos corrigidos (RF014 para o `offline`; RF043 e RN11 para a falta de leituras) e explicação de qual das duas situações abre alerta. | Seções 1.2.4 e 5.2.5 e Tabela 5.7 |
| Revisão da arquitetura | O RNF12 é atendido só em parte no ESP32. | Aviso de que as credenciais ficam gravadas na memória da placa. | Seção 1.2.2 |
| Melhorias da Sprint 5 | Indicadores de consumo por pessoa e de CO2e. | Nova Tabela 5.11, com o significado de cada indicador, a fórmula e a fonte do fator de emissão, e a descrição do CSV. | Seção 5.2.6 |
| Melhorias da Sprint 5 | Usabilidade do painel. | Descrição do botão **Como usar** e das informações recolhidas em cada aba. | Seções 5.2.1 a 5.2.5 |
| Melhorias da Sprint 5 | Notificações de alerta. | Explicação de onde o aviso aparece, quem o recebe e o que ainda não é enviado. | Seção 5.2.4 |
| Melhorias da Sprint 5 | Persistência do perfil do prédio. | Indicação do que já é guardado pelo *backend* e do que ainda fica só no navegador. | Seção 5.2.1 e Tabela 1.2.3 |
| Revisão final | A seção 7 tinha apenas um texto provisório. | Guia de solução de problemas do nó, da rede, do cartão e do painel, com o passo a passo e quando acionar o suporte. | Seção 7 e Tabelas 7.1 a 7.4 |
| Revisão final | Conferência de numeração e links. | Figuras, tabelas, remissões, imagens e links internos conferidos; novas Tabelas 5.11 e 7.1 a 7.4, nova lista de referências na seção 5 e troca do link dos Ecopontos de São Paulo, que estava fora do ar (Seção 6.5). | Todo o manual |
| Avaliação da Sprint 4 (Art. 13) | Não estava claro se a umidade passa a ser enviada. | O texto informa que as 10 grandezas são publicadas e que, com o BMP280, `umidade` sai como `null` e `indisponivel`; a medição exige o BME280. | Seções 1.1, 1.2.4 e 5.2.7 |
| Avaliação da Sprint 4 (Art. 13) | O visor não diferenciava a tensão de referência da tensão medida. | Sem tensão medida, o LCD mostra `---V` e `---W`, sem a referência de 220 V. | Seção 2.4 (passo 7), Tabela 3.3 (item 6) e Tabela 5.2 |
| Avaliação da Sprint 4 (Art. 13) | Havia duas instruções incompatíveis para `4.WiFi: SEM REDE`. | Instrução única: não desligar o nó e aguardar a conexão em segundo plano. | Tabela 3.3 (item 3) e Seção 5.1.1 |
| Avaliação da Sprint 4 (Art. 15) | O descarte citava o SCT-013-000, tinha limites de vida útil pouco claros e misturava hardware e software. | Referência corrigida para o SCT-013-030, limites das estimativas declarados, instrução para apagar a flash do ESP32 e revogar as credenciais, confirmação prévia de aceitação pelo recebedor e separação entre componentes físicos e software. | Seção 6 e [levantamento de descarte](outros/levantamento_materiais_vida_util_descarte.md) |
| Revisão final (#240) | O link da referência `[9]` (Hirose U.FL) retornava 404, e o medidor ultrassônico azul do vídeo de demonstração precisava de nota de escopo. | URL atualizada para `https://www.hirose.com/en/product/series/U.FL` e nota adicionada esclarecendo que o `TUF-2000M` é demonstrativo, independente e não conectado ao ESP32. | Seção 1.1 e Seção 6 (ref. `[9]`) |

---

## 1. Componentes e Recursos

Esta seção apresenta os recursos necessários para construir e utilizar o nó de monitoramento da solução. A subseção 1.1 identifica os componentes físicos e as ferramentas de desenvolvimento, indicando a situação de cada um. A subseção 1.2 explica como os elementos se comunicam e quais requisitos a rede do local de instalação precisa atender. A subseção 1.3 mostra a que pino do ESP32 cada componente está ligado, e a 1.4 explica, em palavras simples, os termos técnicos usados no manual.

### 1.1. Componentes Externos
O nó de monitoramento utiliza uma placa ESP32, o pequeno computador que comanda o nó (microcontrolador), para coletar e processar dados de consumo de água e energia, de temperatura do ambiente e de vibração dos equipamentos. Ele envia as medições pela rede Wi-Fi para um servidor de mensagens (broker MQTT) e recebe comandos pelo mesmo caminho (Seção 1.2.4). **O protótipo não tem sensor físico de umidade:** o nó publica essa grandeza sem valor e marcada como indisponível, para que o sistema já esteja pronto quando houver um sensor. Além disso, apresenta todas as medições localmente no visor (LCD) e em duas luzes (LEDs) e as grava no cartão de memória (microSD), o que mantém o registro mesmo quando o nó fica sem rede.

Na Sprint 4, o protótipo físico ganhou os dois sensores que faltavam: o módulo de temperatura GY-BME/BMP280 e o HW-072, que percebe a vibração de motores e bombas. O chip instalado é o BMP280, que mede só temperatura; por isso, a umidade aparece como `--.-%` no visor. Medir a umidade exige trocar o módulo por um BME280, o que fica como próximo passo, fora do escopo desta versão. O BMP280 e o HW-072 funcionam com 3,3 V e são ligados direto ao ESP32, sem passar pelo conversor de nível, que continua servindo só ao LCD. O sensor de temperatura usa os mesmos dois fios de dados do LCD, e cada um responde por um "endereço" próprio, então um não atrapalha o outro. O HW-072 dá um sinal a cada tremida; o nó conta esses sinais e mostra a vibração em pulsos por segundo.

A Tabela 1.1 registra os componentes e acessórios da montagem de bancada, com a função, a quantidade efetivamente usada, as especificações essenciais para a compra ou a substituição e a situação de cada item. Ela inclui o filtro do botão, um resistor e um capacitor que evitam que um único aperto seja contado mais de uma vez por causa da tremida do contato (filtro RC de *debounce*), e a luz que mostra a conexão (LED de conectividade). As quantidades correspondem à montagem da bancada na Sprint 4 e devem ser conferidas com o material físico antes da replicação. As Figuras 1.1 a 1.6, apresentadas após a tabela, mostram os componentes montados.

<div align="center">

**Tabela 1.1 - Lista de componentes e recursos do nó de monitoramento**

</div>

| Componente / recurso | Função na solução | Qtd. | Especificações essenciais | Situação / observações |
| :--- | :--- | :---: | :--- | :--- |
| ESP32-WROOM-32U (T26-G5), 38 pinos, com antena externa | Lê os sensores, processa as medições, controla a interface local, publica a telemetria e recebe comandos. | 1 | DevKitC V4; Wi-Fi 2,4 GHz; lógica de 3,3 V (máx. 3,6 V nos pinos); conector U.FL para antena de 3 dBi. | **Montado**. Conecta-se ao Wi-Fi, mede o sinal, publica as medições em JSON no broker MQTT e assina o tópico de comandos (Seção 1.2.4). |
| Protoboard de 830 pontos | Base para montagem e interligação do circuito. | 1 | 830 pontos, com barramentos laterais de alimentação. | **Montada**; barramentos de alimentação contínuos. |
| Sensor de temperatura BMP280 (módulo GY-BME/BMP280) | Mede a temperatura do ambiente do ativo (casa de máquinas, climatização). | 1 | −40 a 85 °C (±1 °C); alimentação de 3,3 V; I²C no endereço `0x76`; também mede pressão, que não é usada. | **Montado** na Sprint 4; ligado aos mesmos dois fios de dados do visor, nos pinos 21 e 22 da placa (barramento I²C), por 4 jumpers macho-fêmea (VIN, GND, SDA e SCL). Não mede umidade, que fica como indisponível (Seção 1.2.4). |
| Sensor de vibração HW-072 | Detecta a vibração de motores e bombas e permite calcular a taxa de disparos de vibração. | 1 | Módulo digital com saída `DO` e potenciômetro de ajuste da sensibilidade; alimentação de 3,3 V. | **Montado** na Sprint 4 no pino 27 da placa (GPIO 27), com fios próprios, por 3 jumpers macho-fêmea (VCC, GND e DO). O programa do nó (*firmware*) conta cada disparo na hora em que ele acontece e informa a vibração em pulsos por segundo. Para medir a vibração real, o módulo deve ser fixado rigidamente à carcaça do equipamento. |
| Sensor de fluxo YF-S201 | Mede o fluxo e o volume de água por pulsos. | 1 | Rosca de 1/2"; 1 a 30 L/min; 450 pulsos por litro (f = 7,5 × Q); alimentação de 5 V. | **Montado**; alimentado em 5 V, com divisor resistivo para adequar o sinal a 3,3 V (GPIO 25). |
| Transformador de corrente SCT-013-030 | Mede corrente elétrica de forma não invasiva. | 1 | 0 a 30 A na entrada para 0 a 1 V na saída; resistor de carga interno; plugue P2. | **Montado**; abraça somente um condutor do circuito (GPIO 34). |
| Conector jack P2 fêmea estéreo de 3,5 mm | Conecta o SCT-013-030 à malha de medição. | 1 | 3,5 mm, estéreo. | **Montado**. |
| Módulo de tensão AC LM358 / ZMPT101B | Mede a forma de onda da tensão para o cálculo de potência e consumo elétrico. | 1 | Entrada de 0 a 250 V AC isolada por transformador; saída analógica centrada em 1,65 V; alimentação de 3,3 V. | **Montado** (GPIO 35). |
| Display LCD 16×2 com interface I²C | Exibe medições e telas de diagnóstico do nó. | 1 | 16 colunas × 2 linhas; módulo PCF8574; alimentação de 5 V; I²C no endereço `0x27`. | **Montado**; ligado ao ESP32 pelo conversor de nível lógico. |
| Conversor de nível lógico bidirecional de 4 canais | Adapta os níveis de 3,3 V e 5 V entre ESP32 e LCD. | 1 | 4 canais bidirecionais, 3,3 V ↔ 5 V. | **Montado**; atende apenas ao LCD, pois o BMP280 e o HW-072 operam em 3,3 V. |
| LED RGB difuso de 5 mm, cátodo comum | Sinaliza a severidade das medições. | 1 | 5 mm, difuso, cátodo comum. | **Montado**; usa três resistores de 220 Ω (cores na Tabela 1.2.1). |
| LED vermelho de conectividade, 5 mm | Sinaliza o estado da conexão do nó com a rede e o broker. | 1 | 5 mm, difuso, vermelho. | **Montado** no GPIO 26; usa resistor limitador de 220 Ω (estados na Tabela 1.2.1). |
| Botão tátil de 6×6 mm | Permite alternar as telas do LCD e avançar o diagnóstico de inicialização. | 1 | 6 × 6 × 5 mm, normalmente aberto. | **Montado** no pino 32 da placa (GPIO 32), com um resistor de 10 kΩ e um capacitor de 2,2 µF que filtram a tremida do contato (filtro RC de *debounce*). |
| Resistores de 10 kΩ | Formam o divisor de 1,65 V do SCT-013-030, o divisor de sinal do YF-S201 e o resistor que mantém o botão em 3,3 V quando solto (*pull-up*). | 6 | 10 kΩ, 1/4 W. | **Montados**: 2 na malha do SCT-013-030, 3 no divisor do YF-S201 e 1 no filtro RC do botão. |
| Resistores de 220 Ω | Limitam a corrente dos LEDs e protegem a entrada do SCT-013-030. | 5 | 220 Ω, 1/4 W. | **Montados**: 3 para o LED RGB, 1 para o LED de conectividade e 1 em série na entrada do SCT-013-030. |
| Capacitor eletrolítico de 10 µF | Desacopla a referência DC de 1,65 V da malha do SCT-013-030. | 1 | 10 µF; qualquer tensão nominal a partir de 25 V (25 V na bancada). | **Montado**; a lista de materiais do projeto cota o modelo de 50 V, equivalente nesta aplicação de 3,3 V. |
| Capacitor eletrolítico de 2,2 µF | Compõe o filtro do botão, que ignora a tremida do contato (*debounce*). | 1 | 2,2 µF, 50 V. | **Montado**; com o resistor de 10 kΩ, faz cada toque contar uma vez só. |
| Jumpers macho-macho (M-M) | Interligam os componentes nos pontos da protoboard. | 15 | 20 cm. | **Montados**, conforme a lista de materiais; incluem as ligações do filtro RC e do LED de conectividade. |
| Jumpers macho-fêmea (M-F) | Conectam módulos externos à protoboard. | 20 | 20 cm. | **Montados**: 4 para o LCD, 6 para o módulo MicroSD, 3 para o módulo de tensão, 4 para o BMP280 e 3 para o HW-072. |
| Módulo leitor MicroSD SPI | Grava localmente os dados em arquivo CSV. | 1 | Interface SPI; alimentação de 3,3 V. | **Montado**. |
| Cartão microSDHC de 32 GB | Armazena localmente os dados registrados pelo nó. | 1 | 32 GB, classe 10, UHS-I, formatado em FAT32 (mínimo exigido: 4 GB). | **Montado**. |
| Fonte de alimentação 5 V / 2 A com saída micro-USB | Alimenta a placa e a montagem. | 1 | 5 V, 2 A (mínimo exigido: 5 V / 1 A). | **Utilizada** na bancada. |
| Cabo USB com conector micro-USB | Alimenta o ESP32 e permite gravação do firmware e comunicação serial. | 1 | Micro-USB com linhas de dados, 2 m. | **Utilizado** na bancada. |
| Arduino IDE, pacote ESP32 para Arduino e bibliotecas da Tabela 4.1 | Permitem compilar e gravar o firmware executado pelo microcontrolador. | - | Inclui LiquidCrystal I2C, PubSubClient, Adafruit BME280, Adafruit BMP280 e Adafruit Unified Sensor. | **Utilizados**. |
| Wokwi | Simula o circuito para validar a lógica antes da montagem física. | - | Simulador on-line. | **Utilizado** na etapa de simulação. |
| Broker MQTT EMQX Cloud (plano *Serverless*) | Recebe as medições publicadas pelo nó e entrega a ele os comandos enviados pelo painel. | - | TLS na porta 8883 (nó e *backend*). | **Utilizado** na bancada (Seção 1.2.4). |
| Aplicação web: *backend* (`src/backend`) e painel (`src/frontend`) | Recebe as leituras pelo broker, guarda o histórico, gera os alertas e mostra tudo aos usuários; envia os comandos ao nó. | - | *Backend* em Node.js com banco SQLite; painel em React aberto no navegador (Seções 1.2.5 e 4.6). | **Utilizada** na bancada; roda em um computador da equipe. O nó continua medindo e gravando no microSD mesmo sem ela. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base no esquema da bancada e na lista de materiais do projeto.</sup>
</div>

> **Nota sobre o vídeo de demonstração:** no vídeo da prova de conceito aparece também o medidor ultrassônico azul **TUF-2000M** (*Ultrasonic Flow/Heat Meter*, *clamp-on*), preso externamente à tubulação em paralelo ao YF-S201. Ele é opcional e demonstrativo, possui alimentação própria e leitura apenas no visor local, **não** faz parte da montagem elétrica deste manual e **não** é lido pelo ESP32 nesta versão.

#### Registro fotográfico dos componentes
A Figura 1.1 apresenta todos os componentes externos do nó lado a lado, o que ajuda a conferir o material antes da montagem. Na parte superior está o cabo de força, que leva a tensão da rede ao módulo ZMPT101B; à esquerda, o transformador de corrente SCT-013-030 com seu cabo e o conector P2; no centro, a protoboard com o ESP32 e os componentes discretos; e, à direita, o sensor de fluxo YF-S201, o display LCD 16×2 e o cabo USB de alimentação e gravação.

<div align="center">

**Figura 1.1 - Vista geral dos componentes externos do nó de monitoramento**

<img src="../assets/manual/manual_componentes_vista_geral.jpg" alt="Vista superior da bancada com cabo de força, transformador de corrente SCT-013-030, módulo de tensão ZMPT101B, protoboard com ESP32, sensor de fluxo YF-S201, display LCD 16x2 e cabo USB" width="80%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

A Figura 1.2 destaca os dois sensores da medição de energia. O SCT-013-030 (em azul, à esquerda) abraça apenas um dos condutores do circuito monitorado e mede a corrente sem contato elétrico. O módulo ZMPT101B / LM358 (placa azul ao centro) recebe a tensão da rede pelos bornes verdes e entrega ao ESP32 um sinal analógico proporcional a ela.

<div align="center">

**Figura 1.2 - Transformador de corrente SCT-013-030 e módulo de tensão ZMPT101B / LM358**

<img src="../assets/manual/manual_componentes_medicao_energia.jpg" alt="Transformador de corrente SCT-013-030 com garra aberta e módulo de tensão ZMPT101B ligado ao cabo de força e à protoboard" width="80%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

A Figura 1.3 mostra a protoboard em detalhe. Nela estão o ESP32 (identificado como T26-G5), o LED RGB com seus três resistores de 220 Ω, o LED vermelho de conectividade, o botão tátil, os capacitores eletrolíticos e os resistores dos divisores de tensão.

<div align="center">

**Figura 1.3 - Protoboard com o ESP32 e os componentes discretos**

<img src="../assets/manual/manual_componentes_protoboard_esp32.jpg" alt="Protoboard vista de cima com o ESP32 T26-G5, LED RGB, LED vermelho, botão tátil, capacitores eletrolíticos e resistores interligados por jumpers" width="80%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

A Figura 1.4 apresenta a mesma montagem em perspectiva, em que é possível ler os números impressos ao lado dos pinos do ESP32 (serigrafia) e localizar o botão de troca de telas, o LED vermelho e o capacitor do filtro do botão.

<div align="center">

**Figura 1.4 - ESP32, botão tátil e LEDs de sinalização em perspectiva**

<img src="../assets/manual/manual_componentes_esp32_botao_leds.jpg" alt="Vista em perspectiva da protoboard mostrando a serigrafia dos pinos do ESP32, o botão tátil, o LED vermelho, o LED RGB e o capacitor eletrolítico" width="55%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

A Figura 1.5 mostra o display LCD 16×2 com o módulo I²C soldado na parte traseira, ligado à protoboard por quatro jumpers macho-fêmea (GND, VCC, SDA e SCL), e o cabo USB com conector micro-USB usado para alimentar o ESP32 e gravar o firmware.

<div align="center">

**Figura 1.5 - Display LCD 16×2 com interface I²C e cabo USB**

<img src="../assets/manual/manual_componentes_lcd_usb.jpg" alt="Display LCD 16x2 com módulo I2C ligado por jumpers à protoboard e cabo USB com conector micro-USB" width="80%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

As Figuras 1.1 a 1.5 registram a montagem da Sprint 3. A Figura 1.6 mostra os dois sensores incluídos no protótipo físico da Sprint 4: no canto inferior esquerdo, o módulo HW-072 (vibração), com o LED indicador aceso, ligado por 3 jumpers macho-fêmea ao 3,3 V, ao GND e ao pino 27 da placa; no canto inferior direito, o módulo de temperatura GY-BME/BMP280, ligado por 4 jumpers macho-fêmea ao 3,3 V, ao GND e aos pinos 21 e 22 da placa (SDA e SCL), os mesmos usados pelo visor LCD. Na instalação definitiva, o sensor de temperatura deve ficar exposto ao ar do ambiente monitorado, longe de fontes de calor como o próprio regulador do ESP32, e o HW-072 deve ser parafusado ou colado à carcaça do motor ou da bomba, porque uma fixação frouxa amortece a vibração e distorce a leitura.

<div align="center">

**Figura 1.6 - Sensores de temperatura (módulo GY-BME/BMP280) e de vibração (HW-072) integrados ao protótipo na Sprint 4**

<img src="../assets/manual/passo9_bmp280_pinagem_i2c.jpg" alt="Protoboard do nó de monitoramento com o ESP32, o módulo de vibração HW-072 ligado ao GPIO 27 no canto inferior esquerdo e o módulo de temperatura BME/BMP280 ligado por quatro jumpers ao barramento I2C no canto inferior direito" width="60%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

### 1.2. Requisitos de Conectividade
Esta subseção descreve a comunicação da solução em três níveis: localmente, entre o ESP32 e seus sensores e periféricos (1.2.1); entre o nó e o broker MQTT, pela rede Wi-Fi (1.2.2 a 1.2.4); e entre o broker e a aplicação web, formada pelo *backend*, que recebe e guarda as leituras, e pelo *frontend*, que as apresenta aos usuários (1.2.5). Também indica o que a rede do local de instalação precisa oferecer. Os requisitos relacionados são o RF001 (leitura periódica dos sensores), o RF004 (conexão Wi-Fi e reconexão automática), o RF006 (conexão ao broker MQTT e publicação em tópico identificável), o RF014 e o RF015 (visualização em tempo real e histórico), o RF030 e o RF031 (comandos remotos de intervalo e de ciência de alerta), o RNF15 (comunicação cifrada por TLS), o RNF21 (limite de 3,6 V nos pinos do ESP32), o RNF22 (verificação do sinal antes da instalação) e o RNF23 (comunicação por Wi-Fi e MQTT com mensagens em JSON), definidos na documentação do projeto.

#### 1.2.1. Comunicação local do nó
Os sensores e periféricos estão ligados ao ESP32 por fios, sem uso da rede. O firmware lê os sensores, apresenta as medições no LCD e nos LEDs e grava os dados no cartão MicroSD; por isso, o nó continua medindo e registrando mesmo sem Wi-Fi. As interfaces e os pinos de cada componente estão sintetizados na Tabela 1.2.1, e a posição de cada pino na placa, na Seção 1.3.

**Dois fios de dados compartilhados (barramento I²C).** O visor LCD e o sensor de temperatura usam os mesmos dois fios de dados, ligados aos pinos 21 e 22 da placa (SDA, que leva os dados, e SCL, que marca o ritmo). Cada aparelho responde só ao seu próprio número de identificação (endereço, listado na Tabela 1.2.1), e o programa do nó encontra os dois sozinho, então um não atrapalha o outro. O sensor de vibração HW-072 não usa esses fios: ele fica no pino 27 e manda um sinal a cada tremida; o programa conta esses sinais e calcula a vibração em pulsos por segundo. Para que os fios de dados e os sensores funcionem:

* **Níveis de tensão (RNF21):** o BMP280 e o HW-072 são alimentados em 3,3 V e ligados direto aos pinos do ESP32. Só o LCD, que trabalha em 5 V, passa pela plaquinha que adapta 3,3 V e 5 V (conversor de nível lógico). Nunca ligue um sensor ao lado de 5 V dessa plaquinha.
* **Troca do sensor de temperatura:** o programa do nó procura o sensor nos dois endereços usados pelos fabricantes e reconhece automaticamente se o chip é um BME280 (temperatura e umidade) ou um BMP280 (só temperatura). Por isso, módulos de outros fabricantes funcionam sem ajuste. O protótipo usa o BMP280; com ele, a umidade aparece como indisponível.
* **Comprimento dos fios:** os dois fios de dados funcionam bem só em distâncias curtas. Mantenha os jumpers do BMP280 com até 20 cm, como na bancada. O HW-072, por ter saída digital simples, tolera fios um pouco mais longos para ser fixado no equipamento, mas um fio solto ou muito longo capta ruído; nesse caso, o firmware marca a leitura de vibração como inválida.
* **Falha de um sensor:** se um sensor não responder, a grandeza dele fica em branco no arquivo CSV do microSD e, nas grandezas publicadas por MQTT, é enviada com `valor` nulo e `qualidade` `indisponivel`, nunca como zero (RN12). As demais medições continuam funcionando.

<div align="center">

**Tabela 1.2.1 - Interfaces de comunicação local entre o ESP32 e os componentes**

</div>

| Componente | Interface | Pino(s) do ESP32 | Observação |
| :--- | :--- | :---: | :--- |
| Sensor de fluxo YF-S201 | Pulsos digitais | GPIO 25 | Sinal de 5 V reduzido para 3,3 V pelo divisor resistivo. |
| Transformador de corrente SCT-013-030 | Sinal analógico (ADC1) | GPIO 34 | Sinal deslocado para a referência de 1,65 V. |
| Módulo de tensão ZMPT101B / LM358 | Sinal analógico (ADC1) | GPIO 35 | Usa um dos pinos de leitura analógica que continuam funcionando com o Wi-Fi ligado (ADC1). |
| Display LCD 16×2 | Barramento I²C (comunicação por 2 fios: dados e relógio) | GPIO 21 (SDA) e GPIO 22 (SCL) | Endereço `0x27` (ou `0x3F`, detectado automaticamente); passa pelo conversor de nível lógico, pois opera em 5 V. |
| Sensor de temperatura BMP280 | Barramento I²C (o mesmo do LCD) | GPIO 21 (SDA) e GPIO 22 (SCL) | Endereço `0x76` (ou `0x77`, detectado automaticamente); alimentado em 3,3 V e ligado direto ao ESP32. Mede só temperatura (°C); a umidade fica indisponível. |
| Sensor de vibração HW-072 | Entrada digital, com cada pulso contado na hora (interrupção) | GPIO 27 | Alimentado em 3,3 V e ligado direto ao ESP32. Cada disparo da saída `DO` é contado, e a vibração é informada em pulsos por segundo. |
| Módulo leitor MicroSD | Comunicação rápida por 4 fios (SPI) | GPIO 5, 18, 19 e 23 (função de cada fio na Tabela 2.3) | Grava uma linha por segundo no arquivo CSV com as medições. |
| Botão de troca de telas | Entrada digital | GPIO 32 | Um resistor de 10 kΩ e um capacitor de 2,2 µF filtram a tremida do contato (filtro RC de *debounce*), para que cada toque troque uma única tela. |
| LED RGB difuso (severidade das medições) | Controle de brilho por pulsos (PWM) | GPIO 4 (R), 16 (G) e 17 (B) | Três resistores de 220 Ω. **Verde:** operação normal ou carga elétrica em uso; **amarelo:** vazão lenta, possível vazamento; **laranja:** vazão acima do limite; **vermelho fixo:** repouso, sem vazão e sem carga; **roxo:** falha de sensor ou botão preso. Fica **branco** por cerca de 1 s quando uma ciência de alerta é registrada; na inicialização, fica **azul** quando o Wi-Fi é validado. |
| LED vermelho de conectividade | Saída digital | GPIO 26 | Resistor limitador de 220 Ω. **Apagado:** sem Wi-Fi; **piscando** (2 vezes por segundo): Wi-Fi conectado, mas sem acesso ao broker; **aceso:** conectado ao broker. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base no firmware do protótipo físico.</sup>
</div>

#### 1.2.2. Conexão Wi-Fi (RF004)
O ESP32 se conecta à rede por Wi-Fi de **2,4 GHz** (IEEE 802.11 b/g/n). Ele **não opera em redes de 5 GHz**; se o roteador do prédio usar as duas faixas com o mesmo nome, é preciso garantir que a faixa de 2,4 GHz esteja habilitada no ponto de instalação.

Durante a operação, o programa do nó verifica a cada ciclo o estado da conexão e a força do sinal (RSSI, em dBm) e mostra o resultado na tela de Wi-Fi do LCD. O sinal é classificado em três faixas, conforme a regra RN24 do projeto apresentada na Tabela 1.2.2.

<div align="center">

**Tabela 1.2.2 - Classificação da qualidade do sinal Wi-Fi**

</div>

| RSSI medido | Classificação no LCD | Significado para a instalação |
| :---: | :---: | :--- |
| −67 dBm ou mais | Estável (`Estv`) | Sinal adequado para a operação. |
| De −68 a −85 dBm | Instável (`Inst`) | Operação possível, mas com risco de atrasos e quedas; recomenda-se melhorar a cobertura. |
| Abaixo de −85 dBm ou sem conexão | Crítico (`Crit`) / Desconectado | Ponto inadequado; não instalar o nó sem antes melhorar a cobertura. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base na regra de negócio RN24.</sup>
</div>

**Situação atual do RF004:**
* O nó se conecta à rede, mede o RSSI e detecta a perda de conexão sem interromper a leitura dos sensores nem a gravação no MicroSD.
* O nome da rede (SSID), a senha do Wi-Fi e os dados do broker ficam isolados no arquivo externo `src/firmware/teste_agua_lcd_rgb/secrets.h`, que não é versionado no Git. Ele é criado a partir do modelo `secrets.example.h`, de modo que nenhuma credencial fica exposta no repositório. O RNF12 é atendido em parte no ESP32: as credenciais são gravadas na memória da placa junto com o programa, então quem tiver o nó em mãos pode extraí-las. Se um nó for perdido ou furtado, troque a senha dele no broker. A alteração desses dados ainda exige nova gravação do firmware.
* A reconexão é automática e não para a medição: o nó tenta voltar ao Wi-Fi a cada 15 s e ao servidor de mensagens (broker MQTT) com uma espera que dobra a cada falha, de 5 s até 60 s (*backoff* exponencial).
* A tela de Wi-Fi do LCD sempre reflete o estado real da conexão. Na linha de cima, mostra a classificação e o RSSI quando conectado (por exemplo, `WiFi:Estv -60dBm`) ou `WiFi Desconect.` quando sem rede. Na linha de baixo, mostra o estado do MQTT e os segundos desde a última publicação (por exemplo, `MQTT:OK Pub:  4s` ou `MQTT:OFF SemRede`).
* O LED de conectividade (pino 26 da placa) mostra o mesmo estado sem que seja preciso abrir a tela de Wi-Fi: apagado sem Wi-Fi, piscando com Wi-Fi e sem broker e aceso com o broker conectado (Tabela 1.2.1).

#### 1.2.3. Verificação do sinal no local de instalação (RNF22)
Subsolos e casas de máquinas têm concreto e estruturas metálicas que enfraquecem o sinal Wi-Fi. Por isso, antes de fixar cada nó, o sinal deve ser medido no ponto exato da instalação:

1. Configure a rede Wi-Fi do prédio no arquivo `secrets.h`, grave o firmware e energize o nó no ponto previsto.
2. Abra a tela de Wi-Fi do LCD com o botão de troca de telas e aguarde cerca de 1 min para estabilizar a leitura.
3. Registre o RSSI exibido (em dBm) no checklist de instalação (Tabela 3.3), com o identificador do nó e o local.
4. Se o valor for **inferior a −85 dBm**, não instale o nó nesse ponto: reposicione-o ou instale um ponto de acesso ou repetidor e repita a medição.
5. Se o valor ficar entre **−68 e −85 dBm**, a instalação é permitida, mas o ponto deve ser registrado como de sinal instável para acompanhamento.
6. Confira o LED de conectividade: aceso indica que o nó também alcança o broker pela rede do prédio; piscando indica que há Wi-Fi, mas a rede bloqueia o acesso ao broker (verifique a liberação da porta 8883).
7. Com o nó conectado, confira no painel web o cartão **Sinal Wi-Fi (RSSI)**. Ele recebe o mesmo valor publicado pelo nó (grandeza `rssi`) e usa as mesmas faixas da Tabela 1.2.2, o que permite acompanhar o sinal a distância depois da instalação, sem abrir o LCD.

#### 1.2.4. Comunicação com o broker MQTT sobre TLS (RF006, RNF15 e RNF23)
O firmware publica as medições em um broker MQTT pela conexão Wi-Fi e recebe comandos pelo mesmo broker, conforme a arquitetura da Seção 3.3.5 da documentação do projeto. Na bancada, o broker é o EMQX Cloud (plano *Serverless*). Ele atende ao nó e ao *backend* da aplicação web (Seção 1.2.5), cada um com usuário e senha próprios. Os parâmetros da comunicação são:

* **Transporte e porta:** MQTT 3.1.1 sobre TLS 1.2 ou superior, na porta 8883 (RNF15), com usuário e senha próprios de cada dispositivo (RN19) e *keepalive* de 15 s. A porta 1883, sem TLS, é admitida apenas como plano B, em um broker Mosquitto local de bancada. **Esse plano B não atende ao RNF15**, porque as mensagens e as senhas trafegam sem criptografia, e não deve ser usado na implantação.
* **Sincronização de horário:** o nó consulta os servidores NTP `pool.ntp.org` e `time.google.com` (UDP, porta 123) para gerar o `timestamp` em UTC, no formato ISO 8601. O campo `ts_confiavel` indica se o relógio já foi sincronizado (RF002 e RN02).
* **Intervalo de publicação:** uma mensagem por grandeza a cada 5 s (padrão), ajustável de 1 a 60 s, sem reiniciar o nó, pelo comando `intervalo_publicacao` (RF030).
* **Qualidade de serviço (QoS):** as leituras periódicas são publicadas em QoS 0, isto é, sem confirmação de entrega, porque a biblioteca PubSubClient usada no ESP32 só publica nesse nível; por isso, o nó grava uma linha por segundo no microSD, que funciona como cópia local das leituras. O status `offline` (*Last Will*) usa QoS 1 com retenção, e o tópico de comandos é assinado em QoS 1, o que faz o broker reentregar o comando até o nó confirmar o recebimento.
* **Tópicos (RF006):**
  * **Telemetria (publicação):** `jll/{propriedade}/{device_id}/{grandeza}`, por exemplo `jll/prop-01/ESP32-T26-G05/vazao`. As 10 grandezas publicadas são `vazao`, `volume_acumulado`, `corrente`, `tensao`, `potencia_aparente`, `consumo_acumulado`, `rssi`, `temperatura` (°C), `umidade` (%) e `vibracao` (pulsos por segundo). Como o protótipo não tem sensor de umidade (Seção 1.1), `umidade` sai sempre com `valor` nulo (`null`) e `qualidade` `indisponivel`, nunca como zero (RN12). Assim, o formato das mensagens não muda quando um BME280 for instalado. Os limites de alerta de temperatura e vibração ainda serão definidos com a JLL; até lá, essas duas grandezas não geram alerta (RN06).
  * **Status do nó e *Last Will* (publicação retida, RF014):** `jll/{propriedade}/{device_id}/status`. O nó publica `online` ao se conectar e registra `offline` como *Last Will*, que o broker publica se o nó perder a conexão de forma abrupta. A falta de leituras é outra verificação, feita pelo *backend* (RF043 e RN11, Seção 1.2.5).
  * **Comandos remotos (assinatura, RF030 e RF031):** `jll/{propriedade}/{device_id}/cmd`. O nó assina esse tópico a cada conexão e aceita dois comandos em JSON:
    * `{"comando":"intervalo_publicacao","valor":10}` muda o intervalo de publicação para 10 s (valores inteiros de 1 a 60);
    * `{"comando":"ciencia_alerta","user_id":"hank.almeida"}` registra que o técnico viu um alerta ativo (vazão lenta, vazão acima do limite ou sobrecarga). O LCD mostra `CIENCIA ALERTA` e o `user_id` por 3 s, o LED RGB fica branco por cerca de 1 s e um `*` aparece ao lado do estado até o alerta terminar. A ciência não apaga o alerta.

    Qualquer outro formato é recusado e registrado no Monitor Serial com o motivo (por exemplo, `[CMD REJEITADO] valor fora da faixa ou invalido`), sem alterar o funcionamento do nó.
* **Campos do JSON publicado (RNF23, RF005 e RN04):** `device_id`, `sensor_id`, `grandeza`, `valor` (ou `null` quando a leitura é inválida ou indisponível, nunca zero, RN12), `unidade`, `timestamp`, `ts_confiavel`, `qualidade` (`valida`, `invalida` ou `indisponivel`), `origem` (`bancada_fisica`) e `reenviada` (`false`).
* **Credenciais:** no nó, o endereço do broker, a porta, o usuário e a senha ficam no arquivo `secrets.h`, fora do código versionado (RF006 e RNF12). Use credenciais diferentes para o nó e para o *backend* (RN19), de modo que a senha de um não dê acesso como os outros.
* **Rede do local:** a rede Wi-Fi do prédio precisa permitir que o nó acesse o broker na porta 8883 e os servidores NTP na porta 123. Redes que exigem login por página web (*captive portal*) não são compatíveis com o ESP32 sem configuração adicional. As portas usadas pelos demais componentes estão na Tabela 1.2.4.
* **Reconexão:** se a sessão com o broker cair, o nó a restabelece automaticamente, com espera crescente de 5 s a 60 s entre as tentativas, assina de novo o tópico de comandos e continua gravando as leituras no MicroSD. Enquanto está sem conexão, ele guarda na memória as últimas 60 leituras (cerca de 30 s no intervalo padrão) e as publica quando a sessão volta; só nessas o campo `reenviada` sai como `true`.

#### 1.2.5. Comunicação com a aplicação web (*backend* e *frontend*)
Na Sprint 4, a solução ganhou uma aplicação web, que é a interface dos usuários da JLL. Na Sprint 5, ela substituiu o painel de bancada usado nos testes. A aplicação tem duas partes:

* **Backend** (`src/backend`): serviço em Node.js que se conecta ao broker como cliente MQTT com TLS, recebe as mensagens do nó, valida cada leitura, a grava em um banco de dados SQLite, gera os alertas e oferece uma API REST (interface por requisições HTTP com respostas em JSON) para o *frontend* consultar os dados e enviar comandos.
* **Frontend** (`src/frontend`): painel em React, aberto no navegador, com leituras em tempo real, gráficos de histórico, lista de alertas com registro de ciência e envio do comando de intervalo de publicação. Sem o endereço da API configurado (Seção 4.6), o painel em desenvolvimento (`npm run dev`) usa dados simulados e avisa isso no topo da tela, e o painel publicado mostra só uma tela pedindo essa configuração.

O nó **não se comunica diretamente com a aplicação web**: ele continua falando apenas com o broker, como descrito na Seção 1.2.4. O caminho completo de uma leitura e de um comando aparece na Figura 1.7 e é descrito nos passos logo abaixo dela.

<div align="center">

**Figura 1.7 - Caminho das leituras e dos comandos entre o nó, o broker e a aplicação web**

</div>

<div align="center"><img src="../assets/manual/manual_fluxo_no_broker_aplicacao.svg" alt="Fluxo entre as partes: o nó ESP32 envia leituras e status ao broker EMQX Cloud por MQTT/TLS na porta 8883 e recebe dele os comandos; o backend Node.js assina jll/# no broker, publica os comandos e grava no banco SQLite em modo WAL; o frontend React, no navegador, conversa com o backend por HTTP/JSON (REST)." width="100%"></div>

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base no código de <code>src/backend</code> e <code>src/frontend</code>.</sup>
</div>

1. O nó publica cada leitura no tópico `jll/{propriedade}/{device_id}/{grandeza}`, e o status `online`/`offline` no tópico `.../status`.
2. O *backend* assina todos os tópicos `jll/#` com credenciais próprias, confere os campos obrigatórios e a faixa física de cada grandeza e grava a leitura no banco. Mensagens repetidas são descartadas, e mensagens inválidas são guardadas à parte com o motivo da recusa, para auditoria. As mensagens do tópico `.../status` atualizam a situação do nó para `online` ou `offline`, e a falta de leituras recentes a marca como `sem_comunicacao`.
3. O *backend* avisa o *frontend* na hora em que chega uma leitura nova (SSE, um canal em que o servidor empurra a novidade para a tela), e o *frontend* também consulta a API de tempos em tempos, como reserva, sem recarregar a página (RF014). Se nenhuma leitura chegar em 3 intervalos seguidos, o nó aparece como **sem comunicação** (RN11). Valores nulos aparecem como "indisponível" ou como lacuna no gráfico, nunca como zero (RN12).
4. Quando o usuário envia um comando ou registra a ciência de um alerta no *frontend*, a requisição vai ao *backend*, que confere o valor (intervalo inteiro de 1 a 60 s) e publica o comando no tópico `.../cmd` com QoS 1. O nó o executa como descrito na Seção 1.2.4.

As interfaces entre as partes e a situação atual de cada uma estão resumidas na Tabela 1.2.3.

<div align="center">

**Tabela 1.2.3 - Interfaces de comunicação da aplicação web**

</div>

| Origem ↔ destino | Protocolo e porta | O que trafega | Situação |
| :--- | :--- | :--- | :--- |
| *Backend* ↔ broker EMQX Cloud | MQTT sobre TLS, porta 8883; filtro `jll/#` | Leituras e status do nó (entrada); comandos para `.../cmd` (saída) | **Implementado**; o *backend* assina `jll/#` com usuário próprio (configurado no `.env`: `MQTT_BROKER_URL`, `MQTT_USERNAME`, `MQTT_PASSWORD`, `MQTT_TOPIC_FILTER`), grava as leituras e publica os comandos no tópico `.../cmd` com QoS 1. |
| *Backend* ↔ banco de dados | Arquivo local SQLite em modo WAL (sem rede) | Dispositivos, sensores, leituras, mensagens rejeitadas, alertas e comandos | **Implementado**; o banco já tem cadastrados o nó `ESP32-T26-G05` e as dez grandezas, incluindo `temperatura`, `umidade` e `vibracao` (esta em pulsos por segundo, a unidade do HW-072). |
| *Frontend* → *backend* | HTTP com mensagens em JSON (API REST); porta 3001 por padrão | Última leitura de cada grandeza, histórico, alertas, ciência de alertas e comandos | **Implementado no *backend***: `GET /health`, `GET /api/devices/:id/latest` (última leitura), `GET /api/devices/:id/readings` (histórico), `GET /api/alerts`, `POST /api/alerts/:id/ack` (ciência), `GET` e `POST /api/devices/:id/commands`, `GET /api/stream` (atualização em tempo real por SSE), login e rotas de propriedades. **Integrado no *frontend***: login, tempo real (`/latest` e SSE), histórico, alertas, ciência de alertas e envio do comando de intervalo usam a API quando `VITE_API_URL` está preenchida (Seção 4.6). O *backend* também já guarda o perfil do prédio (`GET` e `PUT /api/properties/:id/profile`). **Pendente no *frontend***: ligar a aba **Prédio** a essa rota; os relatórios de sustentabilidade, os comentários e o chat continuam com dados simulados. |
| Navegador → *frontend* | HTTP; porta 5173 no ambiente de desenvolvimento | Páginas e scripts do painel | **Implementado**; sem a variável `VITE_API_URL`, o `npm run dev` usa dados simulados e mostra a etiqueta "dados simulados" no topo, e o painel publicado mostra uma tela pedindo a configuração. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base no código de <code>src/backend</code> e <code>src/frontend</code>.</sup>
</div>

**Configuração e segurança.** As credenciais do *backend* ficam no arquivo `src/backend/.env`, criado a partir do modelo `.env.example` e nunca versionado (RNF12). O endereço da API usado pelo *frontend* fica em `src/frontend/.env`, na variável `VITE_API_URL`. Por padrão, o *backend* atende apenas ao próprio computador (`HOST=127.0.0.1`, `PORT=3001`). Para que o navegador de outro computador o acesse, mantenha o `HOST` como está, publique o painel por HTTPS (Seção 4.6.5) e troque o `CORS_ORIGIN` (o endereço web que pode chamar a API) pelo endereço HTTPS do painel, no lugar do `http://localhost:5173` usado na bancada. Para verificar se o *backend* está no ar, abra `http://127.0.0.1:3001/health` no navegador: a resposta `"status":"ok"` informa também quantos dispositivos estão cadastrados e quantos alertas estão ativos.

**Requisitos de rede.** A Tabela 1.2.4 reúne as portas que a rede do local e a do servidor da aplicação precisam liberar.

<div align="center">

**Tabela 1.2.4 - Portas e serviços usados pela solução**

</div>

| Quem inicia a conexão | Destino | Protocolo / porta | Finalidade |
| :--- | :--- | :---: | :--- |
| Nó ESP32 | Broker EMQX Cloud | MQTT/TLS - TCP 8883 | Publicar leituras e status e receber comandos. |
| Nó ESP32 | `pool.ntp.org` e `time.google.com` | NTP - UDP 123 | Sincronizar o relógio para o `timestamp`. |
| Servidor do *backend* | Broker EMQX Cloud | MQTT/TLS - TCP 8883 | Receber as leituras e publicar os comandos. |
| Navegador do usuário | Servidor do *backend* | HTTP - TCP 3001 (padrão) | Consultar dados e enviar comandos pela API. |
| Navegador do usuário | Servidor do *frontend* | HTTP - TCP 5173 (desenvolvimento) | Carregar o painel. |
| Navegador do usuário | Proxy reverso com HTTPS (Seção 4.6.5) | HTTPS - TCP 443 | Carregar o painel e acessar a API por um único endereço criptografado, no lugar das portas 3001 e 5173. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

O passo a passo para configurar o broker, o *backend* e o *frontend* está na Seção 4.

### 1.3. Esquema de Pinagem
Esta subseção mostra a que pino do ESP32 cada componente está ligado e quais pinos ficam livres ou não devem ser usados. Ela complementa a Tabela 1.2.1, que descreve a interface de cada componente, indicando a posição física de cada ligação na placa. A Figura 1.8 apresenta os 38 pinos na mesma orientação da montagem na protoboard: a coluna 19 fica do lado da antena e a coluna 1 do lado do conector micro-USB; a fileira superior de pinos encaixa na fileira `i` da protoboard e a inferior na fileira `b`. Os nomes dos pinos na figura são os mesmos impressos na placa (serigrafia).

<div align="center">

**Figura 1.8 - Esquema de pinagem do ESP32 no nó de monitoramento**

<img src="../assets/manual/esquema_pinagem_esp32.svg" alt="Esquema dos 38 pinos do ESP32 na orientação da protoboard, com o componente ligado a cada pino: alimentação de 5 V e 3,3 V, GND, sensores de corrente e tensão nos GPIO 34 e 35, botão no GPIO 32, sensor de água no GPIO 25, LED de conectividade no GPIO 26, sensor de vibração no GPIO 27, barramento I2C nos GPIO 21 e 22, MicroSD nos GPIO 5, 18, 19 e 23, LED RGB nos GPIO 4, 16 e 17, e os pinos livres e os que não devem ser usados" width="100%">

<sup>Fonte: Material produzido pelos autores (2026), com base no firmware do protótipo físico.</sup>

</div>

A Tabela 1.3 apresenta a mesma pinagem coluna por coluna, com o condicionamento de sinal de cada ligação. Ela segue as constantes de pinos definidas no firmware (`src/firmware/teste_agua_lcd_rgb/config.h`); se um componente mudar de pino, o firmware e esta tabela devem ser atualizados juntos.

<div align="center">

**Tabela 1.3 - Pinagem do ESP32 por coluna da protoboard**

</div>

| Coluna | Pino superior (fileira `i`) | Ligação | Pino inferior (fileira `b`) | Ligação |
| :---: | :---: | :--- | :---: | :--- |
| 19 | GND | Barramentos de GND (azuis) | 3V3 | Barramento de 3,3 V central |
| 18 | GPIO 23 | MicroSD - MOSI | EN | Não usar (reinicia o ESP32) |
| 17 | GPIO 22 | I²C SCL - LCD (pelo conversor de nível) e sensor de temperatura | GPIO 36 (VP) | Livre (somente entrada) |
| 16 | TX (GPIO 1) | Não usar (serial USB) | GPIO 39 (VN) | Livre (somente entrada) |
| 15 | RX (GPIO 3) | Não usar (serial USB) | GPIO 34 | SCT-013-030 - corrente, pela malha de 1,65 V e resistor de 220 Ω |
| 14 | GPIO 21 | I²C SDA - LCD (pelo conversor de nível) e sensor de temperatura | GPIO 35 | ZMPT101B / LM358 - tensão |
| 13 | GND | GND do MicroSD | GPIO 32 | Botão de troca de telas, com filtro RC (10 kΩ e 2,2 µF) |
| 12 | GPIO 19 | MicroSD - MISO | GPIO 33 | Livre |
| 11 | GPIO 18 | MicroSD - SCK | GPIO 25 | YF-S201 - pulsos de água, pelo divisor de 3 × 10 kΩ |
| 10 | GPIO 5 | MicroSD - CS | GPIO 26 | LED de conectividade, com resistor de 220 Ω |
| 9 | GPIO 17 | LED RGB - azul (B), com resistor de 220 Ω | GPIO 27 | HW-072 - saída digital `DO` de vibração |
| 8 | GPIO 16 | LED RGB - verde (G), com resistor de 220 Ω | GPIO 14 | Livre |
| 7 | GPIO 4 | LED RGB - vermelho (R), com resistor de 220 Ω | GPIO 12 | Não usar (inicialização) |
| 6 | GPIO 0 | Não usar (inicialização) | GND | GND adicional |
| 5 | GPIO 2 | Não usar (inicialização) | GPIO 13 | Livre |
| 4 | GPIO 15 | Não usar (inicialização) | D2 (GPIO 9) | Não usar (memória *flash*) |
| 3 | D1 (GPIO 8) | Não usar (memória *flash*) | D3 (GPIO 10) | Não usar (memória *flash*) |
| 2 | D0 (GPIO 7) | Não usar (memória *flash*) | CMD (GPIO 11) | Não usar (memória *flash*) |
| 1 | CLK (GPIO 6) | Não usar (memória *flash*) | 5V | Barramento de 5 V superior |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base no firmware e no esquema da bancada.</sup>
</div>

Ao substituir um componente ou acrescentar um sensor, observe as restrições dos pinos do ESP32:

* **Pinos de inicialização (GPIO 0, 2, 12 e 15):** o ESP32 lê o nível desses pinos ao ligar para decidir como iniciar. Um componente ligado a eles pode impedir a inicialização ou a gravação do firmware.
* **Pinos da memória *flash* (CLK, D0 a D3 e CMD, que correspondem aos GPIO 6 a 11):** estão ligados à memória interna da placa. Qualquer ligação neles trava o ESP32.
* **TX e RX (GPIO 1 e 3):** formam a comunicação serial com o computador pelo cabo USB, usada na gravação do firmware e no Monitor Serial.
* **Pinos de leitura analógica:** com o Wi-Fi ligado, só os pinos 32 a 39 leem sinais que variam continuamente, como os de corrente e tensão (conversor ADC1); por isso, os sensores de corrente e tensão estão nos GPIO 34 e 35. Os GPIO 34 a 39 funcionam apenas como entrada.
* **Pinos livres para expansão:** GPIO 33 (entrada e saída, também analógica), GPIO 13 e 14 (entrada e saída, apenas digitais com o Wi-Fi ligado) e GPIO 36 e 39 (somente entrada, também analógicas).
* **Tensão máxima de 3,6 V (RNF21):** todo sinal ligado a um pino deve estar em 3,3 V. Sensores de 5 V precisam de resistores que reduzam o sinal (divisor resistivo), como o do YF-S201, ou da plaquinha que adapta 3,3 V e 5 V (conversor de nível lógico), como a do LCD.

O mapa furo a furo da protoboard e as fotos de cada ligação estão no documento auxiliar `document/outros/esquema_pinagem_protoboard.md` e no mapa interativo `document/outros/protoboard_mapa_interativo.html`.

### 1.4. Termos usados neste manual

Ao longo do manual, o termo simples vem primeiro e o nome técnico aparece entre parênteses, para que o técnico consiga conferir com a placa, as tabelas e as telas de configuração. A Tabela 1.4 reúne esses nomes técnicos.

<div align="center">

**Tabela 1.4 - Termos técnicos e o que eles significam na prática**

</div>

| Termo técnico | O que significa na prática |
| :--- | :--- |
| ESP32 (microcontrolador) | Placa pequena que funciona como o cérebro do nó: lê os sensores, controla o visor e as luzes e se comunica pela rede. |
| GPIO | Pino da placa ESP32 que liga um componente; "GPIO 32" é o pino marcado com o número 32. |
| *Firmware* | Programa gravado no ESP32 pelo cabo USB, que define tudo o que o nó faz. |
| Barramento I²C (SDA e SCL) | Dois fios de dados que o visor e o sensor de temperatura dividem; cada aparelho responde ao seu próprio número (endereço). |
| SPI | Ligação de quatro fios usada pelo leitor do cartão de memória. |
| Conversor de nível lógico | Plaquinha que adapta os sinais de 3,3 V do ESP32 aos de 5 V do visor, nos dois sentidos. |
| Divisor resistivo | Dois ou três resistores em série que reduzem uma tensão, por exemplo de 5 V para 3,3 V. |
| Filtro RC de *debounce* | Resistor e capacitor que fazem o botão contar um toque só, mesmo com a tremida do contato. |
| *Pull-up* | Resistor que mantém o pino do botão em 3,3 V enquanto ninguém aperta. |
| ADC (leitura analógica) | Parte do ESP32 que lê sinais que variam continuamente, como os de corrente e tensão. |
| Broker MQTT | Servidor de mensagens na internet que recebe as leituras do nó e entrega os comandos a ele. |
| TLS | Proteção que embaralha as mensagens entre o nó e o broker, para que ninguém leia ou altere no caminho. |
| RSSI (dBm) | Força do sinal Wi-Fi; quanto mais perto de zero, melhor (Tabela 1.2.2). |
| *Backend* e *frontend* | As duas partes da aplicação web: o *backend* recebe e guarda as leituras, e o *frontend* é o painel que o usuário abre no navegador. |
| Monitor Serial | Tela da Arduino IDE que mostra as mensagens do nó quando ele está ligado ao computador pelo cabo USB. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

---

## 2. Guia de Montagem

Esta seção descreve, etapa por etapa, como montar o nó de monitoramento em uma protoboard de 830 pontos, na mesma configuração validada na bancada. A subseção 2.1 reúne os cuidados elétricos que valem para toda a montagem; a 2.2 apresenta a preparação do material e a organização da protoboard; a 2.3 traz as etapas de montagem, da fixação do ESP32 ao cartão MicroSD; e a 2.4 descreve a conferência final antes de ligar o nó pela primeira vez.

> **Por que a montagem é em protoboard e sem caixa definitiva?** É uma decisão técnica da prova de conceito. O circuito mudou entre as Sprints, com a entrada do filtro do botão e dos sensores de temperatura e de vibração, e a protoboard permite trocar componentes sem solda, medir cada ponto com o multímetro e deixar a montagem visível para avaliação. Em troca, os contatos podem se soltar com vibração, e o circuito fica sem proteção contra poeira e água. Por isso, esta montagem serve para bancada e ensaios curtos. Para a implantação definitiva, use placa de circuito impresso (PCB) em caixa IP54, conforme a Seção 3.2.

As posições indicadas seguem a notação da protoboard: a **letra** é a fileira (de `a` a `j`) e o **número** é a coluna (de `1` a `60`); assim, `c13` é o furo da fileira `c` na coluna `13`. "Bloco superior" e "bloco inferior" são as duas áreas de furos da protoboard, separadas pelo barramento de alimentação central; cada bloco tem as próprias fileiras de `a` a `j`, divididas ao meio por uma canaleta. Por isso, o mesmo furo (por exemplo, `a52`) existe nos dois blocos, e cada posição indica o bloco a que pertence. Nas etapas, **GPIO** seguido de um número (por exemplo, **GPIO 34**) indica o pino da placa ESP32 marcado com esse número; os termos técnicos de cada etapa estão explicados na Tabela 1.4. O documento auxiliar `document/outros/esquema_pinagem_protoboard.md` reúne a pinagem furo a furo e as fotos de cada ligação, e o mapa interativo `document/outros/protoboard_mapa_interativo.html` permite visualizar cada subsistema na protoboard; os dois podem ser abertos em paralelo com este guia.

### 2.1. Cuidados elétricos antes de começar

O nó combina circuitos de baixa tensão (3,3 V e 5 V) com um sensor ligado à rede elétrica do prédio (127 V ou 220 V). Os cuidados abaixo valem para todas as etapas:

1. **Monte sempre com tudo desligado.** O cabo USB, a fonte de 5 V e o cabo de força do módulo de tensão só devem ser conectados na Seção 2.4, depois da conferência final. Encaixar ou retirar componentes com o circuito energizado pode causar curtos e danificar o ESP32.
2. **Nunca aplique mais de 3,6 V em um pino do ESP32** (RNF21). O ESP32 trabalha com 3,3 V; por isso, o sinal de 5 V do sensor de água passa por resistores que o reduzem (divisor resistivo) e o LCD, que funciona em 5 V, se liga ao ESP32 pela plaquinha que adapta 3,3 V e 5 V (conversor de nível lógico). Os sensores de temperatura e de vibração e o módulo MicroSD devem ser alimentados **apenas em 3,3 V**.
3. **Cuidado com a rede elétrica.** O módulo de tensão ZMPT101B recebe a tensão da tomada pelos bornes verdes. Os bornes e o cabo de força devem ser ligados com o cabo **fora da tomada**, com os parafusos bem apertados e sem fios desencapados aparentes. Com o cabo na tomada, não toque nos bornes nem na parte inferior da placa do módulo. Nos prédios, a ligação ao quadro elétrico deve ser feita por profissional habilitado, conforme a NR-10.
4. **Respeite a polaridade.** Os capacitores eletrolíticos têm uma faixa clara que indica a perna negativa, que vai para o lado do GND. Nos LEDs, a perna mais longa do LED de conectividade é o ânodo (positivo), enquanto a perna mais longa do LED RGB é o cátodo comum, que vai ao GND. Um capacitor invertido pode aquecer e estufar; um LED invertido apenas não acende.
5. **Use um único terra.** Todos os GNDs (ESP32, sensores, LCD, conversor de nível, MicroSD e fonte) devem estar interligados nos barramentos azuis da protoboard. Um sensor sem o GND comum gera leituras erradas ou ruído.
6. **Evite eletricidade estática.** Antes de manusear o ESP32 e os módulos, toque em uma superfície metálica aterrada e segure as placas pelas bordas, sem tocar nos pinos.
7. **Confira cada ligação antes de passar à etapa seguinte**, comparando-a com a Tabela 2.2. Jumpers encostados em pinos vizinhos são a causa mais comum de curto na protoboard.

### 2.2. Preparação do material e da protoboard

Antes de iniciar, separe todos os componentes da Tabela 1.1 e confira-os com as Figuras 1.1 a 1.6. Além deles, tenha à mão um **multímetro digital**, usado para medir as tensões dos barramentos na Seção 2.4, e, se possível, um alicate de bico para dobrar os terminais dos resistores e capacitores rente à protoboard.

Identifique os resistores pelas faixas de cor: o de **10 kΩ** tem as faixas marrom, preto e laranja, e o de **220 Ω**, vermelho, vermelho e marrom. Na dúvida, meça o valor com o multímetro antes de encaixar.

A protoboard utilizada tem barramentos de alimentação **contínuos da coluna 1 à 60**, sem interrupção no meio, o que dispensa pontes entre as metades do barramento. Os barramentos são distribuídos conforme a Tabela 2.1.

<div align="center">

**Tabela 2.1 - Distribuição dos barramentos de alimentação na protoboard**

</div>

| Barramento | Tensão | Alimentado por | Componentes que usam |
| :--- | :---: | :--- | :--- |
| Linha vermelha superior | +5 V | Pino `5V` do ESP32 (jumper de `e1`, bloco inferior) | Sensor de água YF-S201, LCD (lado HV do conversor de nível) |
| Linha vermelha central | +3,3 V | Pino `3V3` do ESP32 (jumper de `e19`, bloco inferior) | Malha do SCT-013-030, módulo de tensão, *pull-up* do botão, conversor de nível (lado LV), sensores de temperatura e de vibração |
| Linhas azuis superior e central | GND (0 V) | Pino `GND` do ESP32 (jumper de `f19`, bloco superior) | Todos os componentes |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base no esquema da bancada.</sup>
</div>

### 2.3. Etapas de montagem

A ordem das etapas foi escolhida para que os componentes fixos na protoboard sejam encaixados antes dos módulos externos ligados por jumpers macho-fêmea, o que evita que os fios atrapalhem o acesso aos furos. A Tabela 2.2 resume todas as ligações ao ESP32 e serve como lista de conferência ao final de cada etapa.

<div align="center">

**Tabela 2.2 - Resumo das ligações de cada componente ao ESP32**

</div>

| Etapa | Componente | Alimentação | Sinal no ESP32 | Furo de ligação | Condicionamento |
| :---: | :--- | :---: | :---: | :---: | :--- |
| 1 | ESP32 (barramentos) | - | `5V`, `3V3`, `GND` | `e1`, `e19` (inf.), `f19` (sup.) | - |
| 2 | Transformador de corrente SCT-013-030 | 3,3 V (malha) | GPIO 34 | `d15` (inf.) | Divisor 2 × 10 kΩ, capacitor de 10 µF e resistor de 220 Ω em série |
| 3 | Módulo de tensão ZMPT101B / LM358 | 3,3 V | GPIO 35 | `d14` (inf.) | Isolação do transformador do módulo |
| 4 | Sensor de fluxo YF-S201 | 5 V | GPIO 25 | `c11` (inf.) | Divisor 3 × 10 kΩ (5 V → 3,3 V) |
| 5 | Sensor de temperatura GY-BME/BMP280 | 3,3 V | GPIO 21 (SDA) e 22 (SCL) | `f14` e `f17` (sup.) | Barramento I²C compartilhado com o LCD |
| 6 | Sensor de vibração HW-072 | 3,3 V | GPIO 27 | `c9` (inf.) | - |
| 7 | Display LCD 16×2 I²C | 5 V | GPIO 21 (SDA) e 22 (SCL) | `g14` e `g17` (sup.) | Conversor de nível lógico 3,3 V ↔ 5 V |
| 8 | LED RGB | - | GPIO 4 (R), 16 (G) e 17 (B) | `h7`, `h8` e `g9` (sup.) | 3 resistores de 220 Ω |
| 8 | LED de conectividade | - | GPIO 26 | Coluna 10 (inf.) | Resistor de 220 Ω |
| 9 | Botão de troca de telas | 3,3 V (*pull-up*) | GPIO 32 | `c13` (inf.) | Filtro RC: 10 kΩ e 2,2 µF |
| 10 | Módulo leitor MicroSD | 3,3 V | GPIO 5 (CS), 18 (SCK), 19 (MISO) e 23 (MOSI) | `g10`, `g11`, `g12` e `g18` (sup.) | - |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base no firmware e no esquema da bancada.</sup>
</div>

#### Etapa 1: Posicionamento do ESP32 e ligação dos barramentos

1. Posicione o ESP32 sobre o barramento de alimentação central, entre os dois blocos, com o **conector micro-USB voltado para a coluna 1** e a **antena voltada para a coluna 19**.
2. Encaixe a fileira superior de pinos nos furos **`i1` a `i19`** do bloco superior e a fileira inferior nos furos **`b1` a `b19`** do bloco inferior. Pressione a placa por igual, pelas bordas, até que todos os pinos entrem por completo. Nessa posição, sobram três furos livres ao lado de cada pino (`f`, `g` e `h` em cima; `c`, `d` e `e` embaixo), que serão usados para as ligações dos sensores.
3. Ligue o pino `5V` à linha **+5 V superior** com um jumper a partir de `e1` (bloco inferior).
4. Ligue o pino `3V3` à linha **+3,3 V central** com um jumper a partir de `e19` (bloco inferior).
5. Ligue o pino `GND` às linhas **GND superior e central** com jumpers a partir de `f19` (bloco superior).

Os pinos `GPIO 0`, `GPIO 2`, `GPIO 12` e `GPIO 15`, que o ESP32 lê ao ligar, e os pinos ligados à memória interna da placa (`CLK`, `D0` a `D3` e `CMD`) **não devem receber nenhuma ligação**, porque atrapalham a partida ou a gravação do programa no ESP32. A Figura 2.1 mostra o ESP32 encaixado na posição correta.

<div align="center">

**Figura 2.1 - ESP32 encaixado nas colunas 1 a 19 da protoboard**

<img src="../assets/passo1_esp32_vista_superior.png" alt="Vista superior do ESP32-WROOM-32U encaixado nas colunas 1 a 19 da protoboard, com o conector micro-USB na coluna 1" width="55%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

#### Etapa 2: Malha de medição de corrente (SCT-013-030)

O sinal do SCT-013-030 oscila em torno de zero, mas o ESP32 só lê tensões positivas. Por isso, o sinal é levantado até o meio da faixa de leitura (1,65 V) por dois resistores iguais (divisor resistivo), montado no lado direito da protoboard (colunas 41 a 58):

1. Monte o divisor de 1,65 V com **dois resistores de 10 kΩ** em série entre a linha +3,3 V e a linha GND. O ponto de encontro dos dois resistores é o ponto médio de 1,65 V.
2. Encaixe o **capacitor de 10 µF** entre o ponto médio (perna positiva) e o GND (perna negativa, do lado da faixa clara). Ele estabiliza a referência de 1,65 V.
3. Encaixe o **conector jack P2** na protoboard e ligue o **fio verde** (terminal inferior do P2) ao ponto médio de 1,65 V.
4. Ligue o **fio azul** (terminal superior do P2) a um **resistor de 220 Ω** em série, que protege a entrada do ESP32.
5. Ligue a outra ponta do resistor de 220 Ω ao furo **`d15`** do bloco inferior (**GPIO 34**) com um jumper.
6. Encaixe o plugue P2 do SCT-013-030 no jack. **Não abrace ainda o condutor a ser medido**; isso é feito na instalação (Seção 3).

Os dois resistores do divisor devem ter o mesmo valor. Se um deles estiver fora do valor ou mal encaixado, o visor mostra um erro de energia na inicialização (`3.ERRO ENERGIA!`). A Figura 2.2 mostra a malha montada.

<div align="center">

**Figura 2.2 - Malha de medição de corrente com os resistores de 10 kΩ, o capacitor de 10 µF e o conector P2**

<img src="../assets/passo2_sct013_montagem_closeup.png" alt="Detalhe da malha do SCT-013 com dois resistores de 10 kΩ, capacitor de 10 µF com a faixa negativa no GND e fios verde e azul do jack P2" width="70%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

#### Etapa 3: Módulo de tensão (ZMPT101B / LM358)

O módulo de tensão tem um transformador que isola a rede elétrica do restante do circuito e entrega ao ESP32 um sinal de baixa tensão centrado em 1,65 V. Ligue os três pinos do módulo com jumpers macho-fêmea:

1. **`VCC`** à linha **+3,3 V central**. O módulo deve ser alimentado em 3,3 V, e não em 5 V, para que a saída não ultrapasse o limite do ESP32.
2. **`GND`** à linha **GND central**.
3. **`OUT`** ao furo **`d14`** do bloco inferior (**GPIO 35**), logo ao lado do GPIO 34.
4. Com o cabo de força **fora da tomada**, prenda os dois fios do cabo nos bornes verdes do módulo e aperte bem os parafusos. Posicione o módulo afastado dos jumpers e dos demais componentes, de modo que os bornes fiquem visíveis e não encostem em nada.

A Figura 2.3 mostra os pinos do módulo.

<div align="center">

**Figura 2.3 - Pinos `VCC`, `OUT` e `GND` do módulo de tensão ZMPT101B / LM358**

<img src="../assets/passo3_lm358_pinos_modulo.png" alt="Pinos VCC, OUT e GND do módulo de tensão AC com transformador ZMPT101B e amplificador LM358" width="45%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

#### Etapa 4: Sensor de fluxo de água (YF-S201)

O YF-S201 precisa de 5 V para funcionar e gera pulsos de 5 V a cada volta da turbina. Como o ESP32 aceita no máximo 3,6 V, o pulso passa por um divisor com três resistores de 10 kΩ, que o reduz para cerca de 3,3 V:

1. Ligue o **fio vermelho** do sensor à linha **+5 V superior** e o **fio preto** à linha **GND superior**.
2. Ligue o **fio amarelo** (pulso) ao furo `a52` do bloco superior.
3. Monte o divisor: um resistor de 10 kΩ entre o pulso e o ponto de saída (`e52` ↔ `f52`) e dois resistores de 10 kΩ em série entre o ponto de saída e o GND (`i52` ↔ `i50` e `j50` ↔ GND). A tensão no ponto de saída fica em 5 V × 20 kΩ / 30 kΩ ≈ 3,3 V.
4. Ligue o ponto de saída (`g52`) ao furo **`c11`** do bloco inferior (**GPIO 25**) com um jumper.

**Nunca ligue o fio amarelo diretamente ao ESP32.** Se o divisor for esquecido, o pino recebe 5 V e pode ser danificado de forma permanente. A Figura 2.4 mostra o divisor montado.

<div align="center">

**Figura 2.4 - Divisor resistivo que reduz o pulso do YF-S201 de 5 V para 3,3 V**

<img src="../assets/passo4_sensor_agua_divisor.png" alt="Divisor resistivo de três resistores de 10 kΩ na protoboard reduzindo o pulso do sensor de fluxo de água antes do ESP32" width="70%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

#### Etapa 5: Sensor de temperatura (GY-BME/BMP280)

O sensor de temperatura usa os mesmos dois fios de dados do LCD (barramento I²C). Como cada aparelho tem o seu próprio número de identificação (endereço, na Tabela 1.2.1), os dois podem dividir os mesmos fios. Ligue os quatro pinos do módulo com jumpers macho-fêmea:

1. **`VIN`** à linha **+3,3 V central** (coluna 20). **Não alimente o sensor em 5 V.**
2. **`GND`** à linha **GND central** (coluna 20).
3. **`SDA`** ao furo **`f14`** do bloco superior (**GPIO 21**).
4. **`SCL`** ao furo **`f17`** do bloco superior (**GPIO 22**).

O módulo usa o chip BMP280, que mede apenas temperatura; a umidade aparece como indisponível. Em uma versão futura com o BME280, que também mede umidade, a ligação é a mesma, e o programa do nó reconhece o novo chip automaticamente. Posicione o sensor longe do ESP32 e do regulador de tensão, que aquecem durante o funcionamento e alterariam a leitura.

#### Etapa 6: Sensor de vibração (HW-072)

Ligue os três pinos do módulo com jumpers macho-fêmea:

1. **`VCC`** à linha **+3,3 V central** (coluna 22).
2. **`GND`** à linha **GND central** (coluna 22).
3. **`DO`** (saída digital) ao furo **`c9`** do bloco inferior (**GPIO 27**).

O módulo deve ser alimentado em 3,3 V, para que o sinal de saída também fique em 3,3 V. O parafuso de ajuste azul do módulo (potenciômetro) regula a sensibilidade; na montagem de bancada, mantenha-o na posição de fábrica. A Figura 2.5 mostra o sensor de vibração ligado ao ESP32, com os dois LEDs do módulo acesos; a ligação do sensor de temperatura aparece na Figura 1.6.

<div align="center">

**Figura 2.5 - Sensor de vibração HW-072 ligado ao GPIO 27 por jumpers macho-fêmea**

<img src="../assets/manual/passo10_hw072_vibracao.jpg" alt="Módulo de vibração HW-072 sobre a mesa, ligado à protoboard do nó por três jumpers, com o LED de alimentação e o LED de disparo acesos" width="70%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

#### Etapa 7: Display LCD 16×2 com interface I²C

O LCD funciona em 5 V, mas os pinos de dados do ESP32 trabalham em 3,3 V. A plaquinha que adapta as tensões (**conversor de nível lógico**) fica entre os dois e ajusta os sinais nos dois sentidos:

1. Encaixe o conversor de nível na protoboard.
2. Alimente o **lado HV** (alta tensão) do conversor com a linha **+5 V** e o GND; alimente o **lado LV** (baixa tensão) com a linha **+3,3 V** e o GND. Confira as letras impressas na plaquinha (serigrafia): inverter HV e LV expõe o ESP32 a 5 V.
3. Ligue o **`VCC`** do LCD à linha **+5 V** e o **`GND`** do LCD à linha GND, com jumpers macho-fêmea.
4. Ligue o **`SDA`** e o **`SCL`** do LCD a dois canais do **lado HV** do conversor.
5. Ligue os canais correspondentes do **lado LV** aos furos **`g14`** (**GPIO 21**, SDA) e **`g17`** (**GPIO 22**, SCL) do bloco superior.

Se, depois de ligado, o LCD acender sem mostrar caracteres, ajuste o contraste girando o parafuso de ajuste azul (potenciômetro) da plaquinha presa atrás do display. A Figura 2.6 mostra os pinos do adaptador I²C.

<div align="center">

**Figura 2.6 - Pinos `GND`, `VCC`, `SDA` e `SCL` do adaptador I²C do LCD**

<img src="../assets/passo7_lcd_pinos_modulo.png" alt="Pinos GND, VCC, SDA e SCL no adaptador I2C soldado atrás do display LCD 16x2" width="45%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

#### Etapa 8: LED RGB e LED de conectividade

**LED RGB (severidade das medições):**

1. Encaixe o LED RGB nos furos `a35` a `a38` do bloco superior, com a **perna mais longa (cátodo comum) em `a37`**. As demais ficam assim: vermelho (R) em `a38`, verde (G) em `a36` e azul (B) em `a35`.
2. Ligue o cátodo comum (coluna 37) à linha **GND**.
3. Encaixe um **resistor de 220 Ω** em cada cor, atravessando a canaleta: `b38` ↔ `f38`, `b36` ↔ `f36` e `b35` ↔ `f35`.
4. Ligue a saída de cada resistor ao ESP32: vermelho de `h38` a `h7` (**GPIO 4**), verde de `g36` a `h8` (**GPIO 16**) e azul de `g35` a `g9` (**GPIO 17**).

**LED vermelho de conectividade:**

1. Encaixe o LED com a **perna longa (ânodo) em `b34`** e a perna curta (cátodo) em `b32`, no bloco inferior.
2. Ligue o cátodo (coluna 32) à linha **GND central**.
3. Encaixe o **resistor de 220 Ω** entre `c37` e `d34`.
4. Ligue a coluna 10 do bloco inferior (abaixo do pino **GPIO 26**) a `e37` com um jumper.

Os resistores de 220 Ω limitam a corrente de cada LED a cerca de 6 mA a 10 mA, dentro do que os pinos do ESP32 suportam. **Não ligue um LED sem resistor**: a corrente excessiva queima o LED e pode danificar o pino. A Figura 2.7 mostra o LED RGB e seus resistores.

<div align="center">

**Figura 2.7 - LED RGB com os três resistores de 220 Ω**

<img src="../assets/passo6_led_rgb_resistores.png" alt="Vista superior do LED RGB com três resistores de 220 ohms e jumpers vermelho, verde e azul" width="65%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

#### Etapa 9: Botão de troca de telas com *debounce* RC

Ao ser pressionado, o contato metálico de um botão vibra por alguns milissegundos e gera vários pulsos, o que faria o LCD pular mais de uma tela por toque. Um resistor e um capacitor ligados juntos (filtro RC) absorvem essa vibração. Monte o botão e o filtro na coluna 26 do bloco inferior:

1. Encaixe o **botão tátil** sobre a canaleta do bloco inferior, com um par de terminais nas colunas 28 (esquerda) e outro na coluna 26 (direita), ocupando os furos `e28`/`f28` e `e26`/`f26`.
2. Ligue o terminal esquerdo (`a28`) à linha **GND central**.
3. Encaixe o **resistor de 10 kΩ** de `a26` até a linha **+3,3 V central**. Ele mantém o pino em 3,3 V com o botão solto (*pull-up*).
4. Encaixe o **capacitor de 2,2 µF** com a **perna positiva em `c26`** e a perna negativa em `c30`, e ligue a coluna 30 à linha **GND central**.
5. Ligue `d26` ao furo **`c13`** do bloco inferior (**GPIO 32**) com um jumper.

Com esse resistor e esse capacitor, o botão demora alguns centésimos de segundo para voltar ao normal depois de solto: tempo maior que a tremida do contato e curto demais para o usuário perceber atraso. O ESP32 não tem esse resistor ligado por dentro neste pino; por isso, **o resistor de 10 kΩ é obrigatório**. Sem ele, o pino fica sem referência e o nó pode trocar de tela sozinho. A Figura 2.8 mostra o botão com o filtro RC e o LED de conectividade.

<div align="center">

**Figura 2.8 - Botão com o filtro RC na coluna 26 e LED de conectividade nas colunas 32 a 37**

<img src="../assets/evidencias/debounce-rc-led-conectividade-vista-superior.jpg" alt="Vista superior da protoboard com o botão tátil, o resistor de 10 kΩ e o capacitor de 2,2 µF do filtro RC e o LED vermelho de conectividade com seu resistor" width="70%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

#### Etapa 10: Módulo leitor e cartão MicroSD

1. Ligue os seis pinos do módulo com jumpers macho-fêmea, conforme a Tabela 2.3.
2. Antes de inserir o cartão, formate-o em **FAT32** no computador. A montagem foi validada com um cartão microSDHC de 32 GB; cartões maiores costumam vir de fábrica em exFAT e precisam ser reformatados em FAT32 antes do uso.
3. Insira o cartão no slot com os contatos dourados voltados para a placa do módulo, até ouvir o clique da trava. **Só insira ou retire o cartão com o nó desligado**, para não corromper o arquivo de dados.

<div align="center">

**Tabela 2.3 - Ligação do módulo leitor MicroSD ao ESP32**

</div>

| Pino do módulo | Destino | Furo na protoboard |
| :--- | :--- | :---: |
| `3V3` | Pino `3V3` do ESP32 | `c19` (inf.) |
| `GND` | Pino `GND` do ESP32 | `g13` (sup.) |
| `CS` | GPIO 5 | `g10` (sup.) |
| `CLK` (SCK) | GPIO 18 | `g11` (sup.) |
| `MISO` | GPIO 19 | `g12` (sup.) |
| `MOSI` | GPIO 23 | `g18` (sup.) |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base no firmware do protótipo físico.</sup>
</div>

Ligue o módulo **ao pino `3V3`**, e não ao pino `5V`: o módulo utilizado é alimentado diretamente em 3,3 V. A Figura 2.9 apresenta a montagem completa, com todos os componentes das etapas 1 a 10.

<div align="center">

**Figura 2.9 - Vista geral da montagem completa do nó na protoboard**

<img src="../assets/manual/montagem_geral_sprint4.jpg" alt="Vista geral da bancada com o ESP32, display LCD 16x2 aceso, LED RGB verde, sensor de água YF-S201, sensor de vibração HW-072 e sensor de temperatura BMP280" width="75%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

### 2.4. Conferência final e primeira energização

Antes de ligar o nó pela primeira vez, siga a sequência abaixo. Ela energiza primeiro a parte de baixa tensão e só depois o sensor ligado à rede elétrica, de modo que um erro de montagem seja encontrado sem risco.

1. **Inspeção visual.** Com tudo desligado, percorra a Tabela 2.2 e confira cada ligação. Verifique se não há jumpers ou terminais de componentes encostados entre si, principalmente ao redor dos pinos do ESP32, e se os capacitores estão com a faixa negativa voltada para o GND.
2. **Teste de curto.** Com o multímetro na escala de continuidade, encoste as pontas na linha +5 V e na linha GND e, depois, na linha +3,3 V e na linha GND. O multímetro **não deve apitar**. Se apitar, há um curto: localize-o antes de prosseguir.
3. **Primeira energização, só em baixa tensão.** Com o cabo de força do módulo de tensão **fora da tomada**, conecte o cabo USB ao ESP32 (pelo computador ou pela fonte de 5 V / 2 A). Se algum componente esquentar, apresentar cheiro de queimado ou se o LED de alimentação do ESP32 não acender, desconecte o cabo imediatamente e revise a montagem.
4. **Medição das tensões.** Com o multímetro na escala de tensão contínua, meça entre cada barramento e o GND. A linha +5 V deve marcar entre 4,7 V e 5,2 V e a linha +3,3 V, entre 3,2 V e 3,4 V. Meça também o ponto médio da malha do SCT-013-030, que deve ficar perto de 1,65 V.
5. **Autodiagnóstico do firmware.** Com o programa gravado (*firmware*, Seção 4), o nó executa uma sequência de verificações no LCD na inicialização. Cada tela avança sozinha em 2 s, e um toque no botão adianta; para ler com calma, use o modo diagnóstico (Seção 5.1.1). Os itens são: cartão MicroSD (`1.Cartao SD: OK!`), sensor de água (`2.Agua YF-S201`), sensores de energia (`3.SCT+LM358: OK!`) e Wi-Fi (`4.WiFi Validado!`). Se aparecer `1.SD: NAO DETECT` ou `3.ERRO ENERGIA!`, desligue o nó e revise as ligações da Etapa 10 ou das Etapas 2 e 3, respectivamente. Com `4.WiFi: SEM REDE`, não desligue o nó: ele continua tentando conectar (Seção 5.1.1). A tela de mensagens da Arduino IDE (Monitor Serial, em 115200 baud) informa também se o sensor de temperatura foi encontrado.
6. **Sensores de temperatura e de vibração.** Depois do autodiagnóstico, toque no botão até chegar à tela de ambiente do LCD. A linha de cima mostra a temperatura e a umidade, que aparece sempre como `--.-%`, porque o protótipo não a mede (por exemplo, `T:27.6C U:--.-%`), e a de baixo, o estado da vibração (por exemplo, `Vib:NORM  0.0Hz`). Toque levemente o HW-072: o estado deve mudar para `LEVE` ou `ALTA`. Se a temperatura aparecer como `--.-C` ou a vibração como `Vib:ERRO (P27)!`, desligue o nó e revise as Etapas 5 e 6.
7. **Conexão à rede elétrica.** Só depois que todos os itens anteriores estiverem corretos, conecte o cabo de força do módulo de tensão à tomada, sem tocar nos bornes. Na tela de energia do LCD, os traços `---V` e `---W` devem dar lugar à tensão medida (perto de `127V` ou `220V`, conforme o local) e à potência. Os traços indicam que nenhuma tensão está sendo medida: se continuarem, confira se a tomada tem energia. O nó nunca mostra uma tensão estimada.

Com a montagem conferida, o nó está pronto para ser configurado (Seção 4) e instalado no local definitivo (Seção 3). As mensagens de erro do LCD e suas causas mais prováveis estão na Tabela 5.3, e os demais problemas, na Seção 7.

---

## 3. Guia de Instalação

Esta seção orienta o técnico de *facilities* a levar o nó, já montado (Seção 2) e configurado com a rede Wi-Fi do prédio e as credenciais do broker (Seção 4), até o local definitivo, junto ao ativo monitorado: casa de máquinas, quadro elétrico, bomba, motor ou trecho de tubulação. A subseção 3.1 lista os pré-requisitos que o local precisa atender; a 3.2 descreve a escolha do ponto e a fixação do nó; a 3.3 explica como acoplar cada sensor ao ativo; a 3.4 reúne as regras de segurança elétrica e mecânica; a 3.5 descreve a energização do nó no local; e a 3.6 traz o checklist que confirma, no próprio local, se a instalação foi bem-sucedida. A montagem eletrônica na protoboard não é repetida aqui: se alguma ligação se soltar no transporte, refaça-a conforme a Tabela 2.2 antes de prosseguir.

### 3.1. Pré-requisitos do local

Antes de levar o nó a campo, confirme com o responsável pelo edifício que o local atende a todos os itens da Tabela 3.1. Se um item não for atendido, resolva a pendência antes da instalação: um nó instalado sem energia estável, sem sinal ou exposto à umidade gera leituras indisponíveis e pode ser danificado.

<div align="center">

**Tabela 3.1 - Pré-requisitos do local de instalação**

</div>

| Pré-requisito | Exigência | Como verificar |
| :--- | :--- | :--- |
| **Ponto de energia de 5 V** | Tomada de 127 V ou 220 V a até 1,5 m do ponto do nó, para a fonte de 5 V / 2 A com saída micro-USB (mínimo de 5 V / 1 A, RNF24). O módulo de tensão usa uma segunda tomada, de preferência do mesmo circuito do condutor medido pelo SCT-013-030 (Seção 3.3.2); um adaptador de duas saídas atende aos dois. | Conferir a tensão da tomada com o multímetro e se ela não é comandada por interruptor ou temporizador, que desligariam o nó. |
| **Cobertura Wi-Fi** | Rede de 2,4 GHz com RSSI de −85 dBm ou mais no ponto exato do nó; o ideal é −67 dBm ou mais (Tabela 1.2.2 e RNF22). A rede deve liberar as portas 8883 (broker) e 123 (NTP) e não pode exigir login por página web (*captive portal*). | Seguir o procedimento da Seção 1.2.3 **antes de fixar o nó** e registrar o RSSI medido. |
| **Proteção contra umidade** | O ponto do nó não pode ter gotejamento, respingos, condensação ou risco de alagamento. O protótipo não tem caixa de proteção própria (a protoboard e o ESP32 ficam expostos); por isso, deve ser abrigado em uma caixa plástica com tampa, acima do nível do piso e longe de ralos, registros e conexões hidráulicas. Na implantação definitiva, a exigência passa a ser a caixa IP54 (Seção 3.2). | Inspecionar o teto, as paredes e a tubulação acima do ponto e procurar manchas de infiltração e marcas de água no piso. |
| **Temperatura e ventilação** | Ambiente sem exposição direta ao sol e afastado de saídas de ar quente, caldeiras e superfícies aquecidas, dentro da faixa de operação dos componentes (−40 °C a 85 °C para o ESP32 e o BMP280). | Medir a temperatura do local com a tela de ambiente do LCD ou com um termômetro. |
| **Proximidade do ativo** | O nó deve ficar ao lado do ativo, porque os sensores se ligam à protoboard por cabos curtos: os jumpers dos sensores de temperatura e de vibração têm 20 cm, e os cabos do YF-S201 e do SCT-013-030 são os de fábrica. Extensões de cabo não foram validadas no protótipo. | Medir a distância entre o ponto do nó e cada ponto de acoplamento dos sensores (Seção 3.3). |
| **Autorização e equipe** | Autorização do responsável pelo edifício. A abertura do quadro elétrico deve ser feita por profissional habilitado, conforme a NR-10, e o corte da tubulação para o sensor de água, por encanador, com o registro fechado. | Agendar a instalação com o responsável e confirmar a presença dos profissionais necessários. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base nos requisitos RNF22 e RNF24 e nas Seções 1.1 e 1.2 deste manual.</sup>
</div>

Leve também para o local: o nó montado e configurado, a fonte de 5 V / 2 A e o cabo micro-USB, o cabo de força do módulo de tensão, uma caixa plástica com tampa para abrigar a protoboard, abraçadeiras de *nylon*, fita dupla face de alta fixação ou parafusos com buchas, fita veda-rosca e dois adaptadores de rosca de 1/2" para o sensor de água, o multímetro, etiquetas de identificação e um celular ou *notebook* com acesso ao painel web.

### 3.2. Escolha do ponto e fixação do nó

1. **Defina o ativo e os pontos de medição.** Com o responsável pelo edifício, identifique o circuito elétrico (disjuntor) que alimenta o ativo, o trecho de tubulação de água a monitorar e o equipamento (motor ou bomba) cuja vibração e cujo ambiente serão acompanhados.
2. **Escolha o ponto do nó.** Ele deve ficar ao lado do ativo, a uma distância que os cabos dos sensores alcancem sem ficar esticados, em uma superfície fixa (parede, coluna ou estrutura do quadro), **e não sobre o próprio equipamento**: a vibração do motor ou da bomba soltaria os componentes e os jumpers da protoboard. Prefira um ponto de fácil acesso, para que o LCD possa ser lido e o botão de troca de telas, acionado sem ferramentas.
3. **Verifique o sinal Wi-Fi no ponto escolhido** (Seção 1.2.3 e RNF22). Energize o nó provisoriamente nesse ponto, abra a tela de Wi-Fi do LCD, aguarde cerca de 1 min e registre o RSSI. **Abaixo de −85 dBm, não instale o nó**: escolha outro ponto ou solicite a instalação de um ponto de acesso ou repetidor e repita a medição. Entre −68 e −85 dBm, a instalação é permitida, mas o ponto deve ser registrado como de sinal instável. Confira também se o LED de conectividade fica aceso, o que indica que o nó alcança o broker. Depois da medição, desligue o nó.
4. **Fixe a caixa do nó.** Coloque a protoboard dentro da caixa plástica, presa ao fundo com fita dupla face, e fixe a caixa à superfície com parafusos e buchas ou com fita dupla face de alta fixação. A caixa deve ficar firme, nivelada e com a tampa fechando sem pressionar os componentes. Faça as passagens dos cabos na parte de baixo da caixa, para que a água que escorrer pelos cabos não entre nela.
5. **Organize os cabos.** Prenda os cabos com abraçadeiras ao longo do trajeto, sem tensioná-los, longe de superfícies quentes, de partes móveis (eixos, polias e correias) e de passagens de pessoas. Deixe uma pequena folga junto a cada sensor, para que um puxão no cabo não arranque o jumper da protoboard.
6. **Identifique o nó.** Cole na tampa da caixa uma etiqueta com o identificador do nó (por exemplo, `ESP32-T26-G05`), a propriedade, o local e a data da instalação, para que a equipe de manutenção o reconheça em campo e no painel web.

**Encapsulamento na implantação definitiva.** A caixa plástica do passo 4 atende a ensaios com o protótipo. Um nó que vai ficar instalado em casa de máquinas deve seguir estas orientações, que ainda não foram ensaiadas pelo grupo:

* **Placa no lugar da protoboard:** solde os componentes em uma placa de circuito impresso (PCB) e encaixe o ESP32 em soquete, para trocá-lo sem solda. Mantenha os pinos da Tabela 1.3, e o programa do nó continua o mesmo.
* **Caixa fechada com grau IP54:** esse grau indica proteção contra poeira e respingos de água. Confirme o grau com o fabricante antes da compra; a caixa orçada no projeto (Patola PB-115, de 50 × 112 × 160 mm) ainda depende dessa confirmação. Cada furo feito na caixa precisa ser vedado, ou o grau se perde.
* **Entrada dos cabos:** use prensa-cabos na parte de baixo da caixa e bornes com parafuso no lugar dos jumpers.
* **Rede elétrica separada:** fixe o módulo de tensão longe do ESP32, com uma barreira isolante entre a parte de 127 V / 220 V e a de baixa tensão. A ligação deve ser feita por eletricista, conforme a NBR 5410 e a NR-10.
* **O que fica do lado de fora:** o sensor de temperatura mede o ar do ambiente e fica fora da caixa (Seção 3.3.4). Em caixa metálica, a antena também precisa ficar fora, porque o metal bloqueia o Wi-Fi.
* **Visor, LEDs e botão:** prefira tampa transparente ou janela vedada e botão próprio para painel, para que o técnico use o nó sem abrir a caixa.

### 3.3. Acoplamento dos sensores no ativo

Acople todos os sensores com o nó **desligado** e com o cabo de força do módulo de tensão **fora da tomada**. A Tabela 3.2 resume onde instalar cada sensor e como prendê-lo; os cuidados específicos de cada um estão nas subseções seguintes.

<div align="center">

**Tabela 3.2 - Resumo do acoplamento dos sensores no ativo**

</div>

| Sensor | Grandeza | Onde instalar | Como fixar | Tipo de instalação |
| :--- | :--- | :--- | :--- | :--- |
| Transformador de corrente SCT-013-030 | Corrente (A) | Em volta de **um único condutor** (fase) do circuito do ativo, no quadro elétrico | Garra do próprio sensor, fechada até a trava | Não invasiva: não exige cortar o condutor |
| Módulo de tensão ZMPT101B / LM358 | Tensão (V) | Tomada do mesmo circuito ou da mesma fase do condutor medido | Cabo de força com plugue | Não invasiva |
| Sensor de fluxo YF-S201 | Vazão (L/min) e volume (L) | Trecho de tubulação de água de 1/2" que abastece o ativo | Conexões roscadas de 1/2" com fita veda-rosca | **Invasiva**: exige fechar o registro e abrir a tubulação |
| Sensor de temperatura GY-BME/BMP280 | Temperatura (°C) | Ar do ambiente do ativo, fora da caixa do nó | Abraçadeira ou fita dupla face em suporte fixo | Não invasiva |
| Sensor de vibração HW-072 | Vibração (pulsos por segundo) | Parte fixa da carcaça do motor ou da bomba | Abraçadeira ou fita dupla face de alta fixação, rente à carcaça | Não invasiva |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base nas especificações da Tabela 1.1 e no esquema da bancada.</sup>
</div>

#### 3.3.1. Sensor de corrente (SCT-013-030)

O SCT-013-030 mede a corrente sem contato elétrico com o circuito: ele abraça o fio e mede o campo magnético criado pela corrente que passa por ele. Por isso, não é preciso cortar nem desconectar o condutor. Mesmo assim, o quadro elétrico tem partes energizadas expostas: ele **só deve ser aberto por profissional habilitado, conforme a NR-10**, e o sensor deve ser acoplado com o disjuntor do circuito **desligado**, o mesmo cuidado exigido para retirá-lo (Seção 6.1).

1. Com o profissional habilitado, identifique no quadro o disjuntor do circuito que alimenta o ativo e desligue-o. O sensor mede até **30 A**; em circuitos com corrente maior, a leitura satura e fica abaixo do valor real.
2. Localize o **condutor fase** que sai desse disjuntor. Abra a garra do sensor e envolva **somente esse condutor**. Nunca abrace o cabo inteiro (fase e neutro juntos): as correntes de ida e de volta se anulam, e o sensor indica perto de 0 A mesmo com o ativo ligado.
3. Feche a garra até ouvir o clique da trava. Uma garra mal fechada reduz a leitura.
4. Passe o cabo do sensor para fora do quadro por uma abertura existente, sem prendê-lo na porta ou na tampa, e leve o plugue P2 até o jack da protoboard (Etapa 2 da Seção 2.3). Feche o quadro e só então religue o disjuntor.

#### 3.3.2. Sensor de tensão (ZMPT101B / LM358)

O módulo de tensão mede a tensão da tomada em que o cabo de força está ligado. Como a potência aparente é calculada multiplicando a tensão pela corrente, use uma tomada do **mesmo circuito ou da mesma fase** do condutor abraçado pelo SCT-013-030; o eletricista responsável pode indicar a tomada adequada.

1. Confira se os fios do cabo de força estão firmes nos bornes verdes do módulo e se não há cobre aparente (Etapa 3 da Seção 2.3).
2. Mantenha o módulo dentro da caixa do nó, com os bornes afastados dos jumpers e da tampa.
3. **Só conecte o plugue à tomada na energização (Seção 3.5)**. Nunca ligue os bornes do módulo diretamente aos barramentos do quadro elétrico.

#### 3.3.3. Sensor de fluxo de água (YF-S201)

Ao contrário dos demais, o YF-S201 é instalado **dentro da tubulação**: a água passa pelo sensor e gira uma turbina, que gera pulsos proporcionais à vazão. A instalação exige abrir a tubulação e deve ser feita por encanador ou técnico de manutenção hidráulica.

1. Escolha um trecho de tubulação de **1/2"** que abasteça somente o ativo ou a área a monitorar, depois do registro que o isola. O sensor mede de **1 a 30 L/min** e suporta pressão de até **1,75 MPa**<sup>[1](#ref-i1)</sup>; abaixo de 1 L/min, a turbina pode não girar.
2. Feche o registro, abra uma torneira depois dele para aliviar a pressão e aguarde a tubulação esvaziar.
3. Prepare o trecho com os adaptadores de rosca de 1/2" e aplique fita veda-rosca nas roscas, no sentido do aperto.
4. Instale o sensor com a **seta do corpo apontando no sentido do fluxo da água**; invertido, ele mede errado ou não gera pulsos. Sempre que possível, deixe um trecho reto de tubo antes e depois do sensor, sem curvas ou registros colados a ele, para que a turbina receba um fluxo uniforme.
5. Aperte as conexões com a mão e complete com a ferramenta, sem forçar o corpo plástico do sensor.
6. Abra o registro devagar e observe as conexões por 5 min. Se houver gotejamento, feche o registro e refaça a vedação. Seque o sensor e a tubulação antes de ligar os fios.
7. Passe o cabo do sensor por um trajeto que não fique abaixo das conexões hidráulicas, para que um eventual vazamento não escorra até a caixa do nó, e ligue-o à protoboard (Etapa 4 da Seção 2.3).

#### 3.3.4. Sensor de temperatura (GY-BME/BMP280)

O sensor deve medir o ar do ambiente do ativo, e não o calor gerado pelo próprio nó:

1. Posicione o sensor **fora da caixa do nó**, preso a um suporte fixo com abraçadeira ou fita dupla face, até onde os jumpers de 20 cm alcançam.
2. Mantenha-o longe do ESP32 e do regulador de tensão, que aquecem durante o funcionamento, e de saídas de ar quente, motores e tubulações aquecidas.
3. Não o exponha ao sol direto nem a respingos de água. O chip fica exposto na placa do módulo, e a água sobre ele causa leituras erradas e corrosão.

#### 3.3.5. Sensor de vibração (HW-072)

O HW-072 só detecta a vibração que chega até ele; por isso, deve ficar **preso rigidamente à carcaça do equipamento**, sem folga:

1. Com o equipamento **desligado e bloqueado** contra religamento (Seção 3.4), escolha uma parte **fixa** da carcaça do motor ou da bomba, como a base ou um pé de fixação, que costuma ser também o ponto menos quente. **Nunca** o prenda em eixos, polias, correias, ventoinhas ou outras partes que giram.
2. Prenda o módulo com abraçadeira ou fita dupla face de alta fixação, rente à carcaça. Um sensor solto, ou preso com espuma macia, amortece a vibração e indica `NORM` mesmo com o equipamento vibrando.
3. Prenda os jumpers à carcaça com uma abraçadeira, deixando uma pequena folga antes do módulo, para que a vibração não os solte dos pinos.
4. Na energização (Seção 3.5), confira a tela de ambiente do LCD com o equipamento **parado**: o estado deve ser `NORM`. Se aparecer `LEVE` ou `ALTA` com o equipamento parado, o sensor está captando vibrações do entorno; gire aos poucos o potenciômetro azul do módulo até a tela voltar a `NORM`.

### 3.4. Segurança elétrica e mecânica

O nó funciona em baixa tensão (3,3 V e 5 V), mas a instalação envolve dois pontos ligados à rede elétrica do prédio: o **módulo de tensão ZMPT101B**, cujo cabo de força vai à tomada, e o **quadro elétrico** onde o SCT-013-030 é acoplado. Além disso, o sensor de vibração é preso a equipamentos com partes que giram. As regras abaixo valem durante toda a instalação e repetem os cuidados da Seção 2.1 e da Seção 6.1.

> **⚠️ PERIGO - REDE ELÉTRICA DE 127 V / 220 V: RISCO DE CHOQUE ELÉTRICO**
>
> * **Nunca toque nos bornes verdes nem na parte de baixo da placa do módulo de tensão enquanto o cabo de força estiver na tomada.** Para qualquer ajuste no módulo, retire **primeiro** o plugue da tomada.
> * **O cabo de força é o último item a ser ligado e o primeiro a ser desligado.** Ligue-o somente depois de fixar a caixa e acoplar todos os sensores; antes de abrir a caixa ou mexer em qualquer ligação, retire-o da tomada e desconecte a fonte de 5 V e o cabo USB (Seção 6.1).
> * **O quadro elétrico só pode ser aberto por profissional habilitado, conforme a NR-10**, e o SCT-013-030 deve ser acoplado e retirado com o disjuntor do circuito desligado (Seção 3.3.1 e Seção 6.1).
> * **Nunca ligue o módulo de tensão diretamente aos barramentos do quadro** nem use cabo de força com isolamento danificado, emendas expostas ou cobre aparente nos bornes.
> * **Não trabalhe com as mãos molhadas, sobre piso molhado ou com água gotejando sobre o ponto do nó.** Se houver vazamento durante a instalação do YF-S201, retire o cabo de força da tomada e desligue a fonte antes de secar o local.

Além do quadro em destaque, siga estes cuidados:

1. **Garra de corrente.** O SCT-013-030 tem resistor de carga interno e entrega no máximo 1 V; por isso, desconectar o plugue P2 com a garra fechada no condutor não oferece risco. Isso **não vale para outros modelos** da linha SCT-013 sem resistor interno (como o SCT-013-000), que geram tensão perigosa com o plugue desconectado: não substitua o sensor por outro modelo sem revisar a montagem.
2. **Equipamentos com partes móveis.** Antes de prender o HW-072 ou de passar cabos perto de um motor ou bomba, peça ao responsável pela manutenção que desligue o equipamento e o bloqueie contra religamento, com cadeado ou etiqueta de aviso no comando. Mantenha cabos, abraçadeiras e mãos longe de eixos, polias, correias e ventoinhas, e não use roupas largas ou adornos perto delas.
3. **Superfícies quentes.** Carcaças de motores, bombas e tubulações de água quente podem causar queimaduras. Toque-as com cuidado antes de fixar sensores ou cabos e prefira os pontos menos quentes indicados na Seção 3.3.5.
4. **Fixação firme.** A caixa do nó, os cabos e os sensores devem ficar presos de modo que não caiam sobre o equipamento nem sejam puxados por quem passa no local; um cabo de força tracionado pode soltar os fios dos bornes do módulo de tensão.
5. **Em caso de anormalidade** (cheiro de queimado, fumaça, aquecimento de algum componente, faíscas ou estalos), retire o cabo de força da tomada e a fonte de 5 V **sem tocar no circuito**, afaste-se e comunique o responsável pelo edifício. Não religue o nó antes de revisar a montagem (Seção 2.4).

### 3.5. Energização no local

Com o nó fixado e todos os sensores acoplados, energize-o na mesma ordem usada na bancada (Seção 2.4): primeiro a baixa tensão e, só depois, o sensor ligado à rede elétrica, observando os cuidados da Seção 3.4.

1. Confira visualmente se nenhum jumper se soltou no transporte ou na fixação (Tabela 2.2).
2. Ligue a fonte de 5 V à tomada e conecte o cabo micro-USB ao ESP32. Acompanhe o autodiagnóstico no LCD (Seção 2.4, passo 5).
3. Conecte o cabo de força do módulo de tensão à tomada escolhida na Seção 3.3.2, sem tocar nos bornes, e feche a tampa da caixa.
4. Peça ao responsável pela manutenção que libere e religue o equipamento monitorado.
5. Preencha o checklist da Tabela 3.3 (Seção 3.6).

### 3.6. Checklist pós-instalação

O checklist da Tabela 3.3 confirma, **no próprio local e sem ferramentas além do LCD, dos LEDs e do painel web**, se a instalação foi bem-sucedida. Percorra as telas do LCD tocando no botão de troca de telas e marque cada item. A instalação só deve ser considerada concluída quando todos os itens estiverem conforme; se algum falhar, siga a ação indicada e repita o item. Guarde o checklist preenchido, com o identificador do nó, o local, a data, o RSSI medido e o nome do técnico, como registro da instalação (RNF22).

<div align="center">

**Tabela 3.3 - Checklist de validação pós-instalação**

</div>

| # | Item | O que observar | Resultado esperado | Se não estiver conforme |
| :---: | :--- | :--- | :--- | :--- |
| 1 | Segurança | Caixa do nó, cabos e bornes do módulo de tensão | Caixa fechada e firme; cabos presos e sem tensão; nenhum cobre aparente; quadro elétrico fechado | Retire o cabo de força da tomada e corrija antes de seguir (Seção 3.4). |
| 2 | Alimentação | LED de alimentação do ESP32 e LCD | LED da placa aceso e LCD com caracteres legíveis | Confira a fonte, o cabo micro-USB e a tomada; se o LCD acender sem caracteres, ajuste o contraste (Etapa 7 da Seção 2.3). |
| 3 | Autodiagnóstico | Telas de inicialização do LCD | `1.Cartao SD: OK!`, `3.SCT+LM358: OK!` e `4.WiFi Validado!` | `1.SD: NAO DETECT` ou `3.ERRO ENERGIA!`: desligue o nó e revise as ligações indicadas na Seção 2.4, passo 5. `4.WiFi: SEM REDE`: **não desligue o nó**; ele entra sozinho no uso normal e continua tentando conectar. Aguarde cerca de 1 min e confira o item 4 (Seção 5.1.1). Revise a rede e a senha (Seção 4.3) só se aparecer `4.WiFi SEM SSID` ou se o nó continuar sem rede. |
| 4 | Conectividade | LED de conectividade (vermelho) | **Aceso** fixo | **Piscando:** a rede bloqueia o broker (porta 8883); **apagado:** sem Wi-Fi. Revise a Seção 1.2.3. |
| 5 | Sinal Wi-Fi | Tela de Wi-Fi do LCD | `WiFi:Estv` ou `WiFi:Inst`, com RSSI de −85 dBm ou mais, e `MQTT:OK` na linha de baixo | Com `WiFi:Crit` ou `WiFi Desconect.`, não deixe o nó no ponto (Seção 3.2, passo 3). |
| 6 | Energia | Tela de energia do LCD, com o equipamento ligado | Tensão medida perto da nominal da tomada (`127V` ou `220V`) e corrente maior que zero | `---V` e `---W`: nenhuma tensão medida; confira se o cabo de força está na tomada e se ela tem energia. Corrente perto de 0 A: confira se a garra abraça só a fase e está travada (Seção 3.3.1). `ALERTA SCT CLIP!`: plugue P2 mal encaixado ou corrente acima de 30 A. `ERRO P35`: revise o módulo de tensão. |
| 7 | Água | Tela de água do LCD, com uma torneira aberta e depois fechada | Vazão maior que zero com a torneira aberta, voltando a zero quando ela é fechada | Sem vazão: confira a seta do YF-S201 e o registro (Seção 3.3.3). `ERRO AGUA (P25)!`: fio solto no sensor. |
| 8 | Ambiente | Tela de ambiente do LCD | Temperatura coerente com a do local (por exemplo, `T:27.6C`); a umidade aparece sempre como `--.-%`, porque o protótipo não a mede | `--.-C`: revise o sensor de temperatura (Etapa 5 da Seção 2.3). |
| 9 | Vibração | Tela de ambiente do LCD, com o equipamento parado e depois ligado | `Vib:NORM` parado e `LEVE` ou `ALTA` com o equipamento em funcionamento | Sem mudança: fixe o HW-072 mais rente à carcaça (Seção 3.3.5). `Vib:ERRO (P27)!`: revise a ligação do sensor. |
| 10 | LED RGB | Cor do LED RGB | **Verde** com o equipamento ligado (operação normal); **vermelho fixo** com tudo parado (repouso) | **Roxo:** falha de sensor ou botão preso; confira a tela que mostra o erro; **amarelo** ou **laranja:** vazão fora do esperado, confira se há vazamento (Tabela 1.2.1). |
| 11 | Gravação local | Tela do SD do LCD | `SD:OK Gravando1s`, com o número de registros aumentando | `SD:ERRO SemCabo!`: desligue o nó e revise o módulo MicroSD (Etapa 10 da Seção 2.3). |
| 12 | Painel web | Cartões do nó no painel web | Leituras do nó atualizadas e cartão **Sinal Wi-Fi (RSSI)** próximo ao valor medido na Seção 3.2 | Confira o LED de conectividade (item 4) e a configuração do broker (Seção 4). |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base nas mensagens do LCD e nos estados dos LEDs definidos no firmware do protótipo físico.</sup>
</div>

### Referências da Seção 3
<a id="ref-i1"></a>[1] SEA. **Model YF-S201**: water flow sensor datasheet. [S. l.]: Sea, [20--]. Disponível em: https://cdn.shopify.com/s/files/1/0058/3145/8904/files/yf-s201_sea.pdf. Acesso em: 1 dez. 2026.

---

## 4. Guia de Configuração

Esta seção explica como preparar o computador, o broker MQTT e o próprio nó para que ele se conecte à rede Wi-Fi do prédio e envie as medições pela internet. A subseção 4.1 prepara a Arduino IDE; a 4.2, o broker EMQX Cloud; a 4.3 descreve o arquivo `secrets.h`, onde ficam a rede e as credenciais; a 4.4, a gravação do firmware no ESP32; a 4.5, como confirmar que a conexão deu certo; e a 4.6, como configurar e iniciar a aplicação web, verificar o vínculo do nó com ela e publicar o painel por HTTPS. A configuração deve ser feita **antes da instalação em campo** (Seção 3), com o nó já montado (Seção 2), porque a medição do sinal no local (Seção 1.2.3) depende do nó já configurado com a rede do prédio.

Este manual mostra apenas valores de exemplo, como `SEU_WIFI_AQUI`. **Senhas e credenciais reais nunca devem ser escritas em documentos, mensagens ou arquivos versionados no Git** (RNF12).

### 4.1. Preparação do ambiente de desenvolvimento

O firmware é compilado e gravado pela Arduino IDE, em um computador com Windows, Linux ou macOS e uma porta USB livre.

1. Instale a **Arduino IDE 2** a partir do site oficial do Arduino.
2. Instale o pacote de placas do ESP32: em **Tools › Board › Boards Manager**, procure por `esp32` e instale o pacote **esp32 by Espressif Systems**. Se ele não aparecer na lista, inclua o endereço `https://espressif.github.io/arduino-esp32/package_esp32_index.json` em **File › Preferences › Additional boards manager URLs** e repita a busca<sup>[1](#ref-c1)</sup>.
3. Instale as bibliotecas externas da Tabela 4.1 em **Tools › Manage Libraries**, procurando cada uma pelo nome. As demais bibliotecas usadas pelo firmware (`WiFi`, `WiFiClientSecure`, `Wire`, `SPI`, `SD` e `Ticker`) já vêm no pacote do ESP32.
4. Conecte o ESP32 ao computador pelo cabo micro-USB, que precisa ter linhas de dados (cabos só de carga não são reconhecidos). A placa usa o conversor USB-serial **CP2102**; se nenhuma porta nova aparecer em **Tools › Port**, instale o *driver* CP210x da Silicon Labs e reconecte o cabo.
5. Em **Tools › Board**, selecione **ESP32 Dev Module** e, em **Tools › Port**, a porta em que o ESP32 apareceu (por exemplo, `COM5` no Windows ou `/dev/ttyUSB0` no Linux).

<div align="center">

**Tabela 4.1 - Bibliotecas externas do firmware do nó**

</div>

| Biblioteca (nome no Library Manager) | Autor | Versão usada na bancada | Função no firmware |
| :--- | :--- | :---: | :--- |
| LiquidCrystal I2C | Frank de Brabander | 1.1.2 | Controla o display LCD 16×2 pelo barramento I²C. |
| PubSubClient | Nick O'Leary | 2.8 | Conecta o nó ao broker MQTT, publica as medições e recebe os comandos. |
| Adafruit BME280 Library | Adafruit | Mais recente | Lê temperatura e umidade do sensor BME280. |
| Adafruit BMP280 Library | Adafruit | Mais recente | Lê a temperatura do sensor BMP280 (chip do módulo da bancada). |
| Adafruit Unified Sensor | Adafruit | Mais recente | Dependência das duas bibliotecas da Adafruit. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base nos <code>#include</code> do firmware do protótipo físico (<code>src/firmware/teste_agua_lcd_rgb/</code>).</sup>
</div>

### 4.2. Preparação do broker MQTT (EMQX Cloud)

O nó publica as medições no broker EMQX Cloud, no plano *Serverless*, que só aceita conexões criptografadas (TLS) na porta 8883 (RNF15). Com acesso ao console do EMQX Cloud do projeto:

1. Abra o *deployment* do projeto e, na página **Overview**, anote o **Address** (endereço do broker) e confirme a porta **8883** para MQTT sobre TLS.
2. Na mesma página, baixe o **certificado da CA** (autoridade certificadora) do *deployment*. Ele permite que o ESP32 confirme que está falando com o broker verdadeiro (Seção 4.3, passo 4).
3. Em **Access Control › Authentication**, crie um **usuário e uma senha exclusivos para cada nó** (RN19). Não reaproveite o usuário do *backend*: cada um tem o seu, de modo que a senha de um não dê acesso como os outros (Seção 1.2.4).
4. Guarde o usuário e a senha em local seguro, como o cofre de senhas da equipe. Eles serão digitados apenas no `secrets.h` do computador que grava o firmware.

### 4.3. Configuração da rede e das credenciais (`secrets.h`)

A rede Wi-Fi e os dados do broker ficam em um arquivo separado do código, o `secrets.h`, que **não é enviado ao Git** (ele está no `.gitignore`). No repositório fica apenas o modelo `secrets.example.h`, com valores de exemplo (RF004, RF006 e RNF12).

1. Na pasta `src/firmware/teste_agua_lcd_rgb/`, copie o arquivo `secrets.example.h` e renomeie a cópia para **`secrets.h`**, na mesma pasta do `teste_agua_lcd_rgb.ino`. Sem esse arquivo, a compilação continua com os valores de exemplo do `secrets.example.h`: o nó funciona sem rede, só com LCD, LED e cartão SD, e o Monitor Serial avisa que o broker não está configurado. Com os avisos do compilador ligados (**File › Preferences › Compiler warnings**), a compilação também mostra o aviso `secrets.h nao encontrado: compilando com secrets.example.h (Wi-Fi e MQTT desligados ate criar o secrets.h).`
2. Abra o `secrets.h` e substitua os valores de exemplo conforme a Tabela 4.2. Mantenha as aspas em volta dos textos.
3. Confira se a rede é de **2,4 GHz** e usa senha simples (**WPA2-Personal**). O ESP32 não se conecta a redes de 5 GHz nem a redes com login por usuário e senha individuais (WPA2-Enterprise) ou por página web (*captive portal*); nesses casos, peça à TI do prédio uma rede de 2,4 GHz dedicada aos dispositivos ou, apenas em testes, use o roteador do celular em 2,4 GHz.
4. Para que o ESP32 valide o broker, abra no bloco de notas o certificado da CA baixado na Seção 4.2, junte todas as linhas em uma só, trocando cada quebra de linha por `\n`, e cole o resultado na linha do `SECRET_MQTT_CA_CERT`, retirando as duas barras (`//`) do início dela. Sem essa linha, a conexão continua criptografada, mas o nó **não confere a identidade do broker** e mostra um aviso no Monitor Serial (Tabela 4.3).
5. Salve o arquivo. **Nunca faça *commit* do `secrets.h`** nem envie seu conteúdo por mensagem ou e-mail; antes de qualquer *commit*, confira com `git status` que ele não aparece na lista de arquivos alterados.

<div align="center">

**Tabela 4.2 - Parâmetros do arquivo `secrets.h`**

</div>

| Parâmetro | Valor de exemplo no modelo | O que preencher |
| :--- | :--- | :--- |
| `SECRET_WIFI_SSID` | `"SEU_WIFI_AQUI"` | Nome da rede Wi-Fi de 2,4 GHz do prédio. |
| `SECRET_WIFI_PASSWORD` | `"SUA_SENHA_WIFI_AQUI"` | Senha dessa rede. |
| `SECRET_MQTT_HOST` | `"SEU_BROKER_AQUI"` | **Address** do *deployment* do EMQX Cloud (Seção 4.2, passo 1). |
| `SECRET_MQTT_PORT` | `8883` | Manter `8883` (MQTT sobre TLS, RNF15). |
| `SECRET_MQTT_USER` | `"SEU_USUARIO_MQTT_AQUI"` | Usuário exclusivo deste nó no broker (RN19). |
| `SECRET_MQTT_PASSWORD` | `"SUA_SENHA_MQTT_AQUI"` | Senha desse usuário. |
| `SECRET_MQTT_USE_TLS` | `1` | Manter `1` (conexão criptografada). O valor `0` é admitido apenas no plano B de bancada, com um broker Mosquitto local na porta 1883, e descumpre o RNF15. |
| `SECRET_MQTT_CA_CERT` | Linha comentada (`// #define ...`) | Certificado da CA do broker, em uma linha, com `\n` no lugar de cada quebra de linha (passo 4). Opcional para conectar, mas recomendado. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base em <code>src/firmware/teste_agua_lcd_rgb/secrets.example.h</code>.</sup>
</div>

Enquanto o `SECRET_WIFI_SSID` estiver vazio ou com o valor de exemplo, o nó não tenta se conectar ao Wi-Fi; enquanto o endereço, o usuário ou a senha do broker estiverem com os valores de exemplo, ele considera o broker não configurado e não tenta se conectar a ele. Nos dois casos, a leitura dos sensores, o LCD, os LEDs e a gravação no MicroSD seguem funcionando normalmente.

**Identificação do nó.** O identificador do nó e o da propriedade não ficam no `secrets.h`, e sim no arquivo `config.h`, na mesma pasta, nas constantes `DEVICE_ID` (padrão `"ESP32-T26-G05"`) e `MQTT_PROPERTY_ID` (padrão `"prop-01"`). Eles formam os tópicos MQTT do nó, como `jll/prop-01/ESP32-T26-G05/vazao` (Seção 1.2.4). Ao preparar um nó novo, altere essas duas constantes antes da gravação: cada nó deve ter um `DEVICE_ID` único, igual ao identificador com que ele foi cadastrado na plataforma, e o `MQTT_PROPERTY_ID` deve corresponder ao edifício onde ele será instalado.

### 4.4. Gravação do firmware no ESP32

1. Na Arduino IDE, abra **File › Open** e selecione `src/firmware/teste_agua_lcd_rgb/teste_agua_lcd_rgb.ino`. O arquivo precisa estar dentro de uma pasta com o mesmo nome (`teste_agua_lcd_rgb`), junto do `secrets.h` e dos arquivos `.h` e `.cpp` do firmware, que a IDE abre como abas.
2. Clique em **Verify** (✓) para compilar. A compilação deve terminar sem erros; se aparecer a falta de uma biblioteca, instale-a conforme a Tabela 4.1.
3. Com o ESP32 conectado e a porta selecionada (Seção 4.1, passo 5), clique em **Upload** (→). A gravação leva cerca de 1 min e termina com a mensagem `Hard resetting via RTS pin...`.
4. Se a gravação parar em `Connecting........`, mantenha pressionado o botão **BOOT** do ESP32 até a gravação começar e solte-o em seguida.
5. Abra o **Monitor Serial** (**Tools › Serial Monitor**) e ajuste a velocidade para **115200 baud**. Pressione o botão **EN** (ou **RST**) do ESP32 para reiniciá-lo e acompanhar as mensagens desde a inicialização.

A troca da rede Wi-Fi, das credenciais do broker ou da identificação do nó exige editar o `secrets.h` ou o `config.h` e **gravar o firmware de novo**, repetindo esta seção.

### 4.5. Verificação da conexão

Depois da gravação, o nó executa o autodiagnóstico no LCD; cada tela avança sozinha em 2 s, e um toque no botão de troca de telas adianta o passo (Seção 2.4, passo 5). A conexão está correta quando os três indicadores da Tabela 4.3 (o LED de conectividade, o LCD e o Monitor Serial) mostram o resultado esperado.

<div align="center">

**Tabela 4.3 - Indicadores de conexão bem-sucedida e de falha**

</div>

| Indicador | Conexão bem-sucedida | Falha e o que conferir |
| :--- | :--- | :--- |
| **LED de conectividade** (vermelho, GPIO 26) | **Aceso** fixo: Wi-Fi e broker conectados. | **Apagado:** sem Wi-Fi; confira o SSID, a senha e a faixa de 2,4 GHz. **Piscando** (2 vezes por segundo): há Wi-Fi, mas não há conexão com o broker; confira o endereço, o usuário e a senha do broker e se a rede libera a porta 8883. |
| **LCD - passo 4 do autodiagnóstico** | `4.WiFi Validado!` e, na linha de baixo, o sinal medido (por exemplo, `OK!  -60dBm P32>`); o LED RGB fica azul. | `4.WiFi SEM SSID`: o `secrets.h` ainda tem o SSID de exemplo. `4.WiFi: SEM REDE`: a rede não foi encontrada ou a senha está errada; o nó segue em modo *offline* e continua tentando reconectar. |
| **LCD - tela de Wi-Fi** (no funcionamento normal) | `WiFi:Estv -60dBm` (ou `Inst`) na linha de cima e `MQTT:OK Pub:  4s` na de baixo, com os segundos desde a última publicação. | `WiFi Desconect.` ou `MQTT:OFF SemRede`: sem Wi-Fi. `MQTT:OFF S/Pub` ou `MQTT:OFF P:...`: há Wi-Fi, mas não há conexão com o broker. |
| **Monitor Serial** (115200 baud) | `[SETUP 5/5] Modulo Wi-Fi conectado`, seguido de `[MQTT] Conectando ao broker ... (TLS, client id ...)`, `[MQTT] Conectado! Status 'online' publicado em jll/prop-01/ESP32-T26-G05/status`, a confirmação da assinatura do tópico de comandos (`[MQTT] Assinatura de comandos em .../cmd`) e, a cada ciclo, `[MQTT] .../... leituras publicadas neste ciclo.` | `[MQTT] Broker nao configurado`: o `secrets.h` ainda tem valores de exemplo. `[MQTT] Falha na conexao (estado=4: usuario ou senha invalidos)` ou `estado=5: nao autorizado`: confira o usuário, a senha e as permissões no EMQX. `estado=-2`: o nó não alcançou o broker; confira o endereço, a porta 8883, a liberação da rede e o certificado da CA. `[MQTT] AVISO: TLS sem validar o certificado do broker`: a conexão funciona, mas falta o `SECRET_MQTT_CA_CERT` (Seção 4.3, passo 4). |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base nas mensagens do firmware do protótipo físico.</sup>
</div>

Como conferência final, abra o painel da aplicação web (Seção 4.6) e confira se o nó aparece como `online` e se os cartões das grandezas são atualizados a cada intervalo de publicação (5 s por padrão). Com isso, o nó está pronto para a instalação em campo (Seção 3), onde o sinal deve ser medido novamente no ponto definitivo (Seção 1.2.3).

### 4.6. Configuração da aplicação web e vínculo do nó

A aplicação web tem duas partes, apresentadas na Seção 1.2.5: o ***backend*** (`src/backend`), que valida e guarda as leituras e oferece a API, e o ***frontend*** (`src/frontend`), o painel aberto no navegador. Esta subseção mostra como iniciá-las em um computador, para avaliação ou demonstração, e como confirmar que o nó está vinculado à plataforma.

**Situação atual da integração.** O *backend* se conecta ao broker com usuário próprio, recebe sozinho as leituras que o nó publica e envia ao nó os comandos feitos no painel (Tabela 1.2.3). O *frontend* busca na API as leituras em tempo real, o histórico e os alertas, registra a ciência dos alertas e envia o comando de intervalo. Por isso, basta ligar o nó para as leituras aparecerem no painel (Seção 4.6.4).

#### 4.6.1. Pré-requisitos

1. **Node.js 22.13 ou superior**, que já inclui o `npm`. O *backend* usa o banco SQLite embutido nessa versão do Node.js e não precisa de outras instalações. Confira com `node --version`.
2. Uma cópia do repositório do projeto no computador (`git clone`), com acesso ao terminal. No Windows, os comandos abaixo funcionam no **Git Bash**, instalado com o Git.
3. As portas **3001** (API) e **5173** (painel) livres no computador.

#### 4.6.2. *Backend*: variáveis de ambiente, banco de dados e inicialização

1. No terminal, entre na pasta do *backend* e crie o arquivo de configuração a partir do modelo:

   ```bash
   cd src/backend
   cp .env.example .env
   ```

2. Abra o `.env` e troque os valores de exemplo conforme a Tabela 4.4. **O preenchimento da `SEED_DEFAULT_PASSWORD` é obrigatório**: escolha uma senha própria, com pelo menos 12 caracteres, e nunca deixe a linha vazia nem com o valor do modelo, que fica visível no repositório. Faça isso **antes do passo 3**, porque a senha inicial dos usuários é gravada no banco apenas na primeira inicialização. Se a linha estiver vazia, a criação do banco termina com o erro `SEED_DEFAULT_PASSWORD não configurada`; preencha a senha e execute o comando de novo. O `.env` não é enviado ao Git e nunca deve ser versionado (RNF12).
3. Crie o banco de dados e confira a sua integridade:

   ```bash
   npm run db:init
   npm run db:verify
   ```

   O `db:init` deve terminar com a linha `Dispositivos cadastrados: 1 | Sensores: 10 | Regras padrão: 6 | Usuários: 4`, que indica que o nó `ESP32-T26-G05`, os seus dez sensores, as regras de alerta e os usuários de teste foram cadastrados. O banco fica no arquivo indicado em `SQLITE_PATH`.
4. Inicie o *backend* e deixe o terminal aberto enquanto usar a aplicação:

   ```bash
   npm start
   ```

   A mensagem `Backend G05 ativo em http://127.0.0.1:3001` confirma a inicialização.
5. No navegador, abra `http://127.0.0.1:3001/health`. A resposta deve conter `"status":"ok"` e `"devicesRegistered":1`.

<div align="center">

**Tabela 4.4 - Variáveis de ambiente da aplicação web**

</div>

| Arquivo | Variável | Valor do modelo | O que preencher |
| :--- | :--- | :--- | :--- |
| `src/backend/.env` | `PORT` e `HOST` | `3001` e `127.0.0.1` | Manter. Com esses valores, a API atende apenas ao próprio computador (Seção 1.2.5). |
| `src/backend/.env` | `CORS_ORIGIN` | `http://localhost:5173` | Manter na avaliação local, no próprio computador. Em um servidor compartilhado, informar o endereço HTTPS do painel (Seção 4.6.5). Para liberar mais de um endereço, separe-os por vírgula. |
| `src/backend/.env` | `HTTPS_KEY_PATH` e `HTTPS_CERT_PATH` | Vazias | Manter vazias. Preencher só para usar o HTTPS do próprio *backend*, sem proxy (Seção 4.6.5). |
| `src/backend/.env` | `SQLITE_PATH` | `./data/iot_jll.sqlite` | Manter. É o arquivo do banco de dados, também fora do Git. |
| `src/backend/.env` | `SESSION_IDLE_TIMEOUT_MIN` | `30` | Manter: a sessão expira após 30 min sem uso (RNF16). |
| `src/backend/.env` | `SEED_DEFAULT_PASSWORD` | `trocar-senha-local-g05` | **Obrigatória.** Senha inicial dos usuários de teste (Tabela 4.5). Escolha uma senha própria; não deixe vazia nem com o valor do modelo (passo 2). |
| `src/backend/.env` | `INGEST_API_KEY` | `trocar-chave-ingestao-bancada-g05` | Chave que autoriza o envio de leituras à API (RN19), usada na Seção 4.6.4. Escolha uma chave própria, longa e aleatória. |
| `src/backend/.env` | `RATE_LIMIT_*`, `MAX_SSE_CLIENTS` e `SSE_HEARTBEAT_MS` | Valores numéricos | Manter: limitam o número de requisições e de conexões em tempo real. |
| `src/backend/.env` | `MQTT_BROKER_URL`, `MQTT_USERNAME`, `MQTT_PASSWORD` e `MQTT_TOPIC_FILTER` | `mqtts://seu-deployment.emqxsl.com:8883`, `backend-g5`, `trocar-por-senha-segura` e `jll/#` | Endereço do broker (Seção 4.2) e usuário próprio do *backend*, diferente do usuário do nó (RN19). Crie esse usuário no console do EMQX Cloud antes de iniciar o *backend*; sem ele, o *backend* não recebe as leituras do nó. |
| `src/frontend/.env` | `VITE_API_URL` | Vazia | `http://127.0.0.1:3001`. Vazia, o `npm run dev` usa dados simulados e o painel publicado mostra a tela de configuração. |
| `src/frontend/.env` | `VITE_DEVICE_ID` | `ESP32-T26-G05` | O mesmo `DEVICE_ID` gravado no firmware (Seção 4.3). |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base em <code>src/backend/.env.example</code> e <code>src/frontend/.env.example</code>.</sup>
</div>

Se precisar trocar a `SEED_DEFAULT_PASSWORD` depois do `db:init`, apague o arquivo do banco (`SQLITE_PATH`) e repita os passos 3 e 4; isso também apaga as leituras já gravadas.

#### 4.6.3. *Frontend*: configuração e acesso ao painel

1. Em **outro terminal**, com o *backend* ainda em execução, entre na pasta do *frontend*, instale as dependências e crie o arquivo de configuração:

   ```bash
   cd src/frontend
   npm install
   cp .env.example .env
   ```

2. No `.env` do *frontend*, preencha `VITE_API_URL=http://127.0.0.1:3001` e confira o `VITE_DEVICE_ID` (Tabela 4.4).
3. Inicie o painel:

   ```bash
   npm run dev
   ```

   e abra no navegador o endereço indicado no terminal, `http://localhost:5173`. Se o `.env` for alterado com o painel aberto, encerre o `npm run dev` (Ctrl+C) e inicie-o de novo para que a mudança valha.
4. Na tela de login, informe um dos usuários da Tabela 4.5 no campo **Login** e, no campo **Senha**, a `SEED_DEFAULT_PASSWORD` do `.env` do *backend*. Clique em **Entrar**.
5. Confira que a etiqueta **"dados simulados"** **não** aparece no topo da tela do prédio do nó. Se ela aparecer, o painel não está usando a API: confira o `VITE_API_URL` e se o *backend* está em execução.

<div align="center">

**Tabela 4.5 - Usuários de teste cadastrados no banco**

</div>

| Login | Perfil | Uso |
| :--- | :--- | :--- |
| `hank.almeida` | Técnico | Acompanhar leituras e alertas e registrar a ciência de alertas. |
| `beatriz.nogueira` | Gestor | Acompanhar os indicadores do prédio. |
| `alice.fritz` | Analista de sustentabilidade | Acompanhar os consumos e os relatórios de sustentabilidade. |
| `admin.g05` | Administrador | Administrar usuários e acessos pela API. O painel ainda não tem telas para esse perfil, por isso esse login não entra no painel. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base em <code>src/backend/db/seed.sql</code>.</sup>
</div>

#### 4.6.4. Verificação do vínculo do nó

O nó fica vinculado à plataforma pelo seu identificador: o `DEVICE_ID` gravado no firmware (Seção 4.3) deve ser **igual** ao `device_id` cadastrado no *backend* e ao `VITE_DEVICE_ID` do *frontend*, e o `MQTT_PROPERTY_ID` do firmware deve ser igual ao código da propriedade cadastrada (`prop-01`). O banco já vem com o nó `ESP32-T26-G05`, na propriedade `prop-01`, e com os sensores identificados como no firmware (`S1` a `S5` e `U1`). Ainda não há tela para cadastrar um nó novo; por enquanto, ele precisa ser incluído no arquivo `src/backend/db/seed.sql`, com os mesmos identificadores, antes do `db:init`.

Para confirmar o vínculo, com o *backend* e o *frontend* em execução:

1. **Ligue o nó e confira no painel.** Energize o nó já configurado (Seções 4.3 a 4.5) e aguarde o LED de conectividade ficar aceso. Na seção **Tempo real** do *frontend*, o nó deve aparecer como **Online** e os cartões das grandezas devem mudar a cada intervalo de publicação (5 s por padrão), sem recarregar a página (RF014). Se o nó continuar **Sem comunicação**, confira se o usuário do *backend* existe no EMQX Cloud e se o `DEVICE_ID` é igual ao cadastro.

Se o nó não estiver à mão, o vínculo também pode ser conferido pelo terminal (Git Bash), simulando uma leitura do nó:

1. **Confira o cadastro do nó.** Entre com o usuário técnico e liste os dispositivos, trocando `SUA_SENHA` pela `SEED_DEFAULT_PASSWORD`:

   ```bash
   curl -s -X POST http://127.0.0.1:3001/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"user_id":"hank.almeida","senha":"SUA_SENHA"}'
   ```

   Copie o valor de `access_token` da resposta e use-o no lugar de `SEU_TOKEN`:

   ```bash
   curl -s http://127.0.0.1:3001/api/devices -H "Authorization: Bearer SEU_TOKEN"
   ```

   A resposta deve conter `"count":1` e o `"device_id":"ESP32-T26-G05"`.
2. **Envie uma leitura no formato do nó.** O comando abaixo envia à API uma leitura de vazão com os mesmos campos que o nó publica no broker (Seção 1.2.4). Troque `SUA_CHAVE` pela `INGEST_API_KEY` e a data pelo horário atual, em UTC:

   ```bash
   curl -s -X POST http://127.0.0.1:3001/api/telemetry \
     -H "Content-Type: application/json" \
     -H "X-Ingest-Key: SUA_CHAVE" \
     -d '{"device_id":"ESP32-T26-G05","sensor_id":"S3","grandeza":"vazao","valor":2.5,"unidade":"L/min","timestamp":"2026-12-01T18:00:00Z","ts_confiavel":true,"qualidade":"valida","origem":"bancada_fisica","reenviada":false}'
   ```

   A resposta `{"accepted":true,...}` indica que o *backend* reconheceu o nó e o sensor. Uma resposta com `"accepted":false` traz o motivo da recusa; o mais comum é um `device_id` ou um `sensor_id` diferente do cadastro. Sem a chave correta, a API responde com o código 401.
3. **Confira no painel.** Na seção **Tempo real** do *frontend*, o nó deve aparecer como **Online** e o cartão **Vazão de água** deve mostrar `2.50 L/min`, sem recarregar a página (RF014). Se nenhuma leitura nova chegar em 3 intervalos de publicação, o nó passa a aparecer como **sem comunicação** (RN11), o que é esperado depois desse teste.

#### 4.6.5. Acesso ao painel por HTTPS

Com a configuração das seções anteriores, o painel e a API conversam por HTTP, sem criptografia. Isso é aceitável só quando tudo roda no mesmo computador. **Se alguém for acessar o painel de outro computador, o HTTPS é necessário** (RNF15), porque a senha e as leituras passam pela rede.

O *backend* pode atender HTTPS diretamente, com a chave e o certificado indicados em `HTTPS_KEY_PATH` e `HTTPS_CERT_PATH`; o passo a passo está em `src/backend/README.md`. Essa opção protege só a API e serve para testes no próprio computador. Para o acesso de outros computadores, use um proxy reverso, que protege também o painel: um programa que recebe as conexões HTTPS, entrega o painel ao navegador e repassa as chamadas da API ao *backend*, no mesmo computador. O roteiro abaixo usa o Caddy, que obtém e renova o certificado sozinho<sup>[2](#ref-c2)</sup>; o Nginx ou o serviço de um provedor de nuvem também servem. O roteiro segue a documentação do Caddy e ainda não foi ensaiado pelo grupo.

1. Peça à TI um endereço para o painel, como `painel.exemplo.com.br`, apontado para o servidor, e a liberação das portas 80 e 443. A porta 80 é usada para obter o certificado e redirecionar para HTTPS.
2. No `.env` do *backend*, mantenha `HOST=127.0.0.1`, para que a API só seja alcançada pelo proxy, e defina `CORS_ORIGIN=https://painel.exemplo.com.br`. Deixe `HTTPS_KEY_PATH` e `HTTPS_CERT_PATH` vazias, porque quem cuida do HTTPS aqui é o proxy. Reinicie o *backend*.
3. No `.env` do *frontend*, defina `VITE_API_URL=https://painel.exemplo.com.br` e gere a versão final do painel:

   ```bash
   cd src/frontend
   npm run build
   ```

   O resultado fica na pasta `src/frontend/dist`. Não deixe `VITE_API_URL` vazia: o painel publicado mostraria só uma tela pedindo essa configuração, sem login.
4. Instale o Caddy e crie um arquivo chamado `Caddyfile`, trocando o endereço e o caminho da pasta:

   ```text
   painel.exemplo.com.br {
       handle /api/* {
           reverse_proxy 127.0.0.1:3001
       }
       handle {
           root * /caminho/do/projeto/src/frontend/dist
           try_files {path} /index.html
           file_server
       }
   }
   ```

5. Na pasta do `Caddyfile`, execute `caddy run` e abra `https://painel.exemplo.com.br`. Confira se o navegador mostra a conexão como segura, se o login funciona e se os cartões da aba **Tempo real** se atualizam sozinhos.

Para testar em um único computador, sem endereço na internet, use `localhost` no lugar de `painel.exemplo.com.br` em todos os passos. O Caddy cria um certificado local, e o sistema pode pedir autorização para instalá-lo.

### Referências da Seção 4
<a id="ref-c1"></a>[1] ESPRESSIF SYSTEMS. **Arduino-ESP32**: installing. Xangai: Espressif Systems, [2026]. Disponível em: https://docs.espressif.com/projects/arduino-esp32/en/latest/installing.html. Acesso em: 1 dez. 2026.<br>
<a id="ref-c2"></a>[2] CADDY. **Automatic HTTPS**. [*S. l.*]: Caddy, [2026]. Disponível em: https://caddyserver.com/docs/automatic-https. Acesso em: 15 dez. 2026.

---

## 5. Guia de Operação

Esta seção explica o uso do dia a dia da solução depois que o nó está instalado (Seção 3) e configurado (Seção 4). A operação acontece em dois lugares: no próprio equipamento, pelo visor LCD, pelos dois LEDs, pelo botão de troca de telas e pelo cartão MicroSD (5.1), e a distância, pelo painel web aberto no navegador (5.2). No local, o técnico confere as medições, os alertas e a gravação mesmo sem internet (RF038, RF039 e RF040); no painel, a equipe acompanha as leituras em tempo real (RF014), consulta o histórico (RF015), trata os alertas (RN16) e envia comandos ao nó (RF030 e RF031).

### 5.1. Operação local do nó

A operação local serve para conferir o ativo durante rondas na casa de máquinas, validar uma manutenção que acabou de ser feita ou consultar os dados quando o prédio estiver sem Wi-Fi. Mesmo desligado da internet, o nó continua lendo os sensores a cada segundo, atualizando o visor e os LEDs e gravando no cartão MicroSD.

Na Figura 5.1 vemos os elementos de interação física montados na placa: no lado esquerdo, logo acima do microcontrolador, ficam o **botão preto** de troca de telas e, acima dele, o **LED vermelho menor** (indicador de conexão); no lado direito fica o **LED maior transparente** (que muda de cor conforme o estado das medições); no canto inferior esquerdo aparece o leitor azul do **cartão MicroSD**; e no canto inferior direito saem os fios do **visor LCD** de duas linhas. Em campo, esses itens ficam acessíveis ao abrir ou observar a caixa plástica do nó: lembre-se apenas de **nunca tocar nos bornes verdes do módulo de tensão** enquanto o cabo de força estiver na tomada (Seção 3.4).

<div align="center">

**Figura 5.1 - Botão preto de troca de telas, LED vermelho menor de conexão e LED maior colorido na placa do nó**

<img src="../assets/evidencias/debounce-rc-led-conectividade-vista-lateral.jpg" alt="Vista superior da placa do nó mostrando à esquerda o botão preto de troca de telas e o LED vermelho menor acima dele, à direita o LED maior transparente, no canto inferior esquerdo o leitor azul do cartão MicroSD e no canto inferior direito a borda do visor LCD" width="60%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

#### 5.1.1. Uso do botão e conferência inicial ao ligar

Toda a navegação no visor é feita por **um único botão preto**:

* **Como apertar:** dê **um toque curto e firme** e solte em seguida. Não é preciso fazer força. A placa possui um filtro físico que evita pulos duplos, de modo que cada toque avança exatamente uma tela. A tela troca no momento em que você solta o botão.
* **Apagar ou acender a luz do visor:** com o nó já medindo, **segure o botão, conte até 3 e solte** (entre 3 e 5 segundos). A luz de fundo do visor apaga e a tela fica a mesma; repita o gesto para acender. Nada muda enquanto você segura: a luz só apaga ou acende quando o botão é solto. O nó continua medindo e enviando as leituras com a luz apagada, e a luz volta acesa sempre que o nó é religado. Se o botão ficar apertado por mais de 5 segundos, aparece o aviso de botão preso (item seguinte) e a luz não muda.
* **Aviso de botão preso:** se o botão ficar pressionado sem parar por **mais de 5 segundos** (por exemplo, se a tampa da caixa encostar nele ou cair sujeira na peça), o visor mostra `ALERTA P32:CURTO` na linha de cima e `Botao Preso GND!` na de baixo (`P32` é o código interno desse botão), e o LED maior fica **roxo**. Assim que o botão é liberado, o visor e o LED voltam ao normal sozinhos, sem precisar desligar o nó.

Sempre que o nó recebe energia, ele passa por **cinco telas de conferência inicial** antes de entrar na medição contínua. Cada tela **avança sozinha em 2 segundos**, conforme a Tabela 5.1, e um toque curto no botão preto adianta o passo. Assim, depois de uma queda de energia, o nó volta a medir sem ajuda. Para ler as telas com calma, use o **modo diagnóstico**: ligue o nó com o botão preto apertado e solte-o assim que o visor mostrar `Modo Diagnostico` / `Solte o botao` (antes de 5 segundos). Nesse modo, cada tela espera o seu toque por até 1 minuto.

<div align="center">

**Tabela 5.1 - Passos de conferência inicial no visor ao ligar o nó**

</div>

| Passo | O que aparece no visor (2 linhas) | Cor do LED maior | O que significa e o que fazer |
| :---: | :--- | :---: | :--- |
| **1** | `Ola, Tecnico!` <br> `Click P32 p/Prox` | Verde | Confirma que a placa e o visor ligaram (`P32` indica o botão preto). As conferências começam em seguida. |
| **2** | `1.Cartao SD: OK!` / `FAT32 Pronto! >` <br> *(ou `1.SD: NAO DETECT` / `RAM Ativa (P32>)`)* | Verde <br> *(ou Vermelho)* | Indica se o cartão MicroSD está pronto para gravar. Se aparecer `NAO DETECT` e você precisar da gravação local, desligue o nó e confira o encaixe do cartão (Seção 5.1.4); se quiser usar o nó mesmo sem cartão, não é preciso fazer nada. |
| **3** | `2.Agua YF-S201` <br> `Pino 25: OK!  >` | Amarelo | Confirma a entrada do sensor de água e acende o amarelo como teste visual do LED. |
| **4** | `3.SCT+LM358: OK!` / `34:1.7V  35:1.7V` <br> *(ou `3.ERRO ENERGIA!` / `34:x.xV  35:x.xV`)* | Verde <br> *(ou Vermelho)* | Confere a referência elétrica da garra de corrente e do módulo de tensão (valores normais ficam perto de `1.6V` a `1.7V`). Com `3.ERRO ENERGIA!`, retire primeiro o cabo de força da tomada, desligue a fonte e revise o plugue P2 da garra e os cabos do módulo de tensão (Seção 2.3). |
| **5** | `4.WiFi Validado!` / `OK!  -60dBm P32>` <br> *(ou `4.WiFi: SEM REDE` / `Modo offline P32`)* | Azul <br> *(ou Vermelho)* | Mostra `4.Modulo WiFi / Conectando...` por até 4 s e informa se já conectou e a força do sinal (`dBm`). Se aparecer `4.WiFi SEM SSID`, a rede ainda não foi configurada (Seção 4.3). Depois desta tela, o nó entra sozinho no uso normal, com ou sem rede. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base nas telas de partida do nó físico.</sup>
</div>

**Dica prática na partida do Wi-Fi:** a espera do Passo 5 dura apenas **4 segundos**, mas muitas redes prediais e roteadores de celular levam de **30 segundos a 1 minuto** para concluir a conexão. Por isso, se aparecer `4.WiFi: SEM REDE`, **não desligue o nó nem aperte o botão de reiniciar da placa**: ele entra sozinho no uso normal. Aguarde cerca de 1 minuto acompanhando a Tela 1 ou o LED vermelho menor. O nó tenta conectar em segundo plano a cada **15 segundos**, sem parar as medições. Revise o nome e a senha da rede (Seção 4.3) só se aparecer `4.WiFi SEM SSID` ou se o nó continuar sem rede depois desse tempo.

#### 5.1.2. Leitura das cinco telas do visor LCD (RF039 e RNF03)

Depois da quinta tela da partida, o nó entra em operação contínua e atualiza os números a cada **1 segundo**. **No uso normal, as telas nunca mudam sozinhas por tempo**: o visor permanece fixo na tela escolhida e avança em círculo a cada toque curto no botão preto (**Tela 1 -> Tela 2 -> Tela 3 -> Tela 4 -> Tela 5 -> volta para a Tela 1**). A Tabela 5.2 mostra como ler cada uma delas.

<div align="center">

**Tabela 5.2 - As cinco telas de uso diário no visor LCD e o significado de cada indicação**

</div>

| Ordem (toques) | Exemplo no visor (linha 1 / linha 2) | Como ler cada campo | Faixas e estados exibidos |
| :---: | :--- | :--- | :--- |
| **Tela 1** <br> Wi-Fi e nuvem | `WiFi:Estv -60dBm` <br> `MQTT:OK Pub:  4s` | Linha 1: qualidade e força do sinal Wi-Fi (`dBm`). <br> Linha 2: conexão com a nuvem (`MQTT`) e segundos desde o último envio (`Pub`). | Sinal (RN24): **`Estv`** (`-67 dBm` ou melhor, estável), **`Inst`** (`-68` a `-85 dBm`, instável), **`Crit`** (abaixo de `-85 dBm`, crítico) ou **`WiFi Desconect.`**. <br> Nuvem: **`MQTT:OK`** (enviando; `--s` antes do 1º envio) ou **`MQTT:OFF`** (`SemRede` sem Wi-Fi; `S/Pub` sem envio ainda; `P: 18s` segundos desde o último envio antes da queda). |
| **Tela 2** <br> Água | `Agua:NORMAL` <br> `V: 6.4L/m C:1.8L` | Linha 1: situação do fluxo de água. <br> Linha 2: **`V:`** vazão do momento (`L/min`) e **`C:`** volume acumulado (`L`) desde que o nó ligou. | Situação (RN08): **`PARADO`** (abaixo de `0,2 L/min`), **`LENTO`** (`0,2` a `2,9 L/min`, atenção para gotejamento ou vazamento), **`NORMAL`** (`3,0` a `18,0 L/min`) e **`LIMITE_EXC`** (acima de `18,0 L/min`, crítico para vazão excessiva ou rompimento). |
| **Tela 3** <br> Energia elétrica | `E:NORM C: 0.25Wh` <br> `220V 2.15A  473W` | Linha 1: **`E:`** situação elétrica e **`C:`** energia acumulada (`Wh`) desde que o nó ligou. <br> Linha 2: tensão (`V`), corrente (`A`) e potência (`W`). | Situação (RN09): **`PARA`** (equipamento parado, até `0,05 A`), **`NORM`** (`0,06` a `16,00 A`) e **`SOBR`** (alerta de sobrecarga acima de `16,00 A`). <br> **Tensão medida:** número perto de `127V` ou `220V`, conforme a tomada. <br> **Sem tensão** (cabo de força fora da tomada ou tomada sem energia): `---V 2.15A ---W`. A corrente continua valendo, mas a potência não é calculada e o consumo em `Wh` não aumenta. No painel web, a tensão aparece como indisponível. |
| **Tela 4** <br> Cartão MicroSD | `SD:OK Gravando1s` <br> `Reg:#115  12.4KB` | Linha 1: confirma a gravação de 1 linha por segundo. <br> Linha 2: **`Reg:#`** total de linhas gravadas e tamanho do arquivo (`KB`). | **`SD:OK Gravando1s`** indica cartão funcionando normalmente. Se o cartão sair do lugar ou falhar, muda para **`SD:ERRO SemCabo!`** (Tabela 5.3). |
| **Tela 5** <br> Ambiente e vibração | `T:27.6C U:--.-%` <br> `Vib:NORM   0.0Hz` | Linha 1: **`T:`** temperatura do ar (`°C`) e **`U:`** umidade (`%`). <br> Linha 2: **`Vib:`** estado e disparos de vibração por segundo (`Hz`). | Na bancada atual, o módulo instalado mede apenas temperatura; por isso **`U:--.-%`** fica sempre com traços e nunca como zero (RN12). Vibração: **`NORM`** (`0,0` a `0,9 Hz`), **`LEVE`** (`1,0` a `4,9 Hz`) e **`ALTA`** (`5,0 Hz` ou mais). |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base nas telas de operação do nó físico e nas regras RN08, RN09, RN12 e RN24.</sup>
</div>

Na Figura 5.2 vemos a Tela 2 em um teste real de gotejamento: a primeira linha destaca por extenso o aviso `Agua:LENTO` e a segunda informa a vazão baixa de `0.6L/m` com `0.1L` acumulados, permitindo identificar um possível vazamento direto no equipamento, sem precisar abrir o painel web (RNF03).

<div align="center">

**Figura 5.2 - Visor LCD na Tela 2 indicando vazão baixa de água (`Agua:LENTO`)**

<img src="../assets/evidencias/lcd-agua-lento.png" alt="Close do visor LCD azul de duas linhas exibindo Agua:LENTO na linha superior e V: 0.6L/m C:0.1L na linha inferior" width="65%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

**Confirmação local de ciência de alerta (RF031 e RN16):** quando o nó está com alerta de água (`LENTO` ou `LIMITE_EXC`) ou de sobrecarga elétrica (`SOBR`) e um técnico clica em **Registrar ciência** no painel web (Seção 5.2.4), o próprio equipamento mostra que o chamado foi assumido:

1. Durante **3 segundos**, o visor substitui a tela atual pelo aviso `CIENCIA ALERTA` na primeira linha e `por` seguido do login do técnico na segunda (por exemplo, `por hank.almeida`), enquanto o LED maior acende em **branco** por cerca de **1 segundo**.
2. Passados os 3 segundos, o visor volta para a tela em que estava e mantém um **asterisco (`*`)** ao lado do estado em alerta: **`Agua:LENTO*`**, **`Agua:LIMITE_EXC*`** na Tela 2 ou **`E:SOB*`** na Tela 3.
3. Assim como no painel web, a ciência **não apaga o alerta**: ela apenas avisa a quem passar pelo local que já há um responsável cuidando da ocorrência. O asterisco some sozinho depois de **3 leituras normais seguidas** (cerca de 3 segundos após a vazão e a corrente voltarem à faixa normal, RN15).

**Mensagens de falha física no visor:** quando um cabo se solta ou há mau contato em algum sensor, o visor substitui os números por um aviso curto que aponta onde está o problema (Tabela 5.3), para que ninguém confunda um fio desconectado com leitura zero (RN12). Na Figura 5.3 vemos um exemplo real desse aviso na Tela 3 (`ERRO P34:0.55V / Ajustar 2x 10k`), causado por mau contato nos componentes da garra de corrente.

<div align="center">

**Figura 5.3 - Visor LCD na Tela 3 indicando falha elétrica na ligação da garra de corrente**

<img src="../assets/evidencias/lcd-erro-p34.png" alt="Close do visor LCD azul exibindo ERRO P34:0.55V na primeira linha e Ajustar 2x 10k na segunda linha" width="65%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

<div align="center">

**Tabela 5.3 - Avisos de falha física no visor LCD e como agir em cada caso**

</div>

| Tela onde aparece | Mensagem no visor | Causa provável em campo | O que fazer |
| :--- | :--- | :--- | :--- |
| Qualquer tela | `ALERTA P32:CURTO` <br> `Botao Preso GND!` | Botão preto pressionado por mais de 5 s (tampa da caixa apertando o botão ou sujeira). | Destravar o botão ou aliviar a tampa; a tela normal volta sozinha ao soltar. |
| Qualquer tela | Texto aparece, mas o visor está sem luz e difícil de ler | Luz apagada pelo toque longo no botão preto (subseção 5.1.1). | Segurar o botão, contar até 3 e soltar para acender. Se a luz não voltar, desligar e religar o nó; ela sempre volta acesa. |
| Tela 2 (Água) | `ERRO AGUA (P25)!` <br> `Ruido/Fio Solto!` | Cabo do sensor de fluxo de água com fio solto ou mau contato captando ruído elétrico. | Com o nó desligado, conferir o cabo amarelo/preto/vermelho do sensor de água e o encaixe na placa (Seção 2.3, Etapa 4). |
| Tela 3 (Energia) | `ERRO P34:SOLTO/0`, `ERRO P34:CURTO3V` ou `ERRO P34:x.xxV / Ajustar 2x 10k` | Conector da garra de corrente solto ou componentes da malha da garra mal encaixados na placa. | Retirar primeiro o cabo de força da tomada, desligar a fonte de 5 V e revisar o conector da garra e seus resistores (Seção 2.3, Etapa 2). |
| Tela 3 (Energia) | `ALERTA SCT CLIP!` <br> `Checar Plugue P2` | Plugue P2 da garra mal encaixado ou corrente do circuito acima do limite de `30 A` do sensor. | Conferir se o plugue P2 entrou até o fim e se a corrente nominal do equipamento não passa de `30 A` (Seção 3.3.1). |
| Tela 3 (Energia) | `ERRO P35:CURTO3V` <br> `Checar LM358 OUT` | Mau contato nos jumpers de saída ou alimentação do módulo de tensão. | Retirar primeiro o cabo de força da tomada, desligar a fonte de 5 V e revisar os três fios do módulo de tensão (Seção 2.3, Etapa 3). |
| Tela 4 (MicroSD) | `SD:ERRO SemCabo!` <br> `RAM:#016 P5..P23` | Cartão MicroSD fora do slot, não formatado em FAT32 ou com fio solto no módulo leitor. | O nó tenta reconhecer o cartão a cada 10 s; se persistir, desligar o nó e revisar o encaixe do cartão e dos seis fios do leitor (Seção 5.1.4). |
| Tela 5 (Ambiente) | `T:--.-C` ou `Vib:ERRO (P27)!` | `T:--.-C`: cabo solto no sensor de temperatura. `Vib:ERRO (P27)!`: fio solto gerando ruído no sensor de vibração. | Desligar o nó e conferir os quatro fios do sensor de temperatura ou os três fios do sensor de vibração (Seção 2.3, Etapas 5 e 6). |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base nos diagnósticos locais do nó físico.</sup>
</div>

**Atenção ao sensor de vibração:** diferentemente do ruído elétrico (`Vib:ERRO (P27)!`), se o sensor de vibração se descolar da carcaça do motor ou se o fio de sinal dele se desconectar por completo, o visor continua marcando `Vib:NORM   0.0Hz`. Por isso, se o motor ou a bomba estiver em pleno funcionamento e a Tela 5 permanecer cravada em `0.0Hz`, verifique se o sensor continua bem preso à parte fixa da carcaça (Seção 3.3.5).

#### 5.1.3. Interpretação dos dois LEDs do nó (RF038, RN23 e RNF02)

Os dois LEDs permitem bater o olho na caixa do nó e saber o estado geral antes mesmo de ler o visor: o **LED maior colorido** indica o estado das medições e se há falha física em sensor, enquanto o **LED vermelho menor** (ao lado do botão preto) mostra exclusivamente se há Wi-Fi e comunicação com a nuvem. A Tabela 5.4 reúne todos os estados dos dois indicadores, na ordem de prioridade seguida pelo equipamento.

<div align="center">

**Tabela 5.4 - Significado das cores e luzes dos dois LEDs do nó**

</div>

| LED | Como aparece | O que significa | O que fazer |
| :--- | :--- | :--- | :--- |
| **LED maior colorido** <br> *(medições e sensores)* | **Branco** *(por cerca de 1 s)* | O nó acabou de receber a ciência de um alerta enviada pelo painel web. | Nada: é só a confirmação visual; logo em seguida o LED volta para a cor real da medição. |
| **LED maior colorido** | **Roxo (magenta) fixo** | Falha física em sensor (água ou energia com fio solto/curto) ou botão preto preso por mais de 5 s. Tem prioridade sobre as demais cores. | Percorrer as telas no botão até achar a mensagem `ERRO` ou `ALERTA` e seguir a Tabela 5.3. |
| **LED maior colorido** | **Laranja fixo** | Alerta crítico de água: vazão acima de `18,0 L/min` (`Agua:LIMITE_EXC`), indício de rompimento ou registro aberto além do normal. | Conferir imediatamente a tubulação e o equipamento atendido e abrir a Tela 2 do visor. |
| **LED maior colorido** | **Amarelo fixo** | Atenção na água: vazão baixa contínua entre `0,2` e `2,9 L/min` (`Agua:LENTO`), indício de vazamento ou gotejamento. *(Na partida, aparece no Passo 3 como teste).* | Conferir na Tela 2 se a vazão continua ativa com os pontos de consumo fechados. |
| **LED maior colorido** | **Verde fixo** | Operação normal: água circulando na faixa normal (`3,0` a `18,0 L/min`) ou água parada com o equipamento elétrico em uso (acima de `5 W`). *(Na partida, indica etapa aprovada).* | Nada; funcionamento dentro do esperado. |
| **LED maior colorido** | **Vermelho fixo** | No uso normal, indica **equipamento em repouso**: sem passagem de água (abaixo de `0,2 L/min`) e sem consumo elétrico relevante (até `5 W`). *(Na partida, indica pendência na etapa exibida).* | Se o equipamento estiver desligado, é o estado esperado. Se deveria estar funcionando, conferir a Tela 2 e a Tela 3: com `---V`, o nó não calcula a potência, e o LED fica vermelho mesmo com o equipamento ligado. |
| **LED maior colorido** | **Azul fixo** | Aparece apenas no Passo 5 da conferência inicial quando o Wi-Fi conecta. | Nada; o nó entra sozinho nas telas normais. |
| **LED vermelho menor** <br> *(conexão com a rede)* | **Aceso fixo** | Conectado ao Wi-Fi do prédio e enviando dados normalmente para o servidor na nuvem. | Nada; telemetria e comandos remotos estão ativos. |
| **LED vermelho menor** | **Piscando** *(2 vezes por segundo)* | Conectado ao Wi-Fi do prédio, mas sem conexão com o servidor na nuvem. | Se o nó acabou de ligar, aguardar até 1 min; se continuar piscando, conferir na Seção 4.5 a liberação da rede e as credenciais. |
| **LED vermelho menor** | **Apagado** | Sem conexão com o Wi-Fi do prédio. | O nó segue medindo e gravando no cartão MicroSD; conferir na Tela 1 se a rede está disponível (Seção 4.5). |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base no comportamento dos LEDs do nó físico.</sup>
</div>

Dois cuidados evitam interpretações erradas dos LEDs durante a ronda:

* **Vermelho fixo no LED maior não é erro no dia a dia:** com o nó já em operação, vermelho fixo no LED maior significa apenas que não há passagem de água nem carga elétrica ligada no momento. Falhas de cabo acendem **roxo**, e vazão crítica acende **laranja**.
* **Sempre combine o LED com a leitura do visor (RNF02):** nesta versão do protótipo, **a sobrecarga elétrica (`E:SOBR`, acima de `16 A`), a temperatura e a vibração não mudam sozinhas a cor do LED maior**. Se um motor estiver consumindo acima de `16 A` sem problema na água, o LED maior continuará verde porque há equipamento elétrico em uso, enquanto o aviso `E:SOBR` aparecerá na Tela 3 do visor (e como alerta vermelho no painel web). Por isso, ao inspecionar o ativo no local, dê sempre alguns toques no botão para conferir também as telas de texto.

#### 5.1.4. Gravação e consulta do arquivo CSV no cartão MicroSD (RF040)

Enquanto está ligado, o nó grava automaticamente **uma linha por segundo** no arquivo **`dados_sensores.csv`**, na raiz do cartão MicroSD (formatado em **FAT32**), independentemente de haver Wi-Fi ou conexão com a nuvem. Na Figura 5.4 vemos o nó em gravação contínua na bancada: o visor na Tela 4 mostra `SD:OK Gravando1s` e `Reg:#010   1.2KB`, o LED maior permanece verde e o cartão está encaixado no módulo leitor azul à direita da placa.

<div align="center">

**Figura 5.4 - Nó gravando localmente na Tela 4 do visor (`SD:OK Gravando1s`) com cartão MicroSD inserido no leitor**

<img src="../assets/evidencias/sd-funcionamento-ok.jpg" alt="Bancada do nó em funcionamento com o visor LCD exibindo SD:OK Gravando1s e Reg:#010 1.2KB, o LED maior aceso em verde, a placa ESP32 energizada via USB e o cartão MicroSD encaixado no módulo leitor azul à direita" width="75%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

Essa gravação local é a fonte oficial para recuperar leituras de períodos em que o Wi-Fi do prédio caiu. Quando a conexão volta, o nó reenvia sozinho ao painel web só as últimas leituras, cerca de 30 s no intervalo padrão (Seção 5.2.7). Em quedas mais longas, o restante do período aparece como lacuna no gráfico de **Histórico** do painel, mas fica registrado segundo a segundo no cartão.

Se o cartão não estiver inserido ou apresentar mau contato (`SD:ERRO SemCabo! / RAM:#016 P5..P23` na Tela 4), o nó **não trava nem interrompe o envio por Wi-Fi** (RNF06): ele tenta reconhecer o cartão novamente a cada **10 segundos**. Enquanto isso, guarda na memória só as últimas 16 linhas (cerca de 16 segundos) e as grava no arquivo quando o cartão volta; o número `RAM:#...` mostra quantas linhas estão guardadas. As linhas mais antigas que essas se perdem.

**Passo a passo para retirar o cartão e abrir o arquivo no computador:**

1. **Nunca retire nem encaixe o cartão com o nó ligado:** puxar o cartão durante uma gravação de 1 segundo pode corromper o arquivo ou exigir nova formatação.
2. **Desligue o nó na ordem segura (Seção 6.1):** em campo, retire **primeiro** o cabo de força do módulo de tensão da tomada e só depois desconecte a fonte USB de 5 V.
3. **Retire o cartão do leitor.** Religar o nó não apaga os dados: ele continua o mesmo arquivo `dados_sensores.csv` e só cria outro quando não encontra nenhum no cartão. Para começar um arquivo novo, copie o atual para o computador (passo 4) e depois apague-o do cartão.
4. **Abra o arquivo `dados_sensores.csv` no computador:** insira o cartão em um leitor ou adaptador USB e copie o arquivo para o computador. Ele pode ser aberto no Excel, no LibreOffice Calc, no Google Planilhas ou no Bloco de Notas. Como os campos são separados por **vírgula (`,`)** e os decimais usam **ponto (`.`)**, no Excel em português abra por **Dados › De Texto/CSV** e selecione o delimitador **Vírgula** para cada coluna ficar separada corretamente.
5. **Recoloque o cartão com o nó desligado:** encaixe o cartão no leitor azul com os contatos dourados voltados para a placa até sentir o clique da trava, religue a fonte de 5 V (e por último o cabo de força do módulo de tensão) e confirme a mensagem `1.Cartao SD: OK!` no Passo 2 da partida.

O trecho abaixo mostra o cabeçalho real e duas linhas de exemplo do arquivo `dados_sensores.csv`, e a Tabela 5.5 explica cada uma das 19 colunas. Repare que, quando uma grandeza está indisponível ou com erro de sensor (como `umidade_pct` no módulo atual da bancada), **o espaço entre as vírgulas fica vazio (`,,`), e nunca preenchido com `0`** (RN12):

```csv
amostra,device_id,origem,uptime_s,vazao_l_min,volume_acumulado_l,estado_agua,offset_sct_v,corrente_rms_a,tensao_ac_v,potencia_ativa_w,consumo_acumulado_wh,estado_energia,wifi_status,wifi_rssi_dbm,temperatura_c,umidade_pct,vibracao_pulsos_s,estado_vibracao
1,ESP32-T26-G05,bancada_fisica,12,0.00,0.000,PARADO,1.650,2.150,220.0,473.0,0.1314,NORMAL,Estavel,-60,27.6,,0.0,NORMAL
2,ESP32-T26-G05,bancada_fisica,13,0.60,0.010,LENTO,1.650,2.140,220.0,470.8,0.2622,NORMAL,Estavel,-60,27.6,,2.0,VIBRACAO_LEVE
```

<div align="center">

**Tabela 5.5 - Colunas do arquivo `dados_sensores.csv` gravado no cartão MicroSD**

</div>

| Grupo | Colunas no arquivo CSV | O que cada coluna informa |
| :--- | :--- | :--- |
| **Identificação e tempo** | `amostra`, `device_id`, `origem`, `uptime_s` | Número sequencial da linha no arquivo (`1, 2, 3...`), que continua quando o nó é religado, identificador do nó (`ESP32-T26-G05`), origem do registro (`bancada_fisica`) e tempo em segundos desde que o nó foi energizado (`uptime_s`). |
| **Água** | `vazao_l_min`, `volume_acumulado_l`, `estado_agua` | Vazão do segundo em `L/min` (fica vazia se houver erro no cabo do sensor), volume acumulado em `L` e estado (`PARADO`, `LENTO`, `NORMAL` ou `LIMITE_EXCEDIDO`). |
| **Energia elétrica** | `offset_sct_v`, `corrente_rms_a`, `tensao_ac_v`, `potencia_ativa_w`, `consumo_acumulado_wh`, `estado_energia` | Tensão de referência da malha da garra em `V` (útil para diagnóstico técnico, normal perto de `1,65 V`), corrente em `A` (vazia se houver erro elétrico), tensão em `V` e potência em `W` (vazias também quando o visor mostra `---V`), consumo acumulado em `Wh` e estado (`PARADO`, `NORMAL`, `ALERTA_SOBRECARGA` ou `ERRO_SENSOR`). |
| **Rede Wi-Fi** | `wifi_status`, `wifi_rssi_dbm` | Classificação do sinal (`Estavel`, `Instavel`, `Critico` ou `Desconectado`) e intensidade medida em `dBm` (`0` quando desconectado). |
| **Ambiente e vibração** | `temperatura_c`, `umidade_pct`, `vibracao_pulsos_s`, `estado_vibracao` | Temperatura em `°C`, umidade em `%` (vazia no módulo atual de bancada), vibração em disparos por segundo e classificação (`NORMAL`, `VIBRACAO_LEVE`, `VIBRACAO_ALTA` ou `ERRO_RUIDO`). |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base na estrutura do arquivo gerado pelo nó físico e na regra RN12.</sup>
</div>

### 5.2. Operação remota pelo painel web

O painel web é a forma principal de acompanhar o nó. Ele mostra as mesmas medições do LCD, guarda o histórico e avisa quando alguma grandeza sai da faixa esperada, sem que alguém precise ir até o equipamento. Para abrir o painel e entrar com o seu login, siga a Seção 4.6.3.

O caminho de uma leitura até a tela é sempre o mesmo, como detalhado na Seção 1.2.5:

1. O nó mede os sensores e, a cada intervalo de publicação (5 s por padrão), envia as leituras pelo Wi-Fi ao broker MQTT.
2. O *backend* recebe as leituras do broker, confere se são válidas, guarda no banco de dados e compara com as regras de alerta.
3. O painel recebe as leituras novas e os alertas na hora e atualiza a tela sozinho.
4. No caminho inverso, um comando enviado pelo painel, como a ciência de um alerta ou a troca do intervalo, passa pelo *backend* e pelo broker até chegar ao nó.

As Figuras 5.5 a 5.11 foram capturadas na Sprint 4. Na Sprint 5, o painel ficou mais enxuto, e parte das informações passou a abrir com um clique, em textos como **Ver detalhes e orientação**. Por isso, a tela atual pode mostrar menos itens do que a figura; os passos do texto seguem a versão atual.

#### 5.2.1. Perfis de acesso e navegação

Cada usuário entra com o seu próprio login, e o painel mostra apenas as abas que fazem sentido para o perfil dele (Tabela 5.6), conforme a regra de acesso por perfil (RN18). O técnico abre direto na lista de chamados; o gestor e o analista de sustentabilidade escolhem primeiro o prédio que querem acompanhar.

<div align="center">

**Tabela 5.6 - Abas do painel por perfil de usuário**

</div>

| Perfil (exemplo de login) | Tela inicial | Abas disponíveis | O que pode fazer no nó |
| :--- | :--- | :--- | :--- |
| Técnico de manutenção (`hank.almeida`) | Chamados | Chamados, Tempo real, Histórico, Chat e Manual | Registrar a ciência dos alertas (RF031). |
| Gestão de Facilities (`beatriz.nogueira`) | Início, depois de escolher o prédio | Início, Sustentabilidade, Tempo real, Histórico, Alertas, Comandos, Prédio, Chat e Manual | Alterar o intervalo de publicação (RF030). |
| Análise de Sustentabilidade (`alice.fritz`) | Sustentabilidade, depois de escolher o prédio | Sustentabilidade, Tempo real, Histórico, Chat e Manual | Apenas consultar. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base nos perfis cadastrados no painel web.</sup>
</div>

Em todas as telas, a barra abaixo das abas mostra o prédio selecionado, o usuário logado e o botão **Sair**. Para trocar de prédio, basta escolher outro na lista **Prédio**. Hoje só o **Prédio Paulista** (`prop-01`) tem o nó físico `ESP32-T26-G05`; os demais prédios da lista são demonstrações com dados simulados e aparecem com a etiqueta **"dados simulados"** no topo da tela. Por segurança, a sessão expira depois de 30 minutos sem uso, e o painel volta à tela de login com o aviso "Sua sessão expirou por inatividade" (RNF16). No topo de todas as telas, o botão da lua liga e desliga o modo noturno, e o botão **Acessibilidade** permite escolher o tema, aumentar o tamanho do texto e reduzir as animações.

**Ajuda dentro do painel.** Ao lado do nome do usuário, o botão **Como usar a aba ...** abre um tutorial curto da aba em que você está. Ele destaca na tela cada parte importante e explica para que ela serve. Avance com **Próximo**, volte com **Anterior** e saia quando quiser pelo **✕** ou pela tecla Esc. Só aparecem os passos dos itens que estão na tela; o passo da ciência, por exemplo, só existe quando há um alerta esperando por ela. O painel também se ajusta à tela do celular: tabelas e gráficos largos rolam dentro do próprio quadro.

As abas **Chat**, **Prédio** e **Manual** apoiam o trabalho, mas não mexem no nó. Em **Chat**, a equipe troca mensagens; em **Prédio**, o gestor organiza os dados da propriedade, os andares, os ambientes e o ambiente de cada sensor, o que muda a planta da tela Início; em **Manual**, qualquer perfil consulta este manual dentro do próprio painel, com busca por palavra.

**Perfil do prédio.** Na aba **Prédio**, o gestor altera o nome, o cliente, o endereço e o número de ocupantes do prédio e pode cadastrar até 8 andares, 4 ambientes por andar e 10 sensores. Para excluir um andar ou ambiente, mova antes os sensores dele.

**Situação atual do perfil.** Na Sprint 5, o *backend* passou a guardar o perfil de cada prédio no banco de dados, com a data e o autor da última alteração; só gestores e administradores podem alterá-lo. O painel, porém, ainda não usa esse recurso: o que é salvo na aba **Prédio** continua depois de recarregar a página, mas fica só naquele navegador, e outro computador não vê a mudança.

A Figura 5.5 mostra a tela **Início** do gestor. Ela resume o estado do prédio em quatro indicadores: a situação do nó, quantas grandezas estão com leitura válida, quantos alertas estão ativos e o horário da última leitura. A planta do prédio, à direita, mostra cada sensor no lugar em que está instalado, com a cor da sua situação (verde: normal; laranja: atenção; vermelho: crítico; cinza: indisponível). Passar o mouse ou tocar em um sensor mostra a leitura atual dele, e os botões **Ver leituras em tempo real** e **Ver alertas** levam às telas das Seções 5.2.2 e 5.2.4.

<div align="center">

**Figura 5.5 - Tela Início do perfil de gestão, com o resumo do prédio e a planta com os sensores**

<img src="../assets/manual/operacao_inicio_gestor.png" alt="Tela Início do painel web com o status Online do nó, 9 de 10 grandezas válidas, 0 alertas ativos, horário da última leitura e a planta do prédio com os sensores de vazão, temperatura, corrente, tensão e vibração" width="90%">

<sup>Fonte: Material produzido pelos autores (2026), captura do painel web em execução local.</sup>

</div>

#### 5.2.2. Acompanhamento em tempo real (RF014)

A aba **Tempo real** (Figura 5.6) é a tela de acompanhamento contínuo. No topo fica o cartão do nó, com o nome do dispositivo, a propriedade, o horário da última leitura e o intervalo de publicação em uso. Abaixo, as leituras aparecem em cartões separados em quatro grupos: **Água** (vazão e volume acumulado), **Energia** (corrente, tensão, potência aparente e consumo acumulado), **Equipamentos** (temperatura, umidade e vibração) e **Conectividade** (sinal Wi-Fi). Os cartões se atualizam sozinhos a cada publicação do nó, sem recarregar a página.

<div align="center">

**Figura 5.6 - Aba Tempo real com o cartão do nó e as leituras agrupadas**

<img src="../assets/manual/operacao_tempo_real.png" alt="Aba Tempo real com o nó ESP32-T26-G05 Online e os cartões de vazão, volume, corrente em estado crítico, tensão, potência, consumo, temperatura, umidade sem leitura, vibração em atenção e sinal Wi-Fi" width="80%">

<sup>Fonte: Material produzido pelos autores (2026), captura do painel web em execução local.</sup>

</div>

**Situação do nó.** A etiqueta colorida do cartão do nó indica se ele está mandando dados (Tabela 5.7). Ela é a primeira coisa a conferir antes de confiar nos números da tela.

<div align="center">

**Tabela 5.7 - Situações do nó no painel web**

</div>

| Etiqueta | O que significa | O que fazer |
| :--- | :--- | :--- |
| **Online** (verde) | O nó está publicando normalmente. | Nada; as leituras estão atualizadas. |
| **Sem comunicação** (laranja) | Nenhuma leitura chegou nos últimos 3 intervalos de publicação, por exemplo 15 s com o intervalo padrão de 5 s (RN11). O painel também abre um alerta de comunicação. | Confira no local se o nó está ligado e o LED vermelho menor de conexão (Seção 5.1.3 e Tabela 4.3). Os números da tela são os últimos recebidos, não os atuais. |
| **Offline** (vermelho) | O nó perdeu a conexão com o broker, e o próprio broker avisou o painel. | Confira a alimentação e o Wi-Fi do nó (Seções 1.2.2 e 4.5). Esta situação, sozinha, não abre alerta (Seção 5.2.5). |
| **Aguardando** (cinza) | Nenhuma leitura foi recebida ainda desde que o painel foi aberto. | Aguarde um intervalo de publicação; se continuar assim, confira o nó. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base no painel web e na regra de negócio RN11.</sup>
</div>

**Como ler um cartão.** Cada cartão traz o nome da grandeza, uma frase curta explicando o que ela mede, o valor com a unidade, uma mensagem de situação e, embaixo, o horário da leitura e o código do sensor que a gerou (por exemplo, `S2` para a corrente). A etiqueta no canto do cartão indica se a leitura é **Válida**, **Inválida** (o sensor mandou um valor fora do possível, que é guardado, mas não entra em gráficos nem gera alerta, RN10), **Indisponível** (o nó avisou que o sensor não respondeu) ou se está **Sem leitura** (nenhuma leitura dessa grandeza chegou). Uma grandeza sem leitura aparece com um traço no lugar do número, e nunca como zero (RN12); é o caso da umidade na bancada, porque o módulo de temperatura instalado não mede umidade (Seção 1.2.1). A mensagem de situação e a cor da borda do cartão seguem a Tabela 5.8.

<div align="center">

**Tabela 5.8 - Mensagens de situação dos cartões de leitura**

</div>

| Mensagem | Cor | Quando aparece | O que fazer |
| :--- | :--- | :--- | :--- |
| **Tudo certo** | Verde | O valor está dentro da faixa normal. | Nada. |
| **Fora do esperado: acompanhe** | Laranja | Faixa de atenção: vazão entre 0,2 e 3,0 L/min (possível vazamento lento), corrente acima de 16 A, sinal Wi-Fi abaixo de -67 dBm ou vibração a partir de 5 pulsos/s. | Acompanhe a evolução e, se continuar, programe uma verificação. |
| **Crítico: acione a manutenção** | Vermelho | Faixa crítica: vazão acima de 18 L/min, corrente acima de 20 A ou sinal Wi-Fi abaixo de -85 dBm. | Acione a equipe de manutenção (Seção 5.2.4). |
| **Leitura com erro do sensor** | Laranja | O sensor respondeu com um valor impossível. | Confira a ligação do sensor no local (Seção 3.3 e Tabela 5.3). |
| **Sem leitura no momento** | Cinza | O sensor não respondeu ou a grandeza não é medida por este nó. | Confira a ligação do sensor; se for a umidade da bancada, é o comportamento esperado. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base nos limites padrão das regras de negócio RN08 (água), RN09 (energia) e RN24 (Wi-Fi) e no aviso visual de vibração do painel web.</sup>
</div>

Os cartões de volume acumulado e de consumo acumulado trazem também uma comparação para facilitar a leitura do número: o volume é convertido em galões de 20 L e a energia em cargas de celular de 15 Wh. Na Figura 5.6, por exemplo, a corrente de 21,4 A aparece em vermelho com a mensagem "Crítico: acione a manutenção", e a vibração de 18 pulsos/s aparece em laranja. No caso da vibração, a cor laranja é só um aviso visual do cartão: o limite de vibração ainda será definido com a JLL e, até lá, essa grandeza é registrada, mas não abre alerta (RN06). A temperatura segue a mesma regra e, por isso, também não tem faixa de atenção nesta versão.

#### 5.2.3. Consulta ao histórico (RF015)

A aba **Histórico** (Figura 5.7) mostra como uma grandeza variou ao longo do tempo. Ela serve para responder perguntas como "a corrente está subindo aos poucos?" ou "em que horário a vazão ficou alta?". Para consultar:

1. Em **Grandeza**, escolha o que quer ver (por exemplo, **Corrente**).
2. Em **Janela**, escolha **15 min**, **1 h** ou **6 h** para ver os últimos minutos ou horas. Para um período específico, de até 31 dias, preencha **De** e **Até** com a data e a hora e clique em **Aplicar**.
3. Leia o resumo acima do gráfico, com os valores **Mínimo**, **Média** e **Máximo** do período, e passe o mouse sobre a linha para ver o valor de cada ponto.

Abaixo do gráfico, abra **Sobre os dados do gráfico** para ver quantos pontos foram exibidos e quantos estavam sem leitura válida. Um trecho sem linha (lacuna) significa que não houve leitura válida naquele período, por exemplo com o nó desligado ou sem comunicação; o painel nunca preenche esse trecho com zero (RN12). Na Figura 5.7, o pico isolado de 21,4 A por volta das 14h22 abriu um dos alertas críticos de corrente que aparecem na Figura 5.9.

<div align="center">

**Figura 5.7 - Aba Histórico com a corrente das últimas 6 horas**

<img src="../assets/manual/operacao_historico.png" alt="Aba Histórico com a grandeza Corrente e a janela de 6 h selecionadas, resumo com mínimo de 4,42 A, média de 6,77 A e máximo de 21,4 A, e gráfico de linha com um pico às 14h22" width="90%">

<sup>Fonte: Material produzido pelos autores (2026), captura do painel web em execução local.</sup>

</div>

#### 5.2.4. Tratamento de alertas (RN16 e RF031)

Quando uma leitura entra na faixa de atenção ou na faixa crítica, a plataforma abre um alerta automaticamente, conforme as regras padrão da Tabela 5.9. As regras de atenção pedem 3 leituras seguidas fora da faixa antes de abrir o alerta, para não disparar por um valor isolado; as regras críticas abrem já na primeira leitura (RN07). Também é aberto um alerta quando o nó fica **sem comunicação** (Tabela 5.7). O alerta é **encerrado sozinho** quando 3 leituras válidas seguidas voltam à faixa normal, e continua guardado no histórico (RN15).

<div align="center">

**Tabela 5.9 - Regras padrão de alerta do nó**

</div>

| Grandeza | Atenção | Crítico | Regra de negócio |
| :--- | :--- | :--- | :---: |
| Vazão de água | Entre 0,2 e 3,0 L/min por 3 leituras seguidas (possível vazamento lento) | Acima de 18 L/min, na primeira leitura | RN08 |
| Corrente | Acima de 16 A por 3 leituras seguidas | Acima de 20 A, na primeira leitura | RN09 |
| Sinal Wi-Fi (RSSI) | Abaixo de -67 dBm por 3 leituras seguidas | Abaixo de -85 dBm, na primeira leitura | RN24 |
| Comunicação do nó | Nenhuma leitura em 3 intervalos de publicação | Não se aplica | RN11 |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base nas regras cadastradas no <i>backend</i>.</sup>
</div>

**Como o aviso chega (RF022).** Com o painel aberto, o alerta novo aparece sozinho, sem recarregar a página: na lista da aba **Chamados** do técnico, na lista da aba **Alertas** do gestor e no contador de alertas ativos da tela **Início**. O mesmo acontece quando o alerta é encerrado ou recebe a ciência. Enquanto ele continua ativo, não é aberto outro igual a cada leitura (RN15). Há três limites nesta versão:

* o aviso só aparece dentro do painel: não há e-mail, mensagem no celular nem som, então quem está com o painel fechado só vê o alerta ao abri-lo;
* o gestor recebe todos os alertas do prédio, e não só os críticos, como prevê a RN15;
* nos prédios com a etiqueta "dados simulados", a lista não se atualiza sozinha.

**Técnico: registrar a ciência na aba Chamados.** A aba **Chamados** lista os alertas de todos os prédios do técnico: primeiro os abertos, entre eles os críticos antes dos de atenção, e depois os mais recentes. Cada chamado mostra a severidade (**CRÍTICO** ou **ATENÇÃO**), se está **Em aberto** ou **Encerrado**, o prédio e o local do equipamento. O valor medido e quem registrou a ciência aparecem ao abrir **Ver valor e ciência**. Ao assumir um chamado:

1. Clique em **Registrar ciência** no chamado. A ciência fica registrada em nome do usuário logado, e, em **Ver valor e ciência**, o texto "Sem ciência registrada" passa a mostrar "Ciente:" seguido do login.
2. Confira a mensagem verde "Ciência enviada ao nó: o LED RGB pisca em branco". Ela confirma que o aviso foi enviado ao nó. No local, o LED maior fica branco por cerca de 1 s, o LCD mostra `CIENCIA ALERTA` por 3 s e um `*` fica ao lado da situação até o alerta terminar (Seção 5.1.2). Se aparecer a mensagem "Ciência registrada no sistema, mas não chegou ao nó (falha no broker)", a ciência vale no painel, mas o nó não foi avisado.
3. Se quiser, abra **Comentários** e escreva o que foi feito (por exemplo, o diagnóstico ou a ordem de serviço aberta) e clique em **Comentar**, como na Figura 5.8.

<div align="center">

**Figura 5.8 - Chamado crítico de corrente com a ciência registrada e um comentário do técnico**

<img src="../assets/manual/operacao_chamados_ciencia.png" alt="Aba Chamados do técnico com o chamado crítico de corrente em 21,4 A no Prédio Paulista, a indicação Ciente hank.almeida, a mensagem de ciência enviada ao nó e um comentário do técnico" width="90%">

<sup>Fonte: Material produzido pelos autores (2026), captura do painel web em execução local.</sup>

</div>

Registrar a ciência **não encerra o alerta**: ela só informa à equipe que alguém já está cuidando do problema. O chamado continua **Em aberto** até as leituras voltarem ao normal (RN16). O nó só aceita a ciência quando ele mesmo está em alerta de água ou de energia. Nos alertas de sinal Wi-Fi ou de comunicação, ou se a leitura já tiver voltado ao normal no local, a ciência fica registrada no painel, mas o LED não pisca.

**Gestor: acompanhar na aba Alertas.** A aba **Alertas** (Figura 5.9) mostra três contadores no topo: **Críticos ativos**, **Em atenção** e **Encerrados**. Clicar em um contador filtra a lista só com aqueles alertas; clicar de novo volta a mostrar todos. Em cada alerta aparecem a severidade, o horário de início e, quando houver, o horário de encerramento, quem registrou a ciência e quando, e os comentários do técnico. Ao abrir **Ver detalhes e orientação**, aparecem a grandeza e o valor que disparou o alerta. Nos alertas ativos, esse trecho traz também uma orientação curta em **O que fazer**: nos críticos, acionar a equipe de manutenção; nos de atenção, acompanhar a evolução e programar uma verificação se continuar. O gestor acompanha a ciência, mas quem a registra é o técnico; enquanto ninguém registrar, o alerta mostra "Aguardando a ciência do técnico responsável".

<div align="center">

**Figura 5.9 - Aba Alertas do gestor com os contadores e o histórico de alertas do nó**

<img src="../assets/manual/operacao_alertas.png" alt="Aba Alertas com 0 críticos ativos, 0 em atenção e 5 encerrados, e os alertas de corrente encerrados, um deles com a ciência registrada por hank.almeida" width="85%">

<sup>Fonte: Material produzido pelos autores (2026), captura do painel web em execução local.</sup>

</div>

**Situação atual.** Os comentários dos chamados, as mensagens da aba **Chat** e as alterações da aba **Prédio** ainda não são enviados ao servidor: ficam guardados apenas no navegador em que foram feitos. Por enquanto, outro perfil só os vê se entrar no mesmo navegador do mesmo computador. Sobre a aba **Prédio**, veja também a Seção 5.2.1.

#### 5.2.5. Alteração do intervalo de publicação (RF030)

O intervalo de publicação é o tempo entre um envio de leituras e o seguinte. O padrão é 5 s. Um intervalo curto mostra as mudanças quase na hora e é útil para acompanhar um problema que está acontecendo; um intervalo longo gasta menos rede e gera menos registros. O intervalo pode ser mudado a distância, sem reiniciar o nó, pelo perfil de gestão, na aba **Comandos** (Figura 5.10):

1. Confira se o nó está **Online** no cartão do topo. Com o nó sem comunicação, o botão de envio fica bloqueado, porque o comando não seria entregue: o nó não guarda comandos enviados enquanto está desconectado.
2. Digite o novo valor no campo **Intervalo (s)**, de 1 a 60 segundos, ou clique em um dos atalhos **5 s**, **10 s**, **30 s** ou **60 s**. Para voltar ao valor padrão, clique em **Usar padrão (5 s)**. Os atalhos e esse botão só preenchem o campo; nada é enviado ainda. Abaixo do campo, o painel explica o efeito da escolha, e um valor fora da faixa ou com casas decimais é recusado com uma mensagem no próprio campo.
3. Clique em **Aplicar intervalo** para enviar o comando ao nó.
4. Aguarde a confirmação. Logo após o envio, o novo valor aparece em **Intervalo vigente** e no cartão do nó, junto com a mensagem "Comando enviado às ... Aguardando o nó publicar a cada ... s". Quando o painel recebe duas leituras seguidas no novo ritmo, a mensagem muda para "Confirmado: o nó passou a publicar a cada ... s", o que mostra que o nó realmente aplicou a mudança.

<div align="center">

**Figura 5.10 - Aba Comandos com o intervalo alterado para 30 s e a lista dos últimos comandos**

<img src="../assets/manual/operacao_comandos.png" alt="Aba Comandos com o campo Intervalo em 30 s, o botão Aplicar intervalo, os atalhos 5, 10, 30 e 60 s, a mensagem de comando enviado e a lista Últimos comandos com o intervalo de 30 s e a ciência de alerta, ambos enviados ao nó" width="90%">

<sup>Fonte: Material produzido pelos autores (2026), captura do painel web em execução local.</sup>

</div>

A lista **Últimos comandos**, que abre com um clique, mostra os cinco comandos mais recentes enviados ao nó, incluindo as ciências de alerta registradas pelos técnicos, com quem enviou, o horário e a situação (Tabela 5.10).

<div align="center">

**Tabela 5.10 - Situações de um comando enviado ao nó**

</div>

| Situação | O que significa | O que fazer |
| :--- | :--- | :--- |
| **Enviado ao nó** | O comando foi entregue ao broker, que o repassa ao nó. | Aguardar a confirmação (passo 4). |
| **Registrado, mas o backend está sem conexão com o broker** | O pedido foi guardado, mas não saiu do servidor. | Avisar o responsável pela aplicação web para conferir a conexão do *backend* com o broker (Seção 4.6.2). |
| **Falha ao publicar no broker** | O servidor tentou enviar, mas não conseguiu entregar o comando ao broker. | Tentar de novo em alguns segundos; se repetir, avisar o responsável pela aplicação web. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base no painel web.</sup>
</div>

Se, depois de cerca de 3 intervalos novos, o nó não mudar o ritmo, o painel mostra "O comando foi enviado, mas o nó não mudou a cadência. Confira o LCD e o Monitor Serial do nó". Nesse caso, confira no local a Tela 1 do LCD e as mensagens do Monitor Serial (Seção 5.1.2 e Tabela 4.3). Ao aumentar o intervalo, lembre que o tempo para o nó ser considerado **sem comunicação** também aumenta: com 60 s, por exemplo, isso só acontece depois de 3 minutos sem leitura.

**Cuidado com intervalos de 8 s ou mais.** Se o nó perder a energia ou o Wi-Fi, o broker avisa a queda em cerca de 20 a 25 s, e a etiqueta muda para **Offline** antes de se completarem os 3 intervalos. Nesta versão, a situação **Offline** não abre alerta. Com intervalos longos, portanto, confira a etiqueta do nó, e não só a lista de alertas. Com o padrão de 5 s, o alerta de comunicação é aberto normalmente (RF043 e RN11).

#### 5.2.6. Relatório de sustentabilidade e exportação em CSV

A aba **Sustentabilidade** (Figura 5.11) reúne o consumo do prédio para apoiar relatórios de ESG e de certificação LEED. Para consultar:

1. Em **Período**, escolha os últimos 7, 30 ou 90 dias ou um intervalo de datas de até 366 dias.
2. Leia os quatro indicadores principais: energia, água, emissões e cobertura.
3. Abra **Ver mais indicadores** para ver os números por área, por pessoa e de carbono, explicados na Tabela 5.11.
4. Nos gráficos, veja o consumo de cada dia. Barras claras são leituras anotadas à mão, e dia sem barra não teve leitura.
5. Abra **Comparar com os outros prédios** para ver os seus prédios lado a lado, com o maior EUI e o maior WUI em destaque. Use os números por pessoa para comparar prédios com lotações diferentes.
6. Clique em **Exportar CSV** para baixar os dados do período.

<div align="center">

**Figura 5.11 - Aba Sustentabilidade com os indicadores do período e a comparação entre prédios**

<img src="../assets/manual/operacao_sustentabilidade.png" alt="Aba Sustentabilidade do Prédio Paulista com consumo de energia e água dos últimos 30 dias, índices EUI e WUI, gráficos de consumo diário, botão Exportar CSV e tabela de comparação entre três prédios" width="85%">

<sup>Fonte: Material produzido pelos autores (2026), captura do painel web em execução local.</sup>

</div>

<div align="center">

**Tabela 5.11 - Indicadores da aba Sustentabilidade**

</div>

| Indicador | Unidade | O que mostra | Como é calculado |
| :--- | :---: | :--- | :--- |
| **Energia** e **Água** | kWh e m³ | Consumo total no período. | Soma dos dias com leitura. |
| **Emissões** | kg CO2e | Gases de efeito estufa associados à energia elétrica consumida. CO2e (CO2 equivalente) é a unidade que reúne esses gases em um só número. | Energia (kWh) × 0,0385 kg CO2e/kWh<sup>[1](#ref-o1)</sup>. Por exemplo, 1.000 kWh correspondem a 38,5 kg CO2e. |
| **Cobertura** | % | Quanto do período tem leitura. Com cobertura baixa, os totais ficam menores que o consumo real. | Dias com leitura ÷ dias do período. |
| **EUI** e **WUI** | kWh/m²·ano e L/m²·ano | Energia e água por área, para comparar prédios de tamanhos diferentes. | Consumo ÷ área, projetado para 365 dias a partir dos dias com leitura. |
| **Energia por ocupante** e **Água por ocupante** | kWh/pessoa·dia e L/pessoa·dia | Consumo médio de cada pessoa por dia. | Consumo ÷ número de ocupantes ÷ dias com leitura. |
| **Intensidade de carbono** | kg CO2e/m²·ano | Emissões por área. | EUI × 0,0385. |
| **Leitura automática** | % | Quanto das leituras veio dos sensores, e não de anotação manual. | Dias com leitura por sensor ÷ dias com leitura. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base no código do painel web.</sup>
</div>

O fator 0,0385 é a média de 2023 do Sistema Interligado Nacional, a rede elétrica que abastece a maior parte do país. Ele muda a cada ano e está fixo no painel; confira o valor vigente antes de usar o resultado em um relatório oficial. O cálculo considera só a energia elétrica comprada (escopo 2): não inclui, por exemplo, geradores a diesel ou o gás dos equipamentos de ar-condicionado. É uma estimativa para acompanhamento interno, e não uma certificação.

O arquivo CSV traz uma linha por dia, com a água, a energia, a origem da leitura, a água e a energia por pessoa e o CO2e. A última linha registra a fórmula do CO2e. As colunas são separadas por ponto e vírgula, com vírgula nos decimais, e abrem direto no Excel em português. Dia sem leitura fica em branco, nunca com zero (RN12).

**Situação atual.** Nesta versão, os números da aba **Sustentabilidade** e o arquivo CSV exportado são dados de demonstração gerados pelo próprio painel, inclusive no Prédio Paulista, porque o painel ainda não busca esses totais no *backend*. Não os use em relatórios reais. O número de ocupantes desses cálculos também é fixo (120 no Prédio Paulista) e não muda quando é alterado na aba **Prédio**. As abas **Tempo real**, **Histórico**, **Alertas**, **Chamados** e **Comandos** já usam os dados reais do nó.

#### 5.2.7. Leituras imprecisas e erros

Alguns cuidados ajudam a não tirar conclusões erradas dos números do painel.

* **O valor da tela é o do último envio.** O painel mostra a leitura mais recente que o nó publicou, com o horário embaixo do cartão. Pequenas diferenças em relação ao LCD do nó são normais, porque o LCD acompanha a medição no local e o painel só recebe uma leitura a cada intervalo de publicação.
* **Nó sem comunicação.** Com a etiqueta **Sem comunicação** ou **Offline** (Tabela 5.7), os cartões continuam mostrando os últimos valores recebidos, com o horário deles, e não os valores de agora (RN11).
* **Queda do Wi-Fi.** Sem rede, o nó continua medindo e gravando as leituras no cartão MicroSD (Seção 5.1.4). Quando a conexão volta, ele reenvia ao painel só as últimas 60 leituras, cerca de 30 s no intervalo padrão de 5 s. O restante do período aparece como lacuna no **Histórico** e só pode ser consultado no arquivo CSV do cartão.
* **Valor estranho por causa da instalação.** Corrente perto de 0 A com o equipamento ligado costuma indicar que a garra do sensor abraça a fase e o neutro juntos; vazão zero com a água correndo costuma indicar o sensor de fluxo instalado com a seta ao contrário. A forma correta de instalar cada sensor está na Seção 3.3, e o checklist da Tabela 3.3 ajuda a conferir.
* **Cartão colorido sem alerta aberto.** A cor do cartão muda a cada leitura, mas o alerta de atenção só abre depois de 3 leituras seguidas fora da faixa (RN07). Um cartão laranja por um instante, sem alerta na aba Alertas ou Chamados, indica uma oscilação isolada.
* **Leitura inválida, indisponível ou ausente.** Essas leituras nunca aparecem como zero: ficam como lacuna no gráfico e não entram nos alertas nem nas médias (RN10 e RN12). Se uma grandeza ficar assim por muito tempo, confira a ligação do sensor (Seção 3.3 e Tabela 5.3).
* **Umidade e temperatura.** O protótipo não tem sensor físico de umidade: o módulo instalado (BMP280) mede só a temperatura, com precisão de cerca de 1 °C (Tabela 1.1). O nó publica a umidade sem valor e como indisponível (Seção 1.2.4), e o painel mostra **Sem leitura no momento**. Medir a umidade com um BME280 é um próximo passo, fora do escopo desta versão.
* **Vibração em pulsos por segundo.** O sensor HW-072 informa quantas vezes vibrou em cada segundo, não a força da vibração (Seção 1.2.1). O número serve para comparar o equipamento com o comportamento normal dele mesmo: um aumento constante ao longo dos dias no Histórico é sinal de desgaste.

Para falhas do nó, da conexão ou do painel, consulte também a Seção 7.

#### 5.2.8. Rotina de uso sugerida

Para tirar proveito do painel sem precisar ficar olhando a tela o tempo todo, sugerimos a rotina abaixo.

* **Técnico, no início do turno:** abrir **Chamados**, registrar a ciência dos chamados em aberto que for assumir e comentar o que foi feito ao terminar cada atendimento.
* **Técnico, durante o atendimento:** acompanhar o equipamento na aba **Tempo real** e confirmar que a leitura voltou para **Tudo certo** antes de deixar o local.
* **Gestor, uma vez por dia:** abrir **Início** e **Alertas**, conferir se há críticos ativos sem ciência e se o nó está **Online**.
* **Gestor, quando houver um problema em andamento:** se o intervalo estiver acima do padrão, reduzi-lo para 5 s ou 10 s em **Comandos** e, depois de resolvido, voltar ao valor anterior para economizar rede.
* **Analista de sustentabilidade, no fechamento do mês:** consultar a aba **Sustentabilidade** com o período de 30 dias, conferir a cobertura, comparar os prédios pelo consumo por pessoa e exportar o CSV. Enquanto os dados forem de demonstração (Seção 5.2.6), use essa rotina apenas como treino.

### Referências da Seção 5
<a id="ref-o1"></a>[1] BRASIL. Ministério da Ciência, Tecnologia e Inovação. **Fatores de emissão**. Brasília, DF: MCTI, [2026]. Disponível em: https://www.gov.br/mcti/pt-br/acompanhe-o-mcti/sirene/dados-e-ferramentas/fatores-de-emissao. Acesso em: 15 dez. 2026.

---

## 6. Como Descartar Este Dispositivo

O nó de monitoramento é um equipamento eletroeletrônico e, ao fim da vida útil, **não deve ser jogado no lixo comum nem na coleta seletiva de recicláveis domésticos**. Placas de circuito, soldas, displays e componentes eletrônicos contêm metais como chumbo, cobre e estanho, além de plásticos com retardantes de chama, que contaminam o solo e a água quando vão para aterros comuns<sup>[1](#ref-m1)</sup>. No Brasil, a Política Nacional de Resíduos Sólidos (PNRS, Lei nº 12.305/2010) responsabiliza fabricantes, comerciantes e consumidores pela destinação adequada desses resíduos<sup>[2](#ref-m2)</sup>, e o Decreto nº 10.240/2020 regulamenta a logística reversa de produtos eletroeletrônicos e de seus componentes<sup>[3](#ref-m3)</sup>.

Esta seção segue a ordem de prioridade da PNRS: primeiro **reaproveitar**, depois **reciclar** e, só por último, **descartar**<sup>[2](#ref-m2)</sup>. Ela está organizada assim:

- **Seção 6.1:** cuidados antes de desmontar o nó.
- **Seção 6.2:** materiais tóxicos e de risco, o que acontece quando são descartados de forma errada e como cada componente é classificado (Alto, Médio ou Baixo).
- **Seção 6.3:** materiais utilizados, vida útil e método de descarte de cada componente (Tabela 6.2).
- **Seção 6.4:** o que pode ser reaproveitado.
- **Seção 6.5:** onde entregar o material.

O protótipo atual não usa pilhas nem baterias. Se uma versão futura incluir bateria, ela deverá ser retirada do equipamento e entregue em um ponto de coleta de pilhas e baterias, conforme a Resolução CONAMA nº 401/2008<sup>[4](#ref-m4)</sup>.

> **Resumo para quem vai descartar o nó:**
> 1. Desligue tudo, apague o cartão microSD e a memória do ESP32 e cancele as senhas do nó (Seção 6.1).
> 2. Separe as placas, o display, os LEDs e a fonte, que contêm materiais tóxicos ou carga perigosa, e os capacitores, os cabos e o cartão, que exigem cuidado no manuseio (Seção 6.2).
> 3. Teste o que pode ser reaproveitado (Seção 6.4).
> 4. Entregue o restante em um ponto de recebimento de eletroeletrônicos, nunca no lixo comum (Seção 6.5).

### 6.1. Cuidados antes de desmontar
1. **Desligue a alimentação.** Desconecte o cabo de força da tomada, a fonte de 5 V e o cabo USB antes de tocar no circuito. O módulo ZMPT101B e o cabo de força são ligados à rede elétrica (127 V ou 220 V) e oferecem risco de choque enquanto estiverem conectados.
2. **Retire o SCT-013-030 do condutor monitorado** somente com o circuito desligado e abra a garra com cuidado, sem forçar a trava plástica.
3. **Aguarde cerca de 1 minuto** após desligar para que os capacitores eletrolíticos se descarreguem. No protótipo, eles são de baixa tensão nominal (25 V a 50 V) e operam abaixo de 5 V, sem risco elevado, mas não devem ser furados, aquecidos ou esmagados, porque contêm eletrólito líquido.
4. **Não abra a fonte de 5 V.** Dentro dela, o capacitor ligado ao lado da rede elétrica pode manter uma tensão perigosa mesmo depois de a fonte sair da tomada. Entregue-a inteira, com o cabo.
5. **Apague os dados do cartão microSD.** O cartão guarda o histórico de medições do prédio em arquivo CSV. Antes de reaproveitá-lo ou descartá-lo, copie os dados necessários e formate o cartão. Se ele não for reaproveitado, inutilize-o fisicamente, cortando-o ao meio. Isso evita o acesso indevido aos dados de consumo do cliente.
6. **Apague a memória do ESP32 e cancele as senhas do nó.** O programa gravado na placa guarda o nome e a senha do Wi-Fi e o usuário e a senha do broker. Com o cabo de força fora da tomada, ligue a placa ao computador só pelo cabo USB e execute `python -m esptool --port COM5 erase_flash`, trocando `COM5` pela porta do nó (Seção 4.1, passo 5); o comando exige o Python e é instalado com `pip install esptool`. Depois, exclua o usuário do nó no broker (Seção 4.2, passo 3) e peça à TI do prédio que troque a senha do Wi-Fi ou retire o acesso do nó. Cancele as senhas mesmo que a placa não ligue mais, porque a memória ainda pode ser lida. Se o nó for reaproveitado, grave o programa de novo com credenciais novas.
7. **Manuseie o LCD com cuidado.** O display tem uma tela de vidro que pode se quebrar e causar cortes. Se quebrar, recolha os fragmentos com luvas e embale-os em papelão antes de enviar o display ao ponto de coleta.
8. **Separe os componentes por grupo**, conforme a coluna "Método de descarte" da Tabela 6.2, em sacos ou caixas identificados. Não misture eletrônicos com plásticos ou papéis.

### 6.2. Materiais tóxicos e riscos do descarte incorreto
Alguns componentes do nó contêm substâncias tóxicas ou guardam carga elétrica perigosa. Outros só causam dano quando são manuseados ou descartados de forma errada. A Tabela 6.1 mostra onde está cada material de risco, o que acontece no descarte incorreto e como evitar o problema. Na Tabela 6.2, o risco de cada componente segue esta separação:

- **Alto:** contém substância tóxica, como o chumbo das soldas das placas, retardantes de chama, metais dos LEDs ou cristal líquido, ou guarda carga perigosa, como a fonte. É o caso das placas dos módulos, do display, dos LEDs e da fonte.
- **Médio:** contém pouca ou nenhuma substância tóxica, mas oferece risco se for manuseado ou descartado de forma errada. É o caso dos capacitores, que podem vazar eletrólito; dos cabos e jumpers, cujo PVC libera gases tóxicos se for queimado; dos resistores, que podem ter um pouco de chumbo nos terminais e se perdem com facilidade no lixo comum; do cartão microSD, por causa dos dados; do YF-S201, que tem só uma pequena placa e fio de PVC; e do SCT-013-030, com fio de PVC e núcleo de ferrite que se quebra em cacos cortantes.
- **Baixo:** plástico, metal ou papel sem substância perigosa relevante.

<div align="center">

**Tabela 6.1 - Materiais tóxicos e de risco no descarte do nó de monitoramento**

</div>

| Material de risco | Onde está no nó | O que acontece no descarte incorreto | Como evitar |
| :--- | :--- | :--- | :--- |
| **Chumbo das soldas** | Placas de todos os módulos: ESP32, sensores, LCD, conversor de nível, módulo MicroSD e fonte | No aterro comum, a chuva leva o chumbo ao solo e à água subterrânea. O chumbo é tóxico para o sistema nervoso e se acumula no organismo<sup>[1](#ref-m1)</sup>. A diretiva europeia RoHS limita o chumbo a 0,1 % da massa dos materiais<sup>[5](#ref-m5)</sup>, mas os módulos genéricos do protótipo não declaram essa conformidade, por isso devem ser tratados como se contivessem chumbo. | Entregar as placas inteiras em ponto de eletroeletrônicos. Não raspar nem derreter a solda. |
| **Retardantes de chama bromados** | Laminado das placas de circuito (FR-4) e carcaças plásticas | Quando queimados, formam dioxinas e furanos, compostos tóxicos que permanecem no ambiente<sup>[1](#ref-m1)</sup>. | Nunca queimar placas, carcaças ou cabos. |
| **Metais dos LEDs** (arsênio, chumbo, cobre e níquel) | LED RGB, LED de conectividade, LEDs dos módulos e luz de fundo do LCD | Em ensaio de laboratório, LEDs vermelhos de baixa intensidade liberaram chumbo acima do limite que classifica um resíduo como perigoso<sup>[6](#ref-m6)</sup>. | Juntar os LEDs aos componentes discretos, em saco fechado, e entregar com os eletrônicos. |
| **Cristal líquido** | Display LCD 16×2 | Os monômeros de cristal líquido são persistentes e bioacumuláveis: não se degradam no ambiente e se acumulam nos seres vivos<sup>[7](#ref-m7)</sup>. Uma tela quebrada também causa cortes. | Entregar o display inteiro. Se quebrar, embalar os cacos em papelão. |
| **Eletrólito líquido e carga armazenada** | Capacitores eletrolíticos de 10 µF e 2,2 µF e capacitores internos da fonte de 5 V | O eletrólito vaza se o capacitor for furado, aquecido ou esmagado e irrita a pele e os olhos. O capacitor da fonte ligado à rede pode guardar carga perigosa. | Não furar, aquecer nem esmagar capacitores. Não abrir a fonte. |
| **PVC dos cabos** | Jumpers, cabo USB, cabo de força, cabo da fonte e fios do YF-S201 e do SCT-013-030 | Queimar os cabos para retirar o cobre libera gases tóxicos e corrosivos<sup>[1](#ref-m1)</sup>. | Entregar os cabos inteiros: o ponto de coleta recupera o cobre sem queima. |
| **Dados de medição e senhas** | Cartão microSD e memória do ESP32 | Terceiros podem ler o histórico de consumo do edifício ou usar as senhas do Wi-Fi e do broker. | Apagar ou inutilizar o cartão, apagar a memória do ESP32 e cancelar as senhas (Seção 6.1). |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base nas referências indicadas na tabela.</sup>
</div>

### 6.3. Materiais, vida útil e método de descarte de cada componente
A Tabela 6.2 reúne, para cada componente da Tabela 1.1, para a antena, para os cabos e para os materiais de instalação:

- **Materiais utilizados:** de que o componente é feito.
- **Vida útil estimada e quando trocar:** por quanto tempo se espera que o componente funcione e qual sinal indica que ele deve ser substituído e descartado.
- **Método de descarte:** para onde ele vai e o que fazer antes da entrega.
- **Risco no descarte:** **Alto**, **Médio** ou **Baixo**, conforme a separação da Seção 6.2.

A tabela trata só de componentes físicos. Os itens de software e serviços da Tabela 1.1, como a Arduino IDE, o Wokwi, o broker e a aplicação web, ficam de fora porque não geram resíduo.

A vida útil considera o nó ligado o tempo todo, dentro da caixa plástica, em uma casa de máquinas a cerca de 35 °C. Os valores vêm dos *datasheets* dos fabricantes ou de cálculos feitos a partir deles. Quando o fabricante não informa a vida útil, a tabela indica "acompanha a vida do nó" e o sinal de desgaste a observar. **São estimativas, e não uma garantia:** vários módulos são genéricos, sem fabricante identificado, e por isso alguns valores vêm de um componente equivalente; nenhum foi confirmado em ensaio de durabilidade pelo grupo. Para validar uma estimativa, é preciso identificar o fabricante e o modelo da peça, registrar a temperatura e as horas de uso reais e acompanhar várias unidades até a troca. Até lá, decida a troca pelo sinal de desgaste. O detalhamento de cada estimativa está no levantamento técnico do grupo ([`outros/levantamento_materiais_vida_util_descarte.md`](outros/levantamento_materiais_vida_util_descarte.md)). Nesta tabela, "ponto de eletroeletrônicos" é um dos locais de entrega da Seção 6.5.

<div align="center">

**Tabela 6.2 - Materiais utilizados, vida útil e método de descarte dos componentes do nó**

</div>

| Componente (qtd.) | Materiais utilizados | Vida útil estimada e quando trocar | Método de descarte | Risco no descarte |
| :--- | :--- | :--- | :--- | :---: |
| **ESP32-WROOM-32U com antena externa** (1) | Placa de fibra de vidro e resina epóxi (FR-4) com trilhas de cobre, chip de silício, memória, blindagem metálica, conector micro-USB, pinos e soldas; antena com cabo coaxial e conector U.FL. | Acompanha a vida do nó: não tem peças de desgaste além dos conectores. O micro-USB suporta no mínimo 10 mil conexões<sup>[8](#ref-m8)</sup>, e o conector da antena, cerca de 30<sup>[9](#ref-m9)</sup>, por isso a antena não deve ser desconectada sem necessidade. **Trocar se** a placa não ligar, não aceitar gravação ou não conectar ao Wi-Fi com sinal bom (Seção 1.2.3). | Apagar a memória e cancelar as senhas (Seção 6.1). Depois, reaproveitar (Tabela 6.3) ou entregar inteiro em ponto de eletroeletrônicos. Guardar a antena para reuso. | **Alto** |
| **Módulo de temperatura GY-BME/BMP280** (1) | Placa de fibra de vidro (FR-4), sensor de silício em cápsula metálica, peças soldadas na superfície da placa, pinos e soldas. | Acompanha a vida do nó. Conferir uma vez por ano com um termômetro de referência. **Trocar se** a diferença passar de ±1 °C. Em uma versão futura com o BME280, conferir também a umidade, que deriva até 0,5 %UR por ano<sup>[10](#ref-m10)</sup>. | Ponto de eletroeletrônicos, junto com as demais placas. | **Alto** |
| **Sensor de vibração HW-072** (1) | Placa de fibra de vidro (FR-4); chave de mola com carcaça plástica, mola de cobre fosforoso, pino de latão dourado e resina epóxi<sup>[11](#ref-m11)</sup>; chip comparador (LM393); LEDs e soldas. | **É o componente de menor vida útil do nó.** A chave de mola suporta 200 mil disparos ou mais de 50 mil horas<sup>[11](#ref-m11)</sup>. A 1 disparo por segundo, com o motor ligado 8 h por dia, os 200 mil disparos garantidos pelo fabricante se esgotam em cerca de uma semana. Conferir toda semana. **Trocar se** a vibração ficar zerada com o motor ligado ou for contada com o motor parado. | Ponto de eletroeletrônicos, junto com as demais placas. | **Alto** |
| **Sensor de fluxo YF-S201** (1) | Corpo de *nylon*, rotor de plástico rígido (POM), eixo de aço inox, ímã, sensor de efeito Hall em pequena placa e fio de PVC<sup>[12](#ref-m12)</sup>. | No mínimo 300 mil ciclos de abertura e fechamento da água<sup>[13](#ref-m13)</sup>, cerca de 8 anos a 100 ciclos por dia; sedimentos na água reduzem esse tempo. **Trocar se** vazar, travar ou divergir do hidrômetro do prédio mais que a precisão do sensor (±10 %). | Secar, retirar os adaptadores e a fita veda-rosca e entregar inteiro em ponto de eletroeletrônicos. Como tem sensor eletrônico e ímã, não vai para a coleta de plástico. | Médio |
| **Transformador de corrente SCT-013-030 e conector P2** (1 + 1) | SCT-013-030: carcaça plástica antichama, núcleo de ferrite, bobina de cobre, cabo e plugue P2 metálico<sup>[14](#ref-m14)</sup>. Conector P2: plástico e contatos metálicos. | Acompanham a vida do nó; a garra do SCT-013-030 suporta no mínimo 1.000 aberturas<sup>[14](#ref-m14)</sup>. **Trocar se** a trava não fechar, o núcleo trincar ou a leitura divergir de um alicate amperímetro. | Entregar inteiros em ponto de eletroeletrônicos. Não abrir o sensor nem forçar o núcleo de ferrite, que se quebra em cacos cortantes. | Médio |
| **Módulo de tensão LM358 / ZMPT101B** (1) | Placa de fibra de vidro (FR-4), transformador encapsulado (núcleo metálico, bobinas de cobre e resina), chip amplificador (LM358), bornes de parafuso e soldas. | Acompanha a vida do nó; o fabricante não informa a vida útil. **Trocar se** a tensão medida divergir do multímetro mesmo após a recalibração, ou se a placa tiver marcas ou cheiro de queimado. | Soltar o cabo de força e entregar em ponto de eletroeletrônicos. Não desmontar o transformador. | **Alto** |
| **Display LCD 16×2 com interface I²C** (1) | Duas lâminas de vidro com película de óxido de índio e estanho, cristal líquido, filmes polarizadores, luz de fundo de LED, moldura metálica, placa do controlador e módulo PCF8574. | Acompanha a vida do nó; o fabricante não informa a vida útil, e o primeiro desgaste é a perda de brilho da luz de fundo. **Trocar se** a luz apagar, faltarem caracteres ou surgirem manchas escuras, sinal de vazamento do cristal líquido. | Entregar inteiro em ponto de eletroeletrônicos. Se a tela quebrar, embalar os cacos em papelão. | **Alto** |
| **Conversor de nível lógico e módulo leitor MicroSD** (1 + 1) | Placas de fibra de vidro (FR-4) com transistores, resistores, soquete metálico com mola, pinos e soldas. | Acompanham a vida do nó; o fabricante não informa a vida útil. **Trocar se** o LCD ou o cartão deixarem de ser reconhecidos mesmo depois de trocados por unidades que funcionam. | Ponto de eletroeletrônicos, junto com as demais placas. | **Alto** |
| **LED RGB e LED vermelho de conectividade** (1 + 1) | Chip semicondutor, fios de ouro, terminais metálicos e resina epóxi, com arsênio, chumbo, cobre e níquel<sup>[6](#ref-m6)</sup>. | Duram mais que o nó: operam com cerca de 6 mA, bem abaixo do limite usual de 20 mA dos LEDs de 5 mm. **Trocar se** uma cor não acender ou ficar fraca. | Juntar aos componentes discretos, em saco fechado, e entregar em ponto de eletroeletrônicos. | **Alto** |
| **Botão tátil de 6×6 mm** (1) | Base plástica, cúpula de contato e terminais metálicos. | De 100 mil a 1 milhão de toques, nas chaves de referência<sup>[15](#ref-m15)</sup>; a 20 toques por dia, são mais de 13 anos. **Trocar se** a troca de telas falhar ou pular telas. | Saco de componentes discretos, entregue em ponto de eletroeletrônicos. | Baixo |
| **Resistores de 10 kΩ e de 220 Ω** (6 + 5) | Corpo cerâmico com filme de carbono, terminais metálicos estanhados e tinta. | Duram mais que o nó: dissipam no máximo cerca de 8 mW, 3 % do limite de 1/4 W. **Trocar se** estiverem escurecidos, trincados ou fora do valor no multímetro. | Saco de componentes discretos, entregue em ponto de eletroeletrônicos. | Médio |
| **Capacitores eletrolíticos de 10 µF e de 2,2 µF** (1 + 1) | Lata e folhas de alumínio, papel com eletrólito líquido, vedação de borracha e capa plástica. | De cerca de 7 anos (modelo de 85 °C) a 13 a 15 anos (modelo de 105 °C), pela regra de que a vida dobra a cada 10 °C abaixo da temperatura máxima do capacitor<sup>[16](#ref-m16)</sup>. **Trocar se** o topo estufar ou houver vazamento. | Saco fechado, entregue em ponto de eletroeletrônicos. Não furar, aquecer nem esmagar. | Médio |
| **Jumpers macho-macho e macho-fêmea** (15 + 20) | Fio de cobre, isolamento de PVC e terminais metálicos. | O fabricante não informa a vida útil; podem ser reaproveitados enquanto estiverem em bom estado. **Trocar se** o terminal estiver frouxo, o fio partido ou a leitura oscilar ao mexer no fio. | Reaproveitar ou entregar em ponto de eletroeletrônicos. Não queimar para retirar o cobre. | Médio |
| **Protoboard de 830 pontos** (1) | Plástico ABS, molas de contato de bronze fosforoso niqueladas e fita adesiva. | Contatos especificados para 50 mil inserções na protoboard de referência<sup>[17](#ref-m17)</sup>; usada só no protótipo. **Trocar se** os componentes ficarem frouxos ou houver mau contato. | Reaproveitar. Se estiver danificada, entregar em ponto de eletroeletrônicos, porque os contatos metálicos impedem a reciclagem como plástico. | Baixo |
| **Cartão microSDHC de 32 GB** (1) | Chips de memória e controlador em resina plástica, com contatos dourados. | Acompanha a vida do nó: grava de 4 a 5,5 GB por ano, pouco para a memória. O risco maior é corromper o arquivo em quedas de energia. **Trocar ao** primeiro erro de gravação ou se o arquivo ficar ilegível. | Apagar ou cortar ao meio (Seção 6.1) e entregar junto com os eletrônicos. | Médio (dados) |
| **Fonte de 5 V / 2 A com cabo** (1) | Carcaça plástica, placa com transformador, capacitores e semicondutores, cabo de cobre com PVC e pinos de latão. | Cerca de 3,7 anos em uso contínuo, limitada pelos capacitores internos, que trabalham mais quentes<sup>[16](#ref-m16)</sup>. **Trocar se** a saída sair da faixa de 4,75 V a 5,25 V no multímetro ou se o ESP32 reiniciar sozinho. | Entregar inteira em ponto de eletroeletrônicos. **Não abrir.** | **Alto** |
| **Cabo USB micro-USB e cabo de força** (1 + 1) | Condutores de cobre, isolamento de PVC e plugues com contatos metálicos. | Acompanham a vida do nó; o conector micro-USB suporta no mínimo 10 mil conexões<sup>[8](#ref-m8)</sup>. **Trocar se** o isolamento rachar, houver cobre aparente ou mau contato. | Entregar em ponto de eletroeletrônicos, que recupera o cobre. Não queimar. | Médio |
| **Materiais de instalação e embalagens** (Seção 3.1) | Caixa plástica, abraçadeiras de *nylon*, fitas adesivas, fita veda-rosca, parafusos, adaptadores de rosca, etiquetas, papel e papelão. | Conferir uma vez por ano. **Trocar** abraçadeiras ressecadas e caixa trincada; trocar a fita veda-rosca sempre que a conexão hidráulica for desfeita. | Coleta seletiva, separando plástico, metal e papel. Antes da entrega, confirmar com quem recebe se aceita as abraçadeiras, os adaptadores de PVC, as fitas e as sobras de material. O que não for aceito vai para o lixo comum, como rejeito, o que costuma ser o caso das fitas e das etiquetas. | Baixo |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base no levantamento de materiais, vida útil e descarte do grupo e nas referências indicadas na tabela.</sup>
</div>

**Rotina de conferência.** Para identificar a hora de trocar cada componente, confira:
* **toda semana:** o sensor de vibração HW-072;
* **uma vez por ano:** o módulo de temperatura, comparando-o com um termômetro de referência; o YF-S201, comparando-o com o hidrômetro do prédio; a tensão de saída da fonte; e, por inspeção visual, os capacitores, os cabos e os materiais de instalação;
* **a cada manutenção:** o cabo de força e os conectores.

### 6.4. Reaproveitamento
Antes do descarte, verifique se os componentes ainda funcionam. Os itens listados na Tabela 6.3 podem ser testados e reutilizados em novos nós, em protótipos ou em atividades de ensino, o que prolonga a vida útil do material e evita a geração de resíduos.

<div align="center">

**Tabela 6.3 - Componentes reaproveitáveis do nó de monitoramento**

</div>

| Componente | Como verificar antes de reaproveitar |
| :--- | :--- |
| ESP32-WROOM-32U e antena externa | Apagar a memória e cancelar as senhas do uso anterior (Seção 6.1). Depois, gravar um programa de teste e verificar o funcionamento do Wi-Fi e da porta serial. |
| Sensores YF-S201, SCT-013-030 e ZMPT101B | Comparar as leituras com um medidor de referência, como na calibração do protótipo. |
| Módulos de temperatura (GY-BME/BMP280) e de vibração (HW-072) | Conferir no Monitor Serial se o sensor de temperatura é encontrado no barramento I²C e se a leitura é próxima à de um termômetro. Tocar levemente o HW-072 e verificar se o LED do módulo pisca e se os disparos são contados. Como a chave de mola do HW-072 tem vida limitada (Tabela 6.2), reaproveitá-lo apenas em bancada ou em ensino. |
| Display LCD 16×2, módulo MicroSD e conversor de nível lógico | Repetir as telas de diagnóstico da inicialização do firmware. |
| Protoboard, jumpers, resistores, LEDs e botão | Conferir visualmente se não há contatos frouxos, terminais quebrados ou isolamento danificado. |
| Fonte de 5 V, cabo USB e cabo de força | Conferir se o isolamento está íntegro e se a fonte entrega a tensão correta, com um multímetro. |
| Cartão microSD | Formatar em FAT32 e testar a gravação de um arquivo. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

### 6.5. Onde descartar
* **Pontos de logística reversa de eletroeletrônicos:** o sistema previsto no Decreto nº 10.240/2020 mantém pontos de recebimento em lojas e redes de varejo<sup>[3](#ref-m3)</sup>. A entidade gestora Green Eletron disponibiliza em seu site a busca do ponto mais próximo<sup>[18](#ref-m18)</sup>.
* **Ecopontos municipais:** em São Paulo, os Ecopontos da prefeitura recebem gratuitamente pequenos volumes de resíduos<sup>[19](#ref-m19)</sup>. Antes de ir, confirme pelo telefone 156 se a unidade aceita eletroeletrônicos.
* **Ambiente corporativo:** nos edifícios administrados pela JLL, os nós retirados de operação devem seguir o procedimento de descarte de resíduos eletroeletrônicos do próprio edifício ou do cliente. A entrega deve ser feita a uma empresa licenciada que emita o Manifesto de Transporte de Resíduos (MTR) e o Certificado de Destinação Final (CDF) pelo sistema MTR do SINIR<sup>[20](#ref-m20)</sup>. O CDF é o comprovante de que o resíduo teve destino adequado. As empresas que desmontam eletroeletrônicos para reciclagem devem seguir a ABNT NBR 16156, norma com requisitos ambientais e de segurança do trabalho para essa atividade<sup>[21](#ref-m21)</sup>.

### Referências da Seção 6
<a id="ref-m1"></a>[1] FORTI, Vanessa *et al*. **The Global E-waste Monitor 2020**: quantities, flows and the circular economy potential. Bonn: United Nations University; Genebra: International Telecommunication Union; Roterdã: International Solid Waste Association, 2020.<br>
<a id="ref-m2"></a>[2] BRASIL. Lei nº 12.305, de 2 de agosto de 2010. Institui a Política Nacional de Resíduos Sólidos; altera a Lei nº 9.605, de 12 de fevereiro de 1998; e dá outras providências. **Diário Oficial da União**: seção 1, Brasília, DF, 3 ago. 2010. Disponível em: https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2010/lei/l12305.htm. Acesso em: 17 nov. 2026.<br>
<a id="ref-m3"></a>[3] BRASIL. Decreto nº 10.240, de 12 de fevereiro de 2020. Regulamenta o inciso VI do caput do art. 33 e o art. 56 da Lei nº 12.305, de 2 de agosto de 2010, e complementa o Decreto nº 9.177, de 23 de outubro de 2017, quanto à implementação de sistema de logística reversa de produtos eletroeletrônicos e seus componentes de uso doméstico. **Diário Oficial da União**: seção 1, Brasília, DF, 13 fev. 2020. Disponível em: https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2020/decreto/d10240.htm. Acesso em: 17 nov. 2026.<br>
<a id="ref-m4"></a>[4] CONSELHO NACIONAL DO MEIO AMBIENTE (Brasil). Resolução nº 401, de 4 de novembro de 2008. Estabelece os limites máximos de chumbo, cádmio e mercúrio para pilhas e baterias comercializadas no território nacional e os critérios e padrões para o seu gerenciamento ambientalmente adequado, e dá outras providências. **Diário Oficial da União**: seção 1, Brasília, DF, 5 nov. 2008. Disponível em: https://www.poli.usp.br/wp-content/uploads/2018/10/CONAMA_RES_CONS_2008_401.pdf. Acesso em: 2 dez. 2026.<br>
<a id="ref-m5"></a>[5] UNIÃO EUROPEIA. Diretiva 2011/65/UE do Parlamento Europeu e do Conselho, de 8 de junho de 2011, relativa à restrição do uso de determinadas substâncias perigosas em equipamentos elétricos e eletrónicos. **Jornal Oficial da União Europeia**, Luxemburgo, L 174, p. 88-110, 1 jul. 2011. Disponível em: https://eur-lex.europa.eu/eli/dir/2011/65/oj. Acesso em: 2 dez. 2026.<br>
<a id="ref-m6"></a>[6] LIM, Seong-Rin *et al*. Potential environmental impacts of light-emitting diodes (LEDs): metallic resources, toxicity, and hazardous waste classification. **Environmental Science & Technology**, Washington, DC, v. 45, n. 1, p. 320-327, 2011. Disponível em: https://pubmed.ncbi.nlm.nih.gov/21138290/. Acesso em: 2 dez. 2026.<br>
<a id="ref-m7"></a>[7] SU, Huijun *et al*. Persistent, bioaccumulative, and toxic properties of liquid crystal monomers and their detection in indoor residential dust. **Proceedings of the National Academy of Sciences of the United States of America**, Washington, DC, v. 116, n. 52, p. 26450-26458, 2019. DOI: 10.1073/pnas.1915322116.<br>
<a id="ref-m8"></a>[8] USB IMPLEMENTERS FORUM. **Universal Serial Bus Micro-USB Cables and Connectors Specification**: revision 1.01. Beaverton: USB-IF, 2007.<br>
<a id="ref-m9"></a>[9] HIROSE ELECTRIC. **U.FL series**: ultra small surface mount coaxial connectors. Tóquio: Hirose Electric, [2026]. Disponível em: https://www.hirose.com/en/product/series/U.FL. Acesso em: 17 dez. 2026.<br>
<a id="ref-m10"></a>[10] BOSCH SENSORTEC. **BME280**: combined humidity and pressure sensor: data sheet. Documento BST-BME280-DS002-24, revisão 1.24. Reutlingen: Bosch Sensortec, fev. 2024. Disponível em: https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bme280-ds002.pdf. Acesso em: 2 dez. 2026. Nota: o arquivo publicado pela Bosch nesse endereço se chama `bst-bme280-ds002.pdf`, mas o documento que ele contém é o BST-BME280-DS001-24, revisão 1.24.<br>
<a id="ref-m11"></a>[11] BAI LING ELECTRONICS. **Vibration sensor switch SW-18015P/20P**: product details specification. Dongguan: Bai Ling Electronics, 2011. Disponível em: https://cdn.shopify.com/s/files/1/0672/9409/files/vibratio-sensor-datasheet.pdf. Acesso em: 2 dez. 2026.<br>
<a id="ref-m12"></a>[12] COMPONENTS101. **YF-S201 water flow measurement sensor**: pinout, features, application, working, datasheet. [*S. l.*]: Components101, 2021. Disponível em: https://components101.com/sensors/yf-s201-water-flow-measurement-sensor. Acesso em: 2 dez. 2026.<br>
<a id="ref-m13"></a>[13] ROBOTER-BAUSATZ.DE. **YF-S201 Halleffekt Wasser-/Durchflusssensor 1-30 l/min G1/2**: Informationsblatt RBS11099. [*S. l.*]: Roboter-Bausatz.de, [2026?]. Disponível em: https://roboter-bausatz.de/datasheet/RBS11099.pdf. Acesso em: 2 dez. 2026.<br>
<a id="ref-m14"></a>[14] YHDC. **SCT013-030**: current transformer: product specification. [*S. l.*]: YHDC, 7 ago. 2015. Disponível em: https://cdn.eicom.ru/media/PDF/5605856.pdf. Acesso em: 16 dez. 2026. Nota: o mínimo de 1.000 aberturas da garra consta na folha de dados da série SCT-013, que inclui o modelo SCT-013-030, disponível em: https://pdf.direnc.net/upload/sct-013-akim-sensoru-datasheet.pdf.<br>
<a id="ref-m15"></a>[15] OMRON. **B3F tactile switch**. Kyoto: Omron Electronic Components, [2026]. Disponível em: https://components.omron.com/us-en/products/switches/b3f. Acesso em: 2 dez. 2026.<br>
<a id="ref-m16"></a>[16] PUHANE, Frank. **Expected lifetime of aluminum electrolytic and aluminum polymer capacitor**. Waldenburg: Würth Elektronik eiSos, 2018. (Support Note SN008a). Disponível em: https://www.we-online.com/components/media/o173043v410%20SN008a%20EN.pdf. Acesso em: 2 dez. 2026.<br>
<a id="ref-m17"></a>[17] BUSBOARD PROTOTYPE SYSTEMS. **BB830**: solderless plug-in breadboard: datasheet. [*S. l.*]: BusBoard Prototype Systems, [20--]. Disponível em: https://www.mouser.com/datasheet/2/58/BPS_DAT__BB830_KIT__Datasheet-1282386.pdf. Acesso em: 2 dez. 2026.<br>
<a id="ref-m18"></a>[18] GREEN ELETRON. **Pontos de entrega**. São Paulo: Green Eletron, [2026]. Disponível em: https://greeneletron.org.br. Acesso em: 17 nov. 2026.<br>
<a id="ref-m19"></a>[19] SÃO PAULO (Município). Secretaria Municipal das Subprefeituras. **Ecoponto**: estação de entrega voluntária de inservíveis. São Paulo: Prefeitura de São Paulo, [2026]. Disponível em: https://prefeitura.sp.gov.br/web/subprefeituras/w/ecoponto-estacao-de-entrega-voluntaria-de-inserviveis. Acesso em: 15 dez. 2026.<br>
<a id="ref-m20"></a>[20] BRASIL. Ministério do Meio Ambiente. Portaria nº 280, de 29 de junho de 2020. Institui o Manifesto de Transporte de Resíduos – MTR nacional, como ferramenta de gestão e documento declaratório de implantação e operacionalização do plano de gerenciamento de resíduos, e dá outras providências. Brasília, DF: MMA, 2020. Disponível em: https://www.normasbrasil.com.br/norma/portaria-280-2020_397699.html. Acesso em: 2 dez. 2026.<br>
<a id="ref-m21"></a>[21] ASSOCIAÇÃO BRASILEIRA DE NORMAS TÉCNICAS. **ABNT NBR 16156**: resíduos de equipamentos eletroeletrônicos: requisitos para atividade de manufatura reversa. Rio de Janeiro: ABNT, 2013.

---

## 7. Troubleshooting

Esta seção mostra como resolver os problemas mais comuns do nó e do painel web, a partir do que aparece no visor, nos LEDs ou na tela do computador. Ela parte das falhas observadas nos testes do protótipo e do funcionamento descrito nas Seções 4 e 5. Os termos técnicos estão explicados na Tabela 1.4.

Para achar o problema mais rápido, olhe primeiro o **LED vermelho menor** do nó (Tabela 5.4):

* **Apagado ou piscando:** o problema está na rede. Comece pela Tabela 7.2.
* **Aceso, mas o painel não atualiza:** o problema está na aplicação web. Vá para a Tabela 7.4.
* **Aceso, mas uma medição está errada ou com aviso de erro:** o problema está no nó ou no sensor. Vá para a Tabela 7.1.

> **⚠️ Antes de mexer em qualquer fio ou no cartão**, retire primeiro o cabo de força do módulo de tensão da tomada e, depois, desligue a fonte de 5 V (Seção 3.4). Só os parafusos azuis do visor e do sensor de vibração são ajustados com o nó ligado, sem tocar nos bornes verdes. O quadro elétrico só pode ser aberto por profissional habilitado.

Nas tabelas, **suporte** é a equipe responsável pelo nó e pela aplicação web. Quando o caso for da TI do prédio ou de um eletricista, a tabela indica.

### 7.1. Nó, visor e sensores

A Tabela 7.1 reúne os problemas vistos no próprio equipamento. Os avisos de fio solto de cada sensor estão detalhados na Tabela 5.3.

<div align="center">

**Tabela 7.1 - Problemas no nó, no visor e nos sensores**

</div>

| Sintoma observado | Causa provável | Como resolver passo a passo | Quando acionar suporte |
| :--- | :--- | :--- | :--- |
| Nada acende: visor, LEDs e placa apagados. | Falta de energia ou cabo micro-USB com defeito. | 1. Teste a tomada com outro aparelho.<br>2. Encaixe de novo o cabo micro-USB nas duas pontas.<br>3. Troque o cabo e, depois, a fonte de 5 V. | Se continuar apagado com outro cabo e outra fonte. Se algo esquentar ou cheirar a queimado, desligue tudo e acione na hora. |
| O nó ligou, mas o visor fica parado em `Ola, Tecnico!` ou em outra tela da partida, depois de mostrar `Modo Diagnostico`. | O botão preto estava apertado quando o nó ligou. Nesse modo, cada tela espera um toque por até 1 min. Na partida normal, cada tela avança sozinha em 2 s, e o nó volta a medir sem ajuda depois de uma queda de energia. | 1. Dê um toque curto no botão em cada tela ou aguarde: o nó segue sozinho.<br>2. Confira se a tampa da caixa não aperta o botão.<br>3. Confirme que a Tela 1 aparece e que o LED vermelho menor acende em cerca de 1 min. | Se a mesma tela da partida ficar por mais de 1 min. |
| O visor tem texto, mas está sem luz. | A luz foi apagada por um toque longo no botão. | 1. Segure o botão preto, conte até 3 e solte (Seção 5.1.1).<br>2. Se não acender, desligue e religue o nó: ele sempre liga com a luz acesa. | Se a luz não acender depois de religar. |
| O visor tem luz, mas não mostra texto. | Contraste desajustado ou fio de dados do visor solto (barramento I²C, endereço `0x27`). | 1. Gire aos poucos o parafuso azul atrás do visor até o texto aparecer.<br>2. Se não aparecer, desligue o nó e confira os quatro fios do visor (Etapa 7 da Seção 2.3). | Se o texto não aparecer com o contraste ajustado e os fios firmes. Informe se o Monitor Serial mostra `[ERRO I2C LCD]`. |
| `ALERTA P32:CURTO` e `Botao Preso GND!`, com o LED maior roxo. | Botão preto apertado por mais de 5 s, pela tampa da caixa ou por sujeira. | 1. Afaste a tampa e solte o botão.<br>2. Limpe em volta dele.<br>3. Aguarde: o visor volta sozinho quando o botão é solto. | Se o aviso continuar com o botão livre: pode haver curto na ligação do botão (Etapa 9 da Seção 2.3). |
| LED maior roxo e mensagem que começa com `ERRO` nas telas de água ou de energia. | Fio solto ou mau contato no sensor indicado na mensagem. | 1. Anote a mensagem.<br>2. Desligue o nó na ordem segura.<br>3. Siga a linha da mesma mensagem na Tabela 5.3 e religue. | Se a mensagem voltar depois de conferir os fios. |
| A corrente fica perto de 0 A com o equipamento ligado. | A garra do sensor está aberta ou abraça a fase e o neutro juntos. | 1. Confirme na Tela 3 que não há mensagem de erro.<br>2. Peça a um profissional habilitado que desligue o disjuntor e refaça o acoplamento, com a garra travada só em volta da fase (Seção 3.3.1). | Eletricista do prédio, para abrir o quadro. Suporte, se a corrente continuar em 0 A com a garra correta. |
| A vazão fica em zero com a água correndo. | Sensor instalado ao contrário, vazão abaixo de 1 L/min ou fio solto. | 1. Abra mais uma torneira e veja se a vazão aparece na Tela 2.<br>2. Confira se a seta do sensor aponta no sentido da água (Seção 3.3.3).<br>3. Desligue o nó e confira os três fios do sensor (Etapa 4 da Seção 2.3). | Se a vazão continuar em zero com a seta e os fios corretos. |
| A Tela 3 mostra `---V` e `---W`, e o cartão **Tensão** do painel mostra "Sem leitura no momento". | O cabo de força do módulo de tensão está fora da tomada, ou a tomada está sem energia. Os traços indicam que não há tensão medida; enquanto isso, a potência não é calculada e o consumo em Wh não aumenta. A corrente continua sendo medida. | 1. Confira se o cabo de força está na tomada, sem tocar nos bornes verdes.<br>2. Teste a tomada com outro aparelho.<br>3. Confirme que os traços da Tela 3 deram lugar a números, perto de 127 V ou 220 V, conforme a rede do local. | Se os traços continuarem com a tomada energizada. Não abra nem ajuste o módulo: ele está ligado à rede elétrica. |
| A umidade aparece como `U:--.-%` no visor e "Sem leitura no momento" no painel. | O sensor instalado (BMP280) mede só a temperatura. A umidade fica como indisponível, e nunca como zero (RN12). | Não há o que corrigir: é o comportamento esperado nesta versão (Seção 5.2.7). | Somente se a temperatura também sumir (`T:--.-C`) depois de conferir os fios do sensor (Tabela 5.3). |
| `Vib:LEVE` ou `Vib:ALTA` com o equipamento parado. | O sensor de vibração (HW-072) está captando tremores do entorno ou está sensível demais. | 1. Confira se o sensor está firme na carcaça e longe de outras máquinas.<br>2. Com o equipamento parado, gire aos poucos o parafuso azul do sensor até aparecer `Vib:NORM` (Seção 3.3.5).<br>3. Ligue o equipamento e confirme que o estado muda. | Se não houver ajuste que mostre `NORM` parado e `LEVE` ou `ALTA` em funcionamento. |
| A vibração fica em `0.0Hz` com o equipamento ligado. | Sensor solto da carcaça, fio de sinal solto ou sensor gasto. | 1. Peça para desligar e bloquear o equipamento (Seção 3.4).<br>2. Prenda o sensor rente à carcaça e confira o fio de sinal.<br>3. Toque de leve no sensor: o estado deve mudar para `LEVE` ou `ALTA` (Seção 2.4, passo 6). | Se o sensor não reagir ao toque: é preciso trocar o módulo (Tabela 6.2). |
| `Vib:ERRO (P27)!` | Fio solto ou ruído elétrico no sensor de vibração. | 1. Desligue o nó.<br>2. Confira os três fios do sensor (Etapa 6 da Seção 2.3).<br>3. Afaste esses fios dos cabos de energia do equipamento e religue. | Se o erro voltar com os fios firmes e afastados. |
| O programa não grava no ESP32. | Cabo só de carga, *driver* ausente, porta errada ou em uso por outro programa. | 1. Troque o cabo micro-USB por um de dados.<br>2. Confira o *driver* e a porta (Seção 4.1, passos 4 e 5) e feche outros programas que usem a porta.<br>3. Se a gravação parar em `Connecting`, segure o botão **BOOT** da placa até ela começar (Seção 4.4). | Se a placa não aparecer em nenhuma porta com outro cabo. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base nos testes e nas mensagens do firmware do protótipo físico.</sup>
</div>

### 7.2. Wi-Fi e conexão com a nuvem

Sem rede, o nó continua medindo e gravando no cartão MicroSD. Por isso, uma falha de conexão não exige desligar o equipamento. A Tabela 7.2 parte do LED vermelho menor e da Tela 1 do visor.

<div align="center">

**Tabela 7.2 - Problemas de Wi-Fi e de conexão com a nuvem**

</div>

| Sintoma observado | Causa provável | Como resolver passo a passo | Quando acionar suporte |
| :--- | :--- | :--- | :--- |
| LED vermelho menor apagado e Tela 1 com `WiFi Desconect.`, ou `4.WiFi: SEM REDE` na partida. | Rede demorando a conectar, fora do ar, com senha trocada ou só em 5 GHz. | 1. **Não reinicie o nó.** Na partida, ele segue sozinho para a Tela 1.<br>2. Aguarde cerca de 1 min: ele tenta de novo a cada 15 s (Seção 5.1.1).<br>3. Veja no celular se a rede do prédio aparece e funciona no local.<br>4. Confirme com a TI se a senha mudou e se a faixa de 2,4 GHz está ativa. | TI do prédio, se a rede estiver fora do ar. Suporte, se a rede ou a senha mudou: é preciso atualizar o `secrets.h` e gravar o programa de novo (Seções 4.3 e 4.4). |
| `4.WiFi SEM SSID` na partida. | O nome da rede (SSID) não foi configurado no nó. | 1. Aguarde: o nó segue sozinho, e as medições locais funcionam.<br>2. Preencha o `secrets.h` e grave o programa (Seções 4.3 e 4.4). | Se você não tiver acesso ao computador de configuração. |
| `WiFi:Crit` na Tela 1 (sinal pior que −85 dBm), com quedas ou alertas de sinal repetidos no painel. | Sinal fraco no ponto do nó (RSSI baixo), comum em subsolos e casas de máquinas. | 1. Afaste a antena de partes metálicas.<br>2. Mude o nó de lugar e aguarde 1 min em cada ponto.<br>3. Fique com o ponto em que a Tela 1 mostre −85 dBm ou mais, de preferência −67 dBm ou mais (Tabela 1.2.2). | TI do prédio, se nenhum ponto servir: peça um repetidor ou ponto de acesso no local. |
| LED vermelho menor piscando por mais de 1 min e Tela 1 com `MQTT:OFF S/Pub` ou `MQTT:OFF P:`. | Há Wi-Fi, mas o nó não entra no servidor de mensagens (broker EMQX Cloud). A rede bloqueia a porta 8883, ou o usuário e a senha do nó estão errados. | 1. Aguarde: o nó tenta de novo sozinho, com espera de até 60 s.<br>2. Veja se a internet funciona na mesma rede.<br>3. Com um computador, abra o Monitor Serial (Seção 4.4, passo 5) e procure `[MQTT] Falha na conexao`:<br>- `estado=4` ou `estado=5`: usuário, senha ou permissão errados no broker;<br>- `estado=-2`: rede bloqueada, endereço ou certificado errado (Tabela 4.3). | TI do prédio, com `estado=-2`: peça a liberação da porta 8883. Suporte, com `estado=4` ou `estado=5`: é preciso corrigir a credencial e gravar o programa de novo. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base nos testes e nas mensagens do firmware do protótipo físico.</sup>
</div>

### 7.3. Cartão MicroSD

A Tabela 7.3 trata da gravação local. Só retire ou encaixe o cartão com o nó desligado.

<div align="center">

**Tabela 7.3 - Problemas no cartão MicroSD**

</div>

| Sintoma observado | Causa provável | Como resolver passo a passo | Quando acionar suporte |
| :--- | :--- | :--- | :--- |
| `1.SD: NAO DETECT` na partida ou `SD:ERRO SemCabo!` na Tela 4. | Cartão ausente ou mal encaixado, cartão em formato exFAT ou fio solto no leitor. O nó segue medindo e enviando pela rede, mas guarda na memória só as últimas 16 linhas (cerca de 16 s) para gravar quando o cartão voltar. | 1. Desligue o nó e encaixe o cartão até o clique.<br>2. Religue e veja se aparece `1.Cartao SD: OK!`.<br>3. Se não aparecer, abra o cartão no computador e copie os arquivos que quiser manter.<br>4. Formate em **FAT32**, o que apaga o conteúdo. Cartões acima de 32 GB costumam vir em exFAT, que o nó não lê.<br>5. Confira os seis fios do leitor (Tabela 2.3). | Se um segundo cartão, em FAT32, também não for reconhecido. |
| O arquivo `dados_sensores.csv` só tem dados recentes ou tem um intervalo sem linhas. | O nó continua o mesmo arquivo cada vez que liga e só cria outro quando não encontra nenhum no cartão. Por isso, o cartão foi trocado, formatado ou teve o arquivo apagado. O intervalo sem linhas é o tempo em que o nó ficou desligado ou sem cartão. | 1. Procure os dados antigos no cartão anterior ou na cópia feita no computador.<br>2. Se o nó estava ligado e com rede, consulte o período na aba **Histórico** do painel.<br>3. Antes de trocar ou formatar o cartão, copie o arquivo com o nó desligado (Seção 5.1.4). | Se o arquivo recomeçar sem o cartão ter sido trocado, formatado ou esvaziado. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base no comportamento do firmware do protótipo físico.</sup>
</div>

### 7.4. Painel e aplicação web

A Tabela 7.4 reúne os problemas vistos no navegador e na inicialização da aplicação. As linhas sobre o `.env` são para quem instala e mantém o servidor.

<div align="center">

**Tabela 7.4 - Problemas no painel e na aplicação web**

</div>

| Sintoma observado | Causa provável | Como resolver passo a passo | Quando acionar suporte |
| :--- | :--- | :--- | :--- |
| `npm run db:init` ou `npm start` termina com o erro `SEED_DEFAULT_PASSWORD não configurada`. | A senha inicial dos usuários não foi preenchida na configuração do servidor (*backend*). | 1. Abra o arquivo `src/backend/.env`. Se ele não existir, copie o `.env.example` (Seção 4.6.2).<br>2. Preencha `SEED_DEFAULT_PASSWORD` com uma senha própria.<br>3. Execute `npm run db:init` e, depois, `npm start`. | Se a mensagem continuar com a senha preenchida. |
| O *backend* não inicia por outro motivo. | Node.js anterior à versão 22.13 ou porta 3001 em uso por outro programa. | 1. Execute `node --version` e atualize o Node.js, se preciso (Seção 4.6.1).<br>2. Feche o outro programa que usa a porta 3001 e execute `npm start` de novo. | Se o erro continuar. Envie o texto que aparece no terminal. |
| "Login ou senha inválidos." | Login ou senha digitados errados, ou senha do `.env` trocada depois de o banco ter sido criado. | 1. Confira o login na Tabela 4.5 e digite a senha de novo.<br>2. Use a senha que estava no `.env` quando o banco foi criado: mudar o `.env` depois não muda a senha. | Se a senha inicial foi perdida. Recriar o banco apaga as leituras gravadas (Seção 4.6.2). |
| "Sua sessão expirou por inatividade. Entre novamente." | Mais de 30 min sem uso (RNF16). | Entre de novo com o mesmo login. Nenhuma leitura é perdida. | Se a mensagem aparecer com o painel em uso. |
| "Muitas consultas seguidas." | Limite de consultas por minuto atingido. | 1. Aguarde o tempo indicado na mensagem.<br>2. Feche as abas repetidas do painel. | Se a mensagem voltar com uma única aba aberta. |
| A etiqueta "dados simulados" aparece no Prédio Paulista. | O painel está sem o endereço da API. Nos outros prédios, a etiqueta é esperada. | 1. Preencha `VITE_API_URL` no `.env` do *frontend*.<br>2. Reinicie o painel (Seção 4.6.3). | Se a etiqueta continuar depois de reiniciar o painel. |
| Aviso "Exibindo os últimos dados recebidos" no topo do painel. O nó pode aparecer como **Sem comunicação** mesmo com o LED vermelho menor aceso. | O navegador perdeu a conexão com o servidor, que traz as leituras em tempo real (SSE). | 1. Aguarde 30 s: o painel tenta se reconectar sozinho.<br>2. Recarregue a página.<br>3. No computador do servidor, abra `http://127.0.0.1:3001/health`. Sem a resposta `"status":"ok"`, inicie o *backend* (Seção 4.6.2).<br>4. Se ele responder, confira se `CORS_ORIGIN` é igual ao endereço do painel e se `VITE_API_URL` está certa (Tabela 4.4). | Se o *backend* responder, a configuração estiver certa e o painel continuar sem atualizar. |
| Nó **Offline** ou **Sem comunicação** no painel. | O nó está desligado ou sem rede. Os números da tela são os últimos recebidos. | 1. Se a energia acabou de voltar, aguarde cerca de 1 min: o nó liga e se reconecta sozinho.<br>2. Vá até o nó e veja se está ligado.<br>3. Se o LED vermelho menor estiver apagado ou piscando, siga a Tabela 7.2. | Se não for possível ir até o nó ou se ele não religar. |
| O LED vermelho menor está aceso, mas o painel mostra **Sem comunicação** ou **Aguardando**. | O *backend* não está ligado ao broker, ou o identificador do nó é diferente do cadastro. | 1. Aguarde 1 min e recarregue a página.<br>2. Confira o usuário e a senha do *backend* no broker (Tabela 4.4).<br>3. Confira se o `DEVICE_ID` é igual no nó, no cadastro e no painel (Seção 4.6.4). | Se a situação continuar com o broker e o identificador corretos. |
| Na aba **Comandos**, o envio está bloqueado com "Nó sem comunicação: o comando não seria entregue". | O nó não está **Online**. O painel bloqueia o envio porque o nó não recebe depois os comandos enviados enquanto estava desconectado. | 1. Recupere a conexão do nó (linhas **Offline** e **Sem comunicação** desta tabela).<br>2. Espere a etiqueta voltar para **Online**.<br>3. Envie o comando de novo. | Se o bloqueio continuar com o nó **Online**. |
| "O comando foi enviado, mas o nó não mudou a cadência." | O comando não chegou ao nó ou foi recusado por ele. | 1. Confira a situação do comando em **Últimos comandos** (Tabela 5.10).<br>2. Com o nó **Online**, envie de novo.<br>3. Confira a Tela 1 do nó: ela deve mostrar `MQTT:OK`. | Se o segundo envio também não for confirmado. |
| A ciência foi registrada no painel, mas o visor do nó não mostrou `CIENCIA ALERTA`. | A água ou a corrente já tinha voltado ao normal, ou o alerta é de Wi-Fi ou de comunicação. O nó só aceita a ciência enquanto ele mesmo está em alerta de água ou de energia. | 1. Confira no chamado se aparece "Ciente:" com o seu login: a ciência vale no painel.<br>2. Veja nas Telas 2 e 3 do nó se o alerta ainda existe (Seção 5.2.4). | Se a mensagem do painel for "falha no broker", ou se o nó ainda estiver em alerta. |
| Uma mudança na aba **Prédio** não aparece em outro computador. | No Prédio Paulista, a mudança fica guardada no servidor, mas a outra tela só a busca quando é aberta. Nos prédios com a etiqueta "dados simulados", ela fica só no navegador em que foi feita. | 1. Recarregue a página no outro computador.<br>2. Nos prédios com a etiqueta, repita a mudança: é uma limitação da demonstração. | Se a mudança no Prédio Paulista não aparecer depois de recarregar. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base nos testes do protótipo online e nas mensagens do <i>backend</i> e do <i>frontend</i>.</sup>
</div>

### 7.5. O que informar ao acionar o suporte

Com as informações abaixo, o suporte consegue começar sem precisar voltar ao local. **Nunca envie senhas nem o conteúdo dos arquivos `secrets.h` e `.env`.**

* Identificador do nó (por exemplo, `ESP32-T26-G05`), prédio e local de instalação.
* Data e hora em que o problema começou.
* Foto do visor ou da tela do painel, com o texto completo da mensagem.
* Cor do LED maior e situação do LED vermelho menor (aceso, piscando ou apagado).
* Sinal Wi-Fi mostrado na Tela 1, em dBm.
* Passos desta seção que já foram feitos.

<br><br>
