# Guia Operacional de Alinhamento e Execução dos Casos de Teste na Bancada Física (PoC Offline)
### Projeto JLL x Inteli — Módulo 4 (Engenharia de Computação) — Grupo 05 — Sprint 2

---

## 1. Informações Gerais e Metadados do Plano de Testes

- **Projeto:** Plataforma IoT para Gestão Inteligente de Utilidades Prediais (Água e Energia)
- **Cliente Parceiro:** JLL (Jones Lang LaSalle)
- **Instituição:** Instituto de Tecnologia e Liderança (Inteli)
- **Documento Técnico:** Guia Operacional de Campo para a Prova de Conceito Física (PoC Offline)
- **Responsável pela Arquitetura e Alinhamento dos Testes:** Guilherme Munhoz (`@guilherme.munhoz` / Task `T26` — Issue `#70`)
- **Executores de Campo (Divisão Operacional 50/50):**
  - **André Fischer (`@andre.fischer`):** Subconjunto de Ensaios Físicos de Sensores e Interface (Tasks `T11 / #47`, `T15 / #51`, `T16 / #52`)
  - **Lucas Cunha (`@lucas.cunha`):** Subconjunto de Ensaios Físicos de Persistência, Resiliência e Teste Integrado (Tasks `T12 / #48`, `T05 / #43`, `T17 / #53`)
- **Revisores do Plano de Testes:** Arthur Ventura (`@arthur.ventura`), Matheus Martiniuk (`@matheus.martiniuk`) e Pedro Melo (`@pedro.melo`)
- **Hardware Alvo:** Módulo Microcontrolador ESP32-WROOM-32U montado em protoboard, alimentado via barramento USB/fonte regulada de 5 V / 3,3 V.

---

## 2. Contexto de Engenharia e Diretrizes da Prova de Conceito Física

### 2.1. Transição do Simulador Virtual (Wokwi) para a Bancada de Ensaios
Na Sprint 1, a equipe estruturou 19 casos de teste iniciais (`CT01` a `CT19`) executados no simulador de circuitos Wokwi. Naquele ambiente preliminar, a dinâmica eletromecânica dos fluidos e a corrente alternada eram emuladas por potenciômetros rotativos analógicos e botões coloridos de pulso.

Com a construção e montagem do protótipo físico na Sprint 2 (Tasks `T03`, `T06` e `T26`), os ensaios passam a operar sobre fenômenos físicos reais:
1. **Sinal de Vazão Hídrica:** Substituição do potenciômetro `pot_rpm` pelo sensor de fluxo magnético por efeito Hall **`YF-S201`**, acoplado a uma tubulação hidráulica real, gerando pulsos digitais de 5 V cuja frequência é proporcional à velocidade angular da turbina ($f = 7,5 \times Q$). O sinal é atenuado por divisor resistivo para 3,3 V antes de entrar na interrupção do `GPIO 25`.
2. **Sinal de Corrente Alternada:** Substituição da tensão DC artificial pelo transformador de corrente bipartido **`SCT-013-030`**, acoplado magneticamente ao condutor de Fase de cargas prediais reais, associado ao módulo sensor de potencial **`AC_Voltage_LM358_V3`** no pino `GPIO 35`. As ondas senoidais de 60 Hz são digitalizadas pelo `ADC1` a 1.000 amostras por segundo utilizando o Algoritmo de Welford.
3. **Persistência de Dados em Campo:** Substituição da biblioteca virtual de arquivo pelo leitor físico de cartão **MicroSD SPI**, operando no pino `CS = GPIO 5`, gravando linhas no arquivo `/dados_sensores.csv` e ativando buffer circular em memória RAM em caso de ejeção do cartão.
4. **Navegação de Interface Estática:** Eliminação de temporizadores cíclicos que trocavam as telas do LCD involuntariamente. No hardware real, a interface opera de forma **100% estática**: a tela permanece travada e só comuta quando o operador pressiona intencionalmente a chave táctil push-button no `GPIO 32`.

---

## 3. Divisão Operacional de Responsabilidades (50% André Fischer / 50% Lucas Cunha)

A distribuição das atividades de validação prática e teórica entre os dois membros foi calibrada para assegurar estrita equidade de dedicação técnica e rastreabilidade total:

```
                                 [ GUILHERME MUNHOZ ]
                               Arquitetura de Testes (T26)
                               Revisão & Alinhamento PoC
                                          │
                   ┌──────────────────────┴──────────────────────┐
                   │                                             │
         [ ANDRÉ FISCHER ]                                [ LUCAS CUNHA ]
    Validação de Campo: Sensores                    Validação de Campo: Persistência
     e Interface Humano-Máquina                         e Confiabilidade Sistêmica
                   │                                             │
     ├─ T11 (#47): CTs Funcionais (Teoria)         ├─ T12 (#48): CTs Não Funcionais (Teoria)
     ├─ T15 (#51): Teste Sensores (YF-S201 /       ├─ T05 (#43): Teste Integrado Ponta a Ponta
     │             SCT-013 / LM358_V3)             │             (Modos 0 a 3 integrados)
     └─ T16 (#52): Teste LCD & Wi-Fi               └─ T17 (#53): Teste MicroSD SPI, Buffer RAM
                   (Navegação Estática GPIO 32)                  e Relatório Consolidado
```

---

## 4. Roteiro Passo a Passo para os Ensaios Práticos de Bancada

### 4.1. Ensaios sob Responsabilidade de André Fischer (`@andre.fischer`)

#### Ensaio A1 — Verificação do Checklist de Boot e Rádio Wi-Fi (`CT20` / Task `T16`)
- **Objetivo:** Validar o checklist de auto-diagnóstico inicial exibido no display LCD 16x2 e a medição real da intensidade de sinal Wi-Fi em decibéis-miliwatts (dBm).
- **Pré-condições:** Protótipo desligado; rede Wi-Fi do laboratório disponível e com SSID e senha configurados em `WIFI_SSID` / `WIFI_PASSWORD` no firmware (sem isso, o RSSI fica fixo no valor do scan inicial).
- **Passo a passo:**
  1. Conectar o cabo micro-USB ao ESP32 alimentando a protoboard.
  2. Avançar o checklist de inicialização pressionando o botão no `GPIO 32` (a sequência é estática): `Ola, Tecnico!` (LED Verde) → `1.Cartao SD: OK!` (Verde) → `2.Agua YF-S201` (Amarelo) → `3.SCT+LM358: OK!` (Verde) → `4.WiFi Validado!` / `OK! -XXdBm` (Azul).
  3. No Modo 0 (Wi-Fi), verificar o display: `WiFi Conectado` / `<Classificação> <RSSI>dBm`.
  4. Afastar ou aproximar o protótipo do ponto de acesso Wi-Fi para observar a variação do valor numérico em dBm.
- **Critério de Sucesso:** O display exibe `Estavel` com sinal $\ge -67\text{ dBm}$, `Instavel` entre $-68$ e $-85\text{ dBm}$ ou `Critico` abaixo de $-85\text{ dBm}$, confirmando conformidade com as regras `RN24` e `RN25`.
- **Resultado:** ✅ Aprovado.

#### Ensaio A2 — Monitoramento Hídrico com Tubulação Real de PVC (`CT21`, `CT22`, `CT23` / Task `T15`)
- **Recurso Especial Necessário:** Segmento de tubulação física em PVC rígido de 1/2 polegada com engates rápidos, **disponibilizado em parceria com o Grupo 01**.
- **Montagem do Arranjo:**
  1. Rosquear firmemente o sensor de vazão `YF-S201` entre as duas extremidades do cano de PVC do Grupo 01, garantindo alinhamento da seta de fluxo com o sentido de escoamento.
  2. Conectar os cabos de alimentação (5 V no Vermelho, GND no Preto) e o sinal (Amarelo) no divisor resistivo conectado ao `GPIO 25`.
- **Passo a passo dos Casos de Teste:**
  - **Repouso (`CT21`):** Manter a tubulação sem fluxo (0,0 L/min). Confirmar LCD exibindo `Agua:PARADO` / `V: 0.0L/m` e LED RGB Vermelho de repouso (ou Verde, se houver carga elétrica ativa acima de 5 W).
  - **Fluxo Lento / Vazamento Suspeito (`CT21`):** Injetar vazão reduzida e contínua de água ou ar comprimido suave entre 0,2 e 2,9 L/min. Constatar que em menos de 1 segundo o LCD exibe `Agua:LENTO` e o LED RGB acende em **Amarelo de Alerta** (`RN08`, `RNF10`).
  - **Consumo Normal (`CT22`):** Aumentar o fluxo de fluido para a faixa entre 3,0 e 18,0 L/min. Constatar LCD exibindo `Agua:NORMAL`, LED Verde aceso e incremento contínuo do volume acumulado (`C:`) na segunda linha do LCD (`RN03`).
  - **Extrapolação Crítica / Rompimento (`CT23`):** Forçar vazão acima de 18,0 L/min. Constatar comutação imediata para `Agua:LIMITE_EXC` com LED **Laranja-avermelhado fixo** aceso (`RN07`, `RN08`).
- **Verificação Elétrica:** Utilizar um multímetro ou osciloscópio no pino `GPIO 25` para constatar que a amplitude de nível alto do sinal nunca excede 3,3 V (`RNF21`).
- **Resultado:** ✅ `CT21`, `CT22` e `CT23` aprovados.

#### Ensaio A3 — Fusão Sensorial de Corrente e Tensão Alternada (`CT24`, `CT25`, `CT26` / Task `T15`)
- **Recurso Especial Necessário:** Extensão elétrica especial com condutor Fase segregado e isolado individualmente, **disponibilizada pelo colega Eduardo (Grupo 04)**.
- **Cuidados Críticos de Segurança e Física do Eletromagnetismo:**
  > **ATENÇÃO:** Nunca envolva o cabo bipolar fechado (com Fase e Neutro juntos) com a garra do transformador de corrente `SCT-013`. Como as correntes na Fase e no Neutro trafegam em sentidos opostos, seus campos magnéticos se cancelam mutualmente ($\vec{B}_{\text{fase}} + \vec{B}_{\text{neutro}} \approx 0$), fazendo a leitura do sensor ser nula (0,0 A). O sensor DEVE abraçar unicamente o fio da Fase segregado no chicote do Eduardo.
- **Montagem do Arranjo:**
  1. Conectar a garra do `SCT-013-030` ao redor do condutor Fase segregado da extensão.
  2. Ligar o plugue do sensor na entrada analógica do circuito condicionador de sinal no pino `GPIO 34`.
  3. Ligar os terminais do módulo `AC_Voltage_LM358_V3` à rede AC e conectar a saída condicionada ao pino `GPIO 35`.
  4. Ligar a extensão à tomada do laboratório (127 V ou 220 V).
- **Passo a passo dos Casos de Teste:**
  - **Carga de Teste Inicial (Ferro de Solda):** Conectar um ferro de solda de 30 W ou 60 W na tomada da extensão. Pressionar o botão no `GPIO 32` até acessar o **Modo 2 (Energia)** no LCD. Verificar a exibição coerente da corrente $I_{\text{RMS}}$ (~0,27 A a 0,50 A), da tensão $V_{\text{RMS}}$ da bancada, do cálculo de potência ativa ($P \approx 30\text{ W}$ a $60\text{ W}$) e do acúmulo em Wh (`CT24`, `RN09`).
  - **Carga de Teste Secundária (Fonte de Notebook):** Substituir ou associar a fonte do notebook executando processamento para verificar a dinâmica de corrente entre 0,5 A e 1,5 A.
  - **Alerta de Sobrecarga (`CT25`):** Simular corrente acima do limiar configurado (> 16 A, passando o condutor Fase em múltiplas espiras pela garra, ou limiar de teste em escala de laboratório reduzido). Verificar `E:SOBR` na primeira linha da tela de Energia e `estado_energia = ALERTA_SOBRECARGA` no CSV. O LED RGB não é alterado pelo subsistema elétrico.
  - **Desconexão do Sensor Analógico (`CT26`):** Desconectar o jumper do pino `GPIO 34`. Observar a reação do nó: o LCD aponta a anomalia (ex.: `ERRO P34:SOLTO/0` / `Checar SCT e 10k`) e o LED RGB acende em Roxo, sem travar o processamento (`RNF06`); no arquivo CSV, as colunas de corrente e potência registram `INVALIDA` e `estado_energia = ERRO_SENSOR`, sem converter a falha em zero falso (`RN12`).
- **Resultado:** ✅ `CT24`, `CT25` e `CT26` aprovados.

#### Ensaio A4 — Navegação Estática no Display LCD 16x2 (`CT27` / Task `T16`)
- **Objetivo:** Comprovar que a interface com o operador é 100% estática e não sofre troca automática descontrolada por timer.
- **Passo a passo:**
  1. Com o nó energizado no Modo 0, aguardar 15 segundos sem tocar em nenhum controle. Constatar que a tela permanece fixa no Modo 0.
  2. Pressionar a chave tátil no `GPIO 32`. Observar a transição imediata para o **Modo 1: Água** (`Agua:<ESTADO>` / `V: X.XL/m C:X.XL`).
  3. Pressionar novamente. Observar a transição para o **Modo 2: Energia** (`E:<ESTADO> C: X.XXWh` / `XXXV X.XXA XXXW`).
  4. Pressionar novamente. Observar a transição para o **Modo 3: Cartão SD** (`SD:OK Gravando1s` / `Reg:#XXX XX.XKB`).
  5. Pressionar uma quarta vez. Constatar retorno ao Modo 0 em anel fechado, sem travamentos ou ricochete mecânico (*bouncing*), com o Serial registrando `[BOTAO GPIO 32] Modo alterado manualmente para Tela N` a cada toque.
- **Resultado:** ✅ Aprovado.

---

### 4.2. Ensaios sob Responsabilidade de Lucas Cunha (`@lucas.cunha`)

#### Ensaio L1 — Persistência Autônoma em Arquivo CSV no Cartão MicroSD (`CT28` / Task `T17`)
- **Objetivo:** Validar a criação física, estrutura de colunas e taxa de amostragem no arquivo `/dados_sensores.csv`.
- **Pré-condições:** Cartão MicroSD formatado em FAT32 inserido no slot SPI (`CS = GPIO 5`).
- **Passo a passo:**
  1. Inserir o cartão MicroSD e ligar a alimentação do protótipo.
  2. Verificar no LCD e no monitor serial se a montagem foi bem-sucedida (`SD: OK`).
  3. Deixar o sistema registrando dados continuamente por no mínimo 5 minutos, submetendo o circuito a variações de água e carga elétrica.
  4. Desligar a alimentação, remover o cartão MicroSD e inseri-lo em um computador com leitor de cartão.
  5. Abrir o arquivo `/dados_sensores.csv` em editor de texto ou planilha eletrônica.
- **Critério de Aceite (`DoD`):**
  - Existência obrigatória do cabeçalho canônico:
    `timestamp_ms,vazao_l_min,vol_acum_l,corrente_a,tensao_v,potencia_w,cons_acum_wh,rssi_dbm,status_geral`
  - Carimbo de tempo com incrementos de aproximadamente 1.000 ms entre cada linha (frequência de 1 Hz).
  - Valores numéricos coerentes com as manipulações executadas durante o ensaio.

#### Ensaio L2 — Tolerância à Ejeção / Falha do Cartão MicroSD (`CT29` / Task `T17`)
- **Objetivo:** Demonstrar resiliência de software (`RNF06`): o nó não pode reiniciar nem travar diante da remoção física do suporte de armazenamento local.
- **Passo a passo:**
  1. Com o nó em plena operação gravando dados no cartão MicroSD, ejetar fisicamente o cartão MicroSD do leitor SPI.
  2. Observar o comportamento do display LCD e do log serial: o nó deve emitir aviso de falha do SD (`SD:ERR` ou `SD:FALLBACK`), contar em RAM (`ramBufferedRows`) as leituras não gravadas, sem armazená-las, e continuar atualizando o LCD e lendo os sensores normalmente.
  3. Reincerir o cartão MicroSD no slot.
  4. Constatar a reabertura do arquivo e a retomada da gravação (as leituras ocorridas sem o cartão não são recuperadas).

#### Ensaio L3 — Teste Integrado de Longa Duração e Evidências Fotográficas (`T05` — Issue `#43`)
- **Objetivo:** Operação ponta a ponta integrada do protótipo físico na bancada por período contínuo, coletando o acervo de evidências para o Artigo do Projeto.
- **Roteiro de Evidências a Capturar:**
  1. **Fotografia 1:** Visão geral da bancada montada, mostrando o ESP32 na protoboard, o LCD exibindo medições, a conexão com o cano do Grupo 01 e a extensão do Eduardo (Grupo 04).
  2. **Fotografia 2:** Detalhe em macro do display LCD 16x2 operando nos 4 modos (Modo 0, Modo 1, Modo 2 e Modo 3).
  3. **Fotografia 3:** Detalhe dos LEDs indicadores (LED Verde normal, Amarelo alerta de fluxo lento, Vermelho sobrecarga/limite).
  4. **Captura de Tela do Terminal:** Trecho de log serial demonstrando a inicialização e o envio contínuo das amostras.
  5. **Arquivo CSV Extraído:** Cópia do arquivo `/dados_sensores.csv` gerado durante a sessão de testes para inclusão no repositório.

---

## 5. Matriz de Rastreabilidade e Auditoria Cruzada de Requisitos

| Caso de Teste | Subsistema | Requisitos Funcionais | Regras de Negócio | Requisitos Não Funcionais | Responsável de Campo |
| :---: | :--- | :--- | :--- | :--- | :---: |
| **`CT20`** | Checklist de Boot & Rádio Wi-Fi | `RF004`, `RF030`, `RF041`, `RF042` | `RN01`, `RN02`, `RN24`, `RN25` | `RNF03`, `RNF04`, `RNF21`, `RNF22`, `RNF24` | André Fischer |
| **`CT21`** | Vazão Mínima & Suspeita Vazamento | `RF001`, `RF014`, `RF020`, `RF036`, `RF037` | `RN03`, `RN07`, `RN08`, `RN23` | `RNF02`, `RNF03`, `RNF10`, `RNF21` | André Fischer |
| **`CT22`** | Consumo Hídrico Normal & Volume | `RF001`, `RF014`, `RF016`, `RF036` | `RN03`, `RN08` | `RNF03`, `RNF09`, `RNF21` | André Fischer |
| **`CT23`** | Extrapolação Vazão Crítica | `RF001`, `RF020`, `RF037`, `RF038` | `RN07`, `RN08`, `RN23` | `RNF02`, `RNF10` | André Fischer |
| **`CT24`** | Medição Elétrica AC (V, I, P, Wh) | `RF001`, `RF014`, `RF016`, `RF036`, `RF037` | `RN03`, `RN09`, `RN23` | `RNF03`, `RNF21`, `RNF24` | André Fischer |
| **`CT25`** | Alerta de Sobrecarga Elétrica | `RF001`, `RF020`, `RF037`, `RF038` | `RN07`, `RN09`, `RN23` | `RNF02`, `RNF10`, `RNF24` | André Fischer |
| **`CT26`** | Tolerância a Falha de Sensor (Gap CSV) | `RF001`, `RF003`, `RF023`, `RF040` | `RN10`, `RN12` | `RNF06` | André Fischer |
| **`CT27`** | Navegação Estática no LCD (GPIO 32) | `RF014`, `RF039` | `RN23` | `RNF01`, `RNF03` | André Fischer |
| **`CT28`** | Persistência Contínua no MicroSD | `RF002`, `RF009`, `RF024`, `RF040` | `RN01`, `RN02`, `RN17`, `RN22`, `RN26` | `RNF05`, `RNF09`, `RNF19` | Lucas Cunha |
| **`CT29`** | Resiliência a Falha de Cartão (RAM) | `RF024`, `RF040` | `RN17`, `RN26` | `RNF05`, `RNF06`, `RNF19` | Lucas Cunha |

---

## 6. Lista de Verificação Rápida para o Início dos Trabalhos no Laboratório

- [ ] Cabo micro-USB de boa qualidade conectado a fonte estável de 5 V (mínimo 1,5 A).
- [ ] Cartão MicroSD formatado em FAT32 inserido com travamento no módulo SPI.
- [ ] Trimpot de contraste do LCD 16x2 ajustado para boa visibilidade dos caracteres alfanuméricos.
- [ ] Garra do `SCT-013` abraçando estritamente o condutor Fase da extensão do Eduardo (Grupo 04).
- [ ] Cano de PVC do Grupo 01 conectado com abraçadeiras ou roscas estanques ao `YF-S201`.
- [ ] Smartphone ou notebook preparado para filmar e fotografar as reações dos indicadores e displays.
- [ ] Terminal serial aberto a 115.200 bauds para conferência em tempo real dos logs de depuração.

---
*Documento homologado pelo responsável técnico Guilherme Munhoz para suporte à execução das tarefas T11, T12, T15, T16, T17 e T05 na Sprint 2.*
