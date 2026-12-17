# Esquema Elétrico, Pinagem e Passo a Passo da Montagem na Protoboard Física (Sprint 2 — Task T03; atualizado na Sprint 3)

**Projeto:** Plataforma IoT para Gestão de Facilities (JLL x Inteli — Grupo 05)  
**Microcontrolador:** `ESP32-WROOM-32U` (`T26-G5`, 38 pinos = 19 pinos por fileira)  
**Firmware Físico:** [`src/firmware/teste_agua_lcd_rgb/teste_agua_lcd_rgb.ino`](../../src/firmware/teste_agua_lcd_rgb/teste_agua_lcd_rgb.ino)  
**Mapa Interativo 2-em-1 (Protoboard Escala Real + Esquema Elétrico):** [`document/outros/protoboard_mapa_interativo.html`](./protoboard_mapa_interativo.html)

---

## 1. Esquema Elétrico Completo da PoC (Diagrama de Engenharia)

O diagrama esquemático abaixo representa toda a arquitetura elétrica da Prova de Conceito (PoC) do nó IoT físico, detalhando o microcontrolador `ESP32-WROOM-32U` (`T26-G5`), o divisor resistivo de proteção de `5 V → 3,3 V` do sensor de vazão hídrica `YF-S201` (`GPIO 25`), a malha de polarização DC de `1,65 V` do transformador de corrente `SCT-013-030` (`GPIO 34 / ADC1_CH6`), o módulo sensor de tensão AC isolado `AC_Voltage_LM358_V3` / `ZMPT101B` (`GPIO 35 / ADC1_CH7`), o botão tátil de seleção de modos (`GPIO 32`) com filtro RC de *debounce* por hardware, o `LED RGB` (`GPIOs 4, 16, 17`), o LED de conectividade (`GPIO 26`), o `Display LCD 16x2 I²C` (`GPIOs 21, 22`) e o `Módulo Cartão MicroSD SPI` (`GPIOs 5, 18, 19, 23`).

<div align="center">

**Figura 1 — Esquema Elétrico Completo da PoC do Nó IoT (Sprint 3)**

<img src="../../assets/esquema_eletrico_poc_sprint2.svg" alt="Esquema elétrico completo da PoC com ESP32-WROOM-32U, YF-S201, SCT-013, AC_Voltage_LM358_V3, LCD I2C, LED RGB, MicroSD SPI, botão com debounce RC e LED de conectividade no GPIO 26" width="100%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

---

## 1.1. Mapa Interativo 1:1 da Protoboard Utilizado como Guia de Montagem

Para garantir precisão furo a furo durante a montagem física e evitar erros de ligação ou curtos-circuitos, foi desenvolvido um **Mapa Interativo 2-em-1 em Escala Real (`1:1`)** que permite filtrar visualmente cada subsistema (`Alimentação`, `SCT-013`, `LM358_V3`, `Água YF-S201`, `Botão P32` com filtro RC, `LED RGB`, `LCD I²C`, `Cartão MicroSD SPI` e `LED de Conectividade P26`), além de alternar para a visão de Esquema Elétrico Completo.

<div align="center">

**Figura 2 — Mapa Interativo em Escala Real (`1:1`) Utilizado como Guia na Montagem Física da Protoboard**

<img src="../../assets/mapa_interativo_protoboard_preview.png" alt="Interface do Mapa Interativo 1:1 da Protoboard com filtros por subsistema e mapeamento furo a furo em escala real" width="100%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

<br>

👉 **[Clique aqui para abrir o Mapa Interativo da Protoboard (`protoboard_mapa_interativo.html`)](./protoboard_mapa_interativo.html)** 👈

</div>

### Como Visualizar o Mapa Interativo (Passo a Passo Simples — Zero Complexidade)

O arquivo [`document/outros/protoboard_mapa_interativo.html`](./protoboard_mapa_interativo.html) é **100% autocontido** (não requer instalação de bibliotecas nem banco de dados). Qualquer pessoa que leia esta documentação pode abri-lo e interagir com os botões de filtro de **3 maneiras super simples**:

1. **Opção 1 — Pelo Gerenciador de Arquivos (Mais Rápido — Apenas 2 Cliques):**
   - Abra a pasta `document/outros/` no seu computador (Windows Explorer, Finder no macOS ou Gerenciador de Arquivos no Linux).
   - Dê **dois cliques** sobre o arquivo **`protoboard_mapa_interativo.html`**.
   - Ele abrirá automaticamente no seu navegador padrão (Chrome, Edge, Firefox ou Brave) com todos os botões de filtro funcionando!
2. **Opção 2 — Pelo VS Code com a Extensão *Live Server*:**
   - No menu lateral de arquivos do VS Code, navegue até `document/outros/protoboard_mapa_interativo.html`.
   - Clique com o **botão direito** sobre o arquivo e selecione **`Open with Live Server`** (ou clique em **`Go Live`** no canto inferior direito do VS Code).
   - O navegador abrirá automaticamente em `http://127.0.0.1:5500/document/outros/protoboard_mapa_interativo.html`.
3. **Opção 3 — Pelo Terminal (Linux / macOS / Windows):**
   - Execute diretamente no terminal a partir da raiz do projeto:
     ```bash
     # No Linux:
     xdg-open document/outros/protoboard_mapa_interativo.html

     # Ou subindo um servidor local rápido em Python (qualquer sistema operacional):
     python3 -m http.server 8080
     # E acesse no navegador: http://localhost:8080/document/outros/protoboard_mapa_interativo.html
     ```

---

## 2. Posicionamento em Escala Real na Protoboard Única (Barramentos Contínuos)

A protoboard utilizada possui **barramentos laterais contínuos da coluna `1` à coluna `60`** (não há interrupção central nas linhas vermelha `+` e azul `-`, dispensando pontes de fio no meio dos barramentos).

Ao encaixar o **`ESP32-WROOM-32U` (`T26-G5`)** nas **Colunas `19` (lado da antena) a `1` (lado do conector Micro-USB)** sobre o barramento central:
- **Fileira Superior de Pinos do ESP32:** fica espetada exatamente nos furos **`i19` até `i1` do Bloco Superior** (cobrindo a fileira `j` sob a borda da placa e deixando **3 furos livres acima de cada pino: `f`, `g` e `h`**, além de `a, b, c, d, e` acima da canaleta).
- **Fileira Inferior de Pinos do ESP32:** fica espetada exatamente nos furos **`b19` até `b1` do Bloco Inferior** (cobrindo a fileira `a` sob a borda da placa e deixando **3 furos livres abaixo de cada pino: `c`, `d` e `e`**, além de `f, g, h, i, j` abaixo da canaleta).

| Coluna da Protoboard | Pino Superior do ESP32 (`i19` a `i1` Sup.) | Furos Livres no Bloco Sup. (`f, g, h`) | Pino Inferior do ESP32 (`b19` a `b1` Inf.) | Furos Livres no Bloco Inf. (`c, d, e`) |
| :---: | :---: | :--- | :---: | :--- |
| **Coluna 19** | `GND` (`i19`) | **`f19`** $\rightarrow$ Linha Azul `-GND` Topo e Meio | `3V3` (`b19`) | **`e19`** $\rightarrow$ `+3.3V` Meio / **`c19`** $\leftarrow$ `SD 3V3` |
| **Coluna 18** | `GPIO 23` (`i18`) | **`g18`** $\leftarrow$ MicroSD `MOSI` (Amarelo) | `EN` (`b18`) | Livre (Reset do ESP32) |
| **Coluna 17** | `GPIO 22` (`i17`) | **`g17`** $\leftarrow$ LCD I²C `SCL` (Marrom) / **`f17`** $\leftarrow$ `BMP280` `SCL` | `VP / 36` (`b17`) | Livre (`ADC1_CH0`) |
| **Coluna 16** | `TX` (`i16`) | Livre (Serial USB) | `VN / 39` (`b16`) | Livre (`ADC1_CH3`) |
| **Coluna 15** | `RX` (`i15`) | Livre (Serial USB) | **`GPIO 34`** (`b15`) | **`d15`** $\leftarrow$ Sensor Corrente `SCT-013` (`ADC1_CH6`) |
| **Coluna 14** | `GPIO 21` (`i14`) | **`g14`** $\leftarrow$ LCD I²C `SDA` (Vermelho) / **`f14`** $\leftarrow$ `BMP280` `SDA` | **`GPIO 35`** (`b14`) | **`d14`** $\leftarrow$ Sensor Tensão `AC_Voltage_LM358_V3` (`ADC1_CH7`) |
| **Coluna 13** | `GND` (`i13`) | **`g13`** $\leftarrow$ MicroSD `GND` (Verde) | **`GPIO 32`** (`b13`) | **`c13`** $\leftarrow$ Botão Físico de Modos do LCD |
| **Coluna 12** | `GPIO 19` (`i12`) | **`g12`** $\leftarrow$ MicroSD `MISO` (Branco) | `GPIO 33` (`b12`) | Livre |
| **Coluna 11** | `GPIO 18` (`i11`) | **`g11`** $\leftarrow$ MicroSD `CLK` (Azul) | **`GPIO 25`** (`b11`) | **`c11`** $\leftarrow$ Sensor de Água `YF-S201` (Pulso `3,3 V`) |
| **Coluna 10** | `GPIO 5` (`i10`) | **`g10`** $\leftarrow$ MicroSD `CS` (Marrom) | **`GPIO 26`** (`b10`) | Jumper $\rightarrow$ **`e37`** Inf (LED de conectividade) |
| **Coluna 9** | `GPIO 17` (`i9`) | **`g9`** $\leftarrow$ LED RGB Canal Azul (`B`) | **`GPIO 27`** (`b9`) | **`c9`** $\leftarrow$ Sensor de Vibração `HW-072` (`DO`, `3,3 V`) |
| **Coluna 8** | `GPIO 16` (`i8`) | **`h8`** $\leftarrow$ LED RGB Canal Verde (`G`) | `GPIO 14` (`b8`) | Livre |
| **Coluna 7** | `GPIO 4` (`i7`) | **`h7`** $\leftarrow$ LED RGB Canal Vermelho (`R`) | `GPIO 12` (`b7`) | Livre |
| **Coluna 6** | `GPIO 0` (`i6`) | Livre (Boot) | `GND` (`b6`) | Terra adicional |
| **Coluna 5** | `GPIO 2` (`i5`) | LED Onboard | `GPIO 13` (`b5`) | Livre |
| **Coluna 4 a 2** | `15`, `D1`, `D0` | Reservados Flash SPI | `D2`, `D3`, `CMD` | Reservados Flash SPI |
| **Coluna 1** | `CLK` (`i1`) | Reservado Flash SPI | **`5V` (`b1`)** | **`e1`** $\rightarrow$ Linha Vermelha `+5V` do Topo |

---

## 3. Tabela Completa de Pinagem e Condicionamento por Componente

| Módulo / Componente | Pino do Módulo | Tipo de Cabo | Origem na Protoboard | Destino no ESP32 / Barramento | Condicionamento / Proteção | Requisitos |
| :--- | :--- | :---: | :--- | :--- | :--- | :--- |
| **Alimentação Geral** | `5V`, `3V3`, `GND` | **Apenas 3x M-M** | `e1` Inf, `e19` Inf, `f19` Sup | `+5V` Topo, `+3.3V` Meio (`Col 21`), `-GND` Topo/Meio (`Col 21`) | Barramentos contínuos de `1` a `60` (sem necessidade de pontes no meio) | RNF21, RNF24 |
| **Sensor de Água `YF-S201`** | Vermelho (`VCC`), Preto (`GND`), Amarelo (`PULSO`) | 1x M-M (Sinal) + 3x do Sensor | `a52` Sup (Amarelo) $\rightarrow$ saída em `g52` Sup | `+5V` Topo (`Col 58`), `-GND` Topo (`Col 55`), **`c11` Inf (`GPIO 25`)** | Divisor resistivo **3x `10 kΩ`** (`e52↔f52`, `i52↔i50`, `j50↔-GND`) reduz `5 V` para `3,3 V` | RF001, RN03, RN08, RNF21 |
| **Sensor de Corrente `SCT-013-030`** | Fio Azul (Terminal Superior P2 / Sinal AC) e Fio Verde (Terminal Inferior P2 / Comum 1,65 V) | 5x M-M | Malha nas Colunas `57`, `55`, `52`, `51`, `43`, `41` (Bloco Inf.) | **`d15` Inf (`GPIO 34` / `ADC1_CH6`)** | Resistor de carga interno (30 A : 1 V) + Divisor 2x `10 kΩ` (`1,65 V`) + Cap. `10 µF 25V` + Resistor de proteção em série | RF001, RN03, RN09, RN10 |
| **Sensor de Tensão `AC_Voltage_LM358_V3`** | `VCC`, `GND`, `OUT` (`ZMPT101B`) | **3x M-F** | Pinos machos do módulo `LM358_V3` | `VCC` $\rightarrow$ `+3.3V` Meio (`Col 34`); `GND` $\rightarrow$ `-GND` Meio (`Col 33`); **`OUT` $\rightarrow$ `d14` Inf (`GPIO 35`)** | Transformador isolador `ZMPT101B` + amplificador `LM358` alimentado em `3,3 V` (offset DC `1,65 V`) | RF001, RN03, RN09, RNF21 |
| **Botão de Modos LCD** | Chave tátil `6x6mm` | 2x M-M | Canaleta Inferior: `e28/f28` (Esq.) e `e26/f26` (Dir.) | `a28` Inf $\rightarrow$ `-GND` Meio; **`d26` Inf $\rightarrow$ `c13` Inf (`GPIO 32`)** | *Debounce* por hardware (Sprint 3): resistor de *pull-up* **`10 kΩ`** (`R10`; `a26` $\rightarrow$ `+3.3V` Meio) + capacitor **`2,2 µF`** (`C2`; `+` em `c26`, `−` em `c30`; jumper da Col `30` $\rightarrow$ `-GND` Meio), τ = 22 ms | RF039, RNF03 |
| **LED RGB (Cátodo Comum)** | `R`, `GND` (maior), `G`, `B` | 4x M-M | `a38` (`R`), `a37` (`GND`), `a36` (`G`), `a35` (`B`) no Bloco Sup. | `h38→h7` (**`GPIO 4`**), `b37→-GND`, `g36→h8` (**`GPIO 16`**), `g35→g9` (**`GPIO 17`**) | 3x Resistores limitadores de corrente de **`220 Ω`** (`b38↔f38`, `b36↔f36`, `b35↔f35`) | RF020, RNF02, RNF03, RNF10 |
| **LED de Conectividade `LED2` (vermelho 5 mm)** | Ânodo (perna longa) e cátodo (perna curta) | 2x M-M | Ânodo em `b34` e cátodo em `b32` (Bloco Inf.) | Jumper da Col `10` Inf (**`GPIO 26`**) $\rightarrow$ `e37`; jumper da Col `32` $\rightarrow$ `-GND` Meio | Resistor limitador **`220 Ω`** (`R11`; `c37↔d34`), cerca de `6 mA` | RF041, RNF02 |
| **Display LCD 16x2 I²C com Conversor `LS1`** | `GND`, `VCC`, `SDA`, `SCL` | **4x M-F + Conversor LS1** | Conector I²C $\rightarrow$ Módulo Conversor de Nível | Lado HV: `+5V` e `-GND`; Lado LV: `+3.3V` e `-GND`; **`LV1` $\rightarrow$ `g14` (`GPIO 21`)**; **`LV2` $\rightarrow$ `g17` (`GPIO 22`)** | Conversor de nível lógico bidirecional `LS1` (3,3 V ↔ 5 V) isola os GPIOs do ESP32; tensão aferida em 3,28 V (< 3,6 V) | RF001, RF004, RF014, RNF03, RNF21 |
| **Módulo Cartão MicroSD** | `3V3`, `CS`, `MOSI`, `CLK`, `MISO`, `GND` | **6x M-F** | Conector de 6 pinos do módulo SPI | **`c19` Inf (`3V3`)**, **`g10` (`GPIO 5`)**, **`g18` (`GPIO 23`)**, **`g11` (`GPIO 18`)**, **`g12` (`GPIO 19`)**, `g13` (`GND`) | Alimentação direta `3,3 V` no pino `3V3` do módulo; barramento `VSPI` a `4 MHz` | RF002, RF009, RF024, RN17, RNF19 |
| **Sensor de Temperatura `GY-BME/BMP280` (chip `BMP280`)** | `VIN`, `GND`, `SDA`, `SCL` | **4x M-F** | Pinos machos do módulo I²C | `VIN` $\rightarrow$ `+3.3V` Meio (`Col 20`); `GND` $\rightarrow$ `-GND` Meio (`Col 20`); **`SDA` $\rightarrow$ `f14` (`GPIO 21`)**; **`SCL` $\rightarrow$ `f17` (`GPIO 22`)** | Alimentação direta em `3,3 V` (nunca `5 V`); compartilha o barramento I²C com o LCD (`0x27`) no endereço `0x76` (`Chip ID 0x58`, sem sensor físico de umidade) | RF001, RF040, RN12, RNF21 |
| **Sensor de Vibração `HW-072`** | `VCC`, `GND`, `DO` | **3x M-F** | Conector de 3 pinos do módulo digital | `VCC` $\rightarrow$ `+3.3V` Meio (`Col 22`); `GND` $\rightarrow$ `-GND` Meio (`Col 22`); **`DO` $\rightarrow$ `c9` Inf (`GPIO 27`)** | Alimentação e sinal lógico em `3,3 V` (`RNF21`); detecção de disparos de vibração por interrupção externa (`pulsos/s`) | RF001, RF038, RN12, RNF21 |

---

### 3.1. Adequação Elétrica de Níveis Lógicos e Medição de Tensão no Barramento I²C (`RNF21`)

&ensp;&ensp;&ensp; O requisito não funcional **`RNF21`** estabelece que nenhum pino de entrada do microcontrolador ESP32 pode receber tensões superiores a **3,6 V** (limite máximo absoluto recomendado pelo fabricante Espressif), exigindo expressamente o uso de conversor de nível lógico no barramento I²C do display LCD.

1. **Topologia de Proteção com Conversor de Nível Bidirecional (`LS1`):**
   - O display LCD 16x2 opera com alimentação de **5 V** em seu pino `VCC` para assegurar o funcionamento pleno da retroiluminação (*backlight*) e o contraste ótimo do cristal líquido.
   - O módulo conversor de nível lógico bidirecional de 4 canais (`LS1` — catalogado no BOM do projeto) é inserido entre a mochila adaptadora I²C (`PCF8574`) e o ESP32:
     - **Lado de Alta Tensão (HV):** conectado ao barramento `+5V` e `-GND`, recebendo os sinais `SDA` e `SCL` vindos do conector do LCD.
     - **Lado de Baixa Tensão (LV):** conectado ao barramento `+3.3V` e `-GND`, entregando os sinais devidamente transladados aos pinos **`GPIO 21` (`SDA`)** e **`GPIO 22` (`SCL`)** do ESP32.
2. **Medição Elétrica Real e Análise do Barramento Open-Drain na Bancada:**
   - Durante os testes na bancada física, a mochila I²C com chip `PCF8574` foi submetida a medição direta com multímetro digital calibrado nas linhas de comunicação. Por ser um barramento do tipo dreno aberto (*open-drain*) com resistores de *pull-up* atrelados à referência lógica do barramento, a tensão de repouso (nível alto) aferida nos pinos do ESP32 registrou **3,28 V** (quando operando em regime com os resistores internos do microcontrolador).
   - Essa medição comprova que os pinos operam com margem segura abaixo do limite máximo de **3,6 V** estipulado na `RNF21`.
   - A inclusão formal do conversor `LS1` no esquema e no BOM blinda o nó contra eventuais transientes indutivos e garante conformidade irrestrita com as restrições de design da engenharia de hardware.

---

### 3.2. Alinhamento e Rastreabilidade com a Lista de Materiais (BOM — Quadro 3)

&ensp;&ensp;&ensp; A montagem na bancada física reflete a evolução tecnológica entre a concepção preliminar da Sprint 1 e a prototipagem real da Sprint 2:
- **Substituição do `SCT-013-000` pelo `SCT-013-030`:** Na lista preliminar (BOM Rev 0), constava o modelo genérico `SCT-013-000` (100 A : 50 mA), que possui saída em corrente e necessita de resistor de carga (*burden*) externo calculado manualmente, além de apresentar escala excessiva para circuitos prediais comuns (resultando em baixa resolução para correntes de 0 a 16 A da `RN09`). O protótipo físico adotou o modelo **`SCT-013-030`** (30 A : 1 V), que já integra internamente o resistor de carga de precisão calibrado pelo fabricante, fornecendo 1 V RMS para 30 A RMS. Isso otimiza a faixa dinâmica do conversor `ADC1` e simplifica a malha de polarização externa (`1,65 V`).
- **Adição do Sensor de Tensão AC `AC_Voltage_LM358_V3` / `ZMPT101B` (`S5` no BOM):** Para calcular com precisão a **Potência Ativa instantânea ($P = V \times I$ em Watts)** e o **Consumo Acumulado em Watt-hora (Wh)** conforme exigido pelas regras de negócio `RN09` e `RF001`, não se pode assumir uma tensão constante hipotética de 220 V em instalações prediais reais. O sensor `AC_Voltage_LM358_V3` (baseado no transformador isolador `ZMPT101B` e amplificador operacional `LM358`) foi integrado ao pino `GPIO 35`, provendo isolação galvânica de até 4.000 V e amostragem síncrona da onda senoidal de tensão.
- **Conversor Bidirecional `LS1`:** Já catalogado na lista de materiais com cotação de mercado, cumprindo o papel de conformidade normativa para proteção do barramento I²C (`RNF21`).

## 4. Registro Fotográfico Passo a Passo da Montagem Física

### Etapa 1 — Posicionamento e Encaixe do `ESP32-WROOM-32U` (`T26-G5`) na Protoboard Única

O microcontrolador foi alinhado nas **Colunas `1` (conector Micro-USB) a `19` (antena `T26-G5`)**, com a fileira superior de pinos inserida em **`i1` a `i19` (Bloco Superior)** e a fileira inferior inserida em **`b1` a `b19` (Bloco Inferior)**, mantendo 3 furos livres de cada lado (`f, g, h` no Bloco Superior e `c, d, e` no Bloco Inferior).

<div align="center">

**Foto 1A — Vista Superior do `ESP32-WROOM-32U (T26-G5)` Encaixado nas Colunas 1 a 19 da Protoboard**

<img src="../../assets/passo1_esp32_vista_superior.png" alt="Vista superior do ESP32-WROOM-32U encaixado nas colunas 1 a 19 da protoboard única com o mapa interativo ao fundo" width="55%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

<br><br>

**Foto 1B — Vista Frontal Confirmando os Furos Livres nas Fileiras `f, g, h` (Sup.) e `c, d, e` (Inf.)**

<img src="../../assets/passo1_esp32_encaixe_frontal.png" alt="Vista frontal do encaixe do ESP32 na protoboard mostrando a distribuição exata dos pinos nas fileiras i e b" width="55%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

---

### Etapa 2 — Montagem da Malha de Condicionamento de Energia (`SCT-013` + Polarização `1,65 V`)

Nas Colunas `58` a `41` (Bloco Inferior/Superior), foram montados os dois resistores de `10 kΩ` do divisor resistivo de `1,65 V`, o capacitor eletrolítico radial de `10 µF 25V` (com a faixa branca negativa alinhada ao GND), o resistor de proteção em série e a fiação do sensor `SCT-013`:
- **Fio Verde (Terminal Inferior do Jack P2):** conectado ao ponto médio de `1,65 V` (encontro dos 2 resistores de `10 kΩ` e polo positivo do capacitor de `10 µF`).
- **Fio Azul (Terminal Superior do Jack P2):** conectado à entrada do resistor de proteção em série.
- **Jumper Marrom de Retorno:** interliga a saída do resistor de proteção diretamente ao furo do pino **`GPIO 34`** (`ADC1_CH6`) do ESP32.

<div align="center">

**Foto 2A — Vista Geral da Montagem da Malha do SCT-013 Conectada ao ESP32**

<img src="../../assets/passo2_sct013_montagem_geral.png" alt="Vista geral da protoboard com a malha do sensor de corrente SCT-013 conectada ao pino GPIO 34 do ESP32" width="55%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

<br><br>

**Foto 2B — Detalhe Aproximado (Close-up) dos Resistores de 10kΩ, Capacitor 10µF e Conexões P2 Verde e Azul**

<img src="../../assets/passo2_sct013_montagem_closeup.png" alt="Detalhe aproximado da malha com resistores de 10k, capacitor de 10uF com faixa branca no GND e fios verde e azul do jack P2" width="85%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

---

### Etapa 3 — Integração do Sensor de Tensão AC Isolado (`AC_Voltage_LM358_V3` / `ZMPT101B`)

O módulo sensor de tensão alternada com transformador isolador `ZMPT101B` e amplificador `LM358` foi conectado ao barramento e ao microcontrolador utilizando 3 cabos de conexão:
- **Fio Laranja (`VCC`):** conectado à linha `+3.3V` do barramento central (Coluna `38`), garantindo que o sinal senoidal fique centrado em `1,65 V` e não ultrapasse os limites seguros do conversor analógico-digital do ESP32.
- **Fio Marrom (`GND`):** conectado à linha `-GND` do barramento central (Coluna `36`), equalizando a referência de terra.
- **Fio Amarelo (`OUT`):** conectado diretamente ao furo do pino **`GPIO 35`** (`ADC1_CH7`) do ESP32 (Coluna `14` do Bloco Inferior, furo `d14`, exatamente abaixo do pino `GPIO 34`).

<div align="center">

**Foto 3A — Pinos do Módulo `AC_Voltage_LM358_V3` com Fios Laranja (`VCC`), Amarelo (`OUT`) e Marrom (`GND`)**

<img src="../../assets/passo3_lm358_pinos_modulo.png" alt="Identificação dos pinos VCC, OUT e GND no verso do módulo AC_Voltage_LM358_V3" width="45%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

<br><br>

**Foto 3B — Vista Geral da Protoboard com o Sensor de Tensão Integrado à Bancada**

<img src="../../assets/passo3_lm358_visao_geral.png" alt="Vista geral da protoboard com o módulo LM358 e suas conexões para 3.3V, GND e GPIO 35 do ESP32" width="55%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

<br><br>

**Foto 3C — Detalhe das Conexões no ESP32: Fio Amarelo no `GPIO 35` e Fio Laranja/Marrom na Alimentação**

<img src="../../assets/passo3_lm358_conexoes_esp32.png" alt="Close-up do ESP32 mostrando o fio amarelo do LM358 inserido no GPIO 35 imediatamente ao lado do pino GPIO 34 do SCT-013" width="55%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

---

### Etapa 4 — Montagem do Sensor de Fluxo de Água `YF-S201` com Divisor de Tensão de Proteção

O sensor de fluxo de efeito Hall `YF-S201` foi integrado ao protótipo respeitando a tolerância de tensão do microcontrolador ESP32:
- **Alimentação (`5V` e `GND`):** O fio vermelho do sensor recebe `+5V` do barramento superior e o fio preto (jumper azul) é conectado à linha comum de terra (`-GND`).
- **Condicionamento de Sinal (Divisor Resistivo):** Como o sensor gera pulsos de `5 V` e o ESP32 opera com lógica de `3,3 V`, o pulso de saída (fio amarelo) passa por um divisor resistivo que atenua o sinal para aproximadamente `3,3 V`, eliminando o risco de sobretensão no pino digital.
- **Entrada no ESP32:** O sinal atenuado (jumper branco) conecta-se com precisão ao furo do pino **`GPIO 25`** (Coluna `11` do Bloco Inferior), pino configurado no firmware com interrupção digital por borda de subida (`RISING`).

<div align="center">

**Foto 4A — Plugue do Sensor `YF-S201` Conectado aos Jumpers Vermelho (`VCC`), Amarelo (`Sinal`) e Azul (`GND`)**

<img src="../../assets/passo4_sensor_agua_plugue.png" alt="Conector de 3 pinos do sensor de agua YF-S201 com os jumpers correspondentes" width="55%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

<br><br>

**Foto 4B — Divisor Resistivo na Protoboard Atenuando o Sinal de 5V para 3.3V**

<img src="../../assets/passo4_sensor_agua_divisor.png" alt="Divisor resistivo atenuando o pulso do sensor de fluxo de água antes de enviar ao ESP32" width="75%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

<br><br>

**Foto 4C — Vista Geral da Bancada com os 3 Sensores Integrados (Corrente, Tensão e Água)**

<img src="../../assets/passo4_sensor_agua_geral.png" alt="Vista geral da bancada mostrando o SCT-013, o LM358 e o YF-S201 todos interligados na protoboard" width="75%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

---

### Etapa 5 — Instalação do Botão Físico de Modos de Exibição do LCD (`GPIO 32`)

Para a alternância entre telas no display LCD e seleção de fluxos no firmware, foi instalada uma chave push-button tátil de `6x6 mm` conectada ao pino digital `GPIO 32`:
- **Referência de Nível Lógico Baixo (`GND`):** O terminal esquerdo do botão conecta-se via jumper azul diretamente à linha `-GND` do barramento central.
- **Linha de Sinal (`GPIO 32`):** O terminal direito conecta-se através de um jumper rígido vermelho rente à protoboard ao furo **`d13`** (Coluna `13` do Bloco Inferior), logo abaixo do pino **`GPIO 32`** do ESP32.
- **Funcionamento no Firmware (Sprint 2):** O ESP32 ativava o resistor de elevação interno (`INPUT_PULLUP`), mantendo o pino em `3,3 V` (nível lógico alto) em repouso. Ao pressionar o botão, o circuito fecha para `GND` (nível lógico baixo), disparando a interrupção por hardware `FALLING` com filtro de *debounce* por software de `260 ms`. Na Sprint 3, essa configuração foi substituída pelo filtro RC por hardware da Etapa 5.1: o pino passou a ser lido como `INPUT`, sem o *pull-up* interno, e a guarda por software da interrupção caiu para `50 ms`.

<div align="center">

**Foto 5A — Vista Superior do Botão Tátil e Jumper Rígido Vermelho Rente à Protoboard Conectado ao `GPIO 32`**

<img src="../../assets/passo5_botao_superior.png" alt="Vista superior do botão tátil instalado com fio azul no GND e jumper vermelho no GPIO 32" width="75%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

<br><br>

**Foto 5B — Detalhe Aproximado da Conexão da Linha de Sinal no Pino `GPIO 32` (Coluna 13)**

<img src="../../assets/passo5_botao_zoom.png" alt="Close-up do ESP32 mostrando o jumper vermelho do botão inserido no GPIO 32 entre os pinos dos sensores analógicos e o sensor de água" width="75%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

---

### Etapa 5.1 — Filtro RC de *Debounce* por Hardware no Botão (Sprint 3)

Na Sprint 3, o botão passou a ter *debounce* por hardware. O filtro RC fica na Coluna `26` do Bloco Inferior, a mesma do terminal do botão ligado ao `GPIO 32`:
- **Resistor de *pull-up* `10 kΩ` (`R10`)** (marrom-preto-laranja): `a26` $\rightarrow$ linha `+3.3V` do barramento central. Mantém o pino em nível alto com o botão solto.
- **Capacitor eletrolítico `2,2 µF` (`C2`):** perna positiva em `c26` e negativa em `c30`, com jumper vermelho da Coluna `30` até a linha `-GND` do barramento central. Absorve os repiques do contato.
- **Dimensionamento:** τ = R × C = 10 kΩ × 2,2 µF = 22 ms. Ao soltar o botão, o pino volta ao nível alto (75 % de 3,3 V) após t = τ × ln 4 ≈ 30 ms, tempo maior que o repique típico de um botão (5 a 10 ms) e menor que o atraso perceptível pelo usuário (cerca de 100 ms).
- **Firmware:** o pino é configurado como `INPUT`, sem o `INPUT_PULLUP` interno (cerca de 45 kΩ), que ficaria em paralelo com o resistor de 10 kΩ (≈ 8,2 kΩ) e reduziria τ para cerca de 18 ms. A guarda por software da interrupção (`BUTTON_ISR_DEBOUNCE_MS`) caiu de 260 ms para 50 ms e só descarta bordas espúrias na subida lenta do RC, de modo que cada toque troca uma única tela.

<div align="center">

**Foto 5C — Vista Superior da Protoboard com o Filtro RC do Botão (Coluna 26) e o LED de Conectividade (Colunas 37 a 32)**

<img src="../../assets/evidencias/debounce-rc-led-conectividade-vista-superior.jpg" alt="Vista superior da protoboard com o botão, o resistor de 10 kΩ e o capacitor de 2,2 µF do filtro RC e o LED vermelho de conectividade" width="75%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

---

### Etapa 6 — Montagem do LED RGB Difuso com Resistores Limitadores de Corrente (`220 Ω`)

Para a sinalização visual de status do sistema (Operação Normal / Alerta de Consumo / Falha), foi instalado um LED RGB difuso de `5 mm` de cátodo comum, protegido por três resistores limitadores de corrente:
- **Resistores de Proteção:** Foram utilizados 3 resistores de **`220 Ω`** (faixas Vermelho-Vermelho-Marrom-Dourado), um para cada ânodo do LED, limitando a corrente em torno de `10 mA` por cor e protegendo as portas digitais do ESP32 contra sobrecorrente.
- **Canal Vermelho (`R`):** Jumper vermelho conectado ao pino **`GPIO 4`** do ESP32 (Coluna `7` do Bloco Superior).
- **Canal Verde (`G`):** Jumper verde conectado ao pino **`GPIO 16`** do ESP32 (Coluna `8` do Bloco Superior).
- **Canal Azul (`B`):** Jumper azul conectado ao pino **`GPIO 17`** do ESP32 (Coluna `9` do Bloco Superior).
- **Cátodo Comum (`GND`):** O terminal mais longo do LED (cátodo comum) é interligado diretamente ao barramento negativo `-GND` da protoboard através de jumper preto.

<div align="center">

**Foto 6A — Vista Superior do LED RGB e seus Três Resistores de `220 Ω` Conectados aos Pinos Digitais**

<img src="../../assets/passo6_led_rgb_resistores.png" alt="Vista superior do LED RGB com resistores de 220 ohms e cabos vermelho, verde e azul" width="75%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

<br><br>

**Foto 6B — Conexão dos Três Jumpers Coloridos nos Pinos `GPIO 4` (R), `GPIO 16` (G) e `GPIO 17` (B) do ESP32**

<img src="../../assets/passo6_led_rgb_esp32.png" alt="Close-up do ESP32 mostrando a conexão dos fios vermelho, verde e azul nos GPIOs 4, 16 e 17" width="55%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

<br><br>

**Foto 6C — Vista Geral da Protoboard com o LED RGB Totalmente Integrado ao Circuito**

<img src="../../assets/passo6_led_rgb_geral.png" alt="Vista geral da protoboard com o circuito de controle de LED RGB funcionando em conjunto com os demais sensores" width="55%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

---

### Etapa 7 — Conexão do Display LCD 16x2 com Módulo de Comunicação I²C (`PCF8574T`) e Conversor `LS1` (`RNF21`)

O display LCD 16x2 equipado com mochila adaptadora I²C serial (`PCF8574T`) foi integrado à bancada para exibição em tempo real das métricas de consumo de água (L/min, Litros totais) e eletricidade (V, A, W, Wh):
- **Alimentação (`VCC` e `GND`):** Jumper verde conectado à linha `+5V` do barramento para assegurar retroiluminação brilhante e contraste ideal dos caracteres alfanuméricos, e jumper amarelo conectado à linha comum de terra (`-GND`).
- **Barramento I²C e Conversão de Nível Lógico (`RNF21`):** 
  - Em atendimento estrito à restrição `RNF21` (limite máximo de 3,6 V nos pinos do ESP32), o barramento I²C utiliza o conversor de nível bidirecional `LS1` (3,3 V ↔ 5 V) catalogado no BOM: os pinos `SDA` e `SCL` do LCD conectam-se ao lado `HV` (5 V), enquanto o lado `LV` (3,3 V) conecta-se aos pinos **`GPIO 21` (`SDA`)** (Coluna `14` Sup.) e **`GPIO 22` (`SCL`)** (Coluna `17` Sup.).
  - Em medição direta com multímetro na bancada, a tensão em nível alto nos pinos com o barramento em dreno aberto operando com o ESP32 registrou **3,28 V**, atestando operação com total integridade elétrica e margem de segurança contra sobretensões.
- **Configuração no Firmware:** O barramento I²C opera com endereço padrão `0x27` a `100 kHz`, inicializado de forma robusta com recuperação automática (`lcd.init()`) em caso de desconexão momentânea sem travar o processamento dos sensores.

<div align="center">

**Foto 7A — Pinos do Adaptador I²C do LCD 16x2 com Fios Cinza (`SCL`), Vermelho (`SDA`), Verde (`VCC`) e Amarelo (`GND`)**

<img src="../../assets/passo7_lcd_pinos_modulo.png" alt="Identificação dos pinos SCL, SDA, VCC e GND no verso do adaptador I2C do LCD" width="45%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

<br><br>

**Foto 7B — Detalhe da Conexão dos Pinos I²C no ESP32: Vermelho no `GPIO 21` (`SDA`) e Cinza no `GPIO 22` (`SCL`)**

<img src="../../assets/passo7_lcd_esp32_zoom.png" alt="Close-up do ESP32 mostrando os fios SDA no pino 21 e SCL no pino 22 do barramento I2C" width="55%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

<br><br>

**Foto 7C — Vista Geral da Bancada com o Display LCD 16x2 Conectado ao Sistema**

<img src="../../assets/passo7_lcd_visao_geral.png" alt="Vista geral da bancada mostrando o display LCD conectado em conjunto com os sensores e atuadores" width="55%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

---

### Etapa 8 — LED de Conectividade no `GPIO 26` (Sprint 3)

Um segundo LED, vermelho de 5 mm, sinaliza o estado da conexão do nó, separado da severidade mostrada pelo LED RGB. O `GPIO 26` estava livre, não é pino de *strapping* e não muda de estado na inicialização do ESP32:
- **Sinal:** jumper da Coluna `10` do Bloco Inferior (abaixo do pino `GPIO 26`, em `b10`) até `e37`.
- **Resistor limitador `220 Ω` (`R11`)** (vermelho-vermelho-marrom): `c37` $\leftrightarrow$ `d34`, limitando a corrente em cerca de 6 mA ((3,3 V − 2,0 V) / 220 Ω).
- **LED (`LED2`):** ânodo (perna longa) em `b34`; cátodo (perna curta) em `b32`, com jumper vermelho da Coluna `32` até a linha `-GND` do barramento central.
- **Estados previstos no firmware:** apagado = sem Wi-Fi; piscando = Wi-Fi sem broker; aceso = MQTT conectado.

<div align="center">

**Foto 8A — Vista Lateral da Protoboard com o LED de Conectividade e o Filtro RC do Botão**

<img src="../../assets/evidencias/debounce-rc-led-conectividade-vista-lateral.jpg" alt="Vista lateral da protoboard com o LED vermelho de conectividade e seu resistor de 220 Ω, o botão e o filtro RC" width="75%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

---

### Etapa 9: Sensor de Temperatura `BMP280` no Barramento I²C (`GPIO 21` e `GPIO 22`, Sprint 4)

O módulo `GY-BME/BMP280` (confirmado na bancada com chip `BMP280`, `Chip ID 0x58`, endereço I²C `0x76`) foi integrado ao mesmo barramento I²C já utilizado pelo display LCD 16×2 (`0x27`), sem conflito de endereços e operando diretamente em `3,3 V` (`RNF21`):
- **Alimentação (`3,3 V` apenas):** jumper `VIN` ligado ao barramento `+3.3V` central (Coluna `20`) e `GND` ao barramento `-GND` central (Coluna `20`). Nunca alimentar o módulo em `5 V`.
- **Sinais I²C:** `SDA` conectado ao furo livre `f14` do Bloco Superior (`GPIO 21`) e `SCL` conectado ao furo livre `f17` do Bloco Superior (`GPIO 22`).
- **Observação técnica:** como o chip físico da bancada é o `BMP280` (`0x58`), ele fornece leitura válida de temperatura em `°C` e mantém a umidade marcada como `indisponivel` (`RN12`), estando o firmware preparado para ler umidade automaticamente caso o módulo seja trocado por um `BME280` (`0x60`).

A Foto 9A mostra a vista superior do ESP32 (`T26-G5`) com a ligação dos quatro jumpers do `BMP280` nos pinos I²C junto ao restante da bancada.

<div align="center">

**Foto 9A: Vista Superior dos Pinos do ESP32 (`T26-G5`) com os Jumpers do `BMP280` no I²C e do `HW-072`**

<img src="../../assets/manual/passo9_bmp280_pinagem_i2c.jpg" alt="Vista superior da protoboard mostrando o ESP32 T26-G5, os quatro jumpers do módulo BMP280 no barramento I2C e o módulo HW-072 ligado" width="75%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

---

### Etapa 10: Sensor de Vibração `HW-072` no `GPIO 27` e Validação em Bancada (Sprint 4)

O sensor digital de vibração `HW-072` foi conectado ao `GPIO 27` (pino livre fora do barramento de *strapping* e compatível com interrupção externa) operando em `3,3 V` (`RNF21`):
- **Alimentação:** `VCC` ligado ao barramento `+3.3V` central (Coluna `22`) e `GND` ao barramento `-GND` central (Coluna `22`).
- **Sinal digital (`DO`):** conectado ao furo livre `c9` do Bloco Inferior (`GPIO 27`).

A Foto 10A destaca o módulo `HW-072` energizado com a serigrafia legível e os dois LEDs indicadores acesos. A Foto 10B apresenta a vista geral da montagem completa da Sprint 4 (ESP32, LCD 16×2, LED RGB, LED de conectividade, botão com debounce RC, sensores de água, energia, `BMP280` e `HW-072`). A Foto 10C registra o Monitor Serial comprovando a detecção do `BMP280` em `0x76` (`27,6 °C`, `valida`), a leitura simultânea do `HW-072` no `GPIO 27` (`valida`) e a integridade dos demais sensores da Sprint 3.

<div align="center">

**Foto 10A: Detalhe do Módulo de Vibração `HW-072` Energizado em `3,3 V`**

<img src="../../assets/manual/passo10_hw072_vibracao.jpg" alt="Detalhe do sensor de vibração HW-072 com serigrafia legível, potenciômetro de ajuste, cilindro sensor azul e LEDs indicadores acesos" width="70%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

<br><br>

**Foto 10B: Vista Geral da Montagem Física Completa da Sprint 4 na Protoboard**

<img src="../../assets/manual/montagem_geral_sprint4.jpg" alt="Vista geral da bancada com o ESP32 T26-G5, display LCD 16x2 aceso, LED RGB verde, sensor de água YF-S201, sensor de vibração HW-072 e sensor de temperatura BMP280" width="75%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

<br><br>

**Foto 10C: Evidência no Monitor Serial da Leitura Simultânea do `BMP280` (`0x76`) e do `HW-072` (`GPIO 27`)**

<img src="../../assets/evidencias/i2c-bmp280-hw072-serial.jpg" alt="Captura do Monitor Serial mostrando o BMP280 reconhecido no endereço I2C 0x76 lendo 27,6 C, o HW-072 no GPIO 27 com qualidade válida e os demais sensores íntegros" width="90%">

<sup>Fonte: Material produzido pelos autores (2026).</sup>

</div>

---

## 5. Fusão dos Sensores de Energia (`SCT-013` + `LM358_V3`) e Diagnóstico Inteligente de Falhas / Curtos (`RNF06`)

### 5.1. Operação Unificada dos Sensores de Energia (`SCT-013` + `LM358_V3`) e Tela Estática Única (`MODE_ENERGY`)

&ensp;&ensp;&ensp; No monitoramento predial da JLL, medir apenas a corrente elétrica não basta para conhecer o consumo real em Watts (`W`) e Quilowatt-hora (`kWh`), pois a tensão da concessionária pode variar ou sofrer subtensão. Por isso, o firmware realiza a **fusão dos dois sensores em cada janela de 1 segundo (1000 amostras/s via Algoritmo de Welford)**:

1. **Canal de Corrente (`SCT-013` no `GPIO 34` / `ADC1_CH6`):**
   - Mede a corrente alternada eficaz ($I_{\text{RMS}}$, em Ampères `A`) que percorre o condutor Fase, descontando automaticamente o *offset* contínuo de polarização (`~1,65 V`).
2. **Canal de Tensão (`AC_Voltage_LM358_V3` / `ZMPT101B` no `GPIO 35` / `ADC1_CH7`):**
   - Mede a tensão alternada eficaz ($V_{\text{RMS}}$, em Volts `V`) e monitora a integridade elétrica do amplificador operacional `LM358` alimentado em `3,3 V`.
3. **Cálculo Integrado e Exibição em Tela Única Estática no Display LCD (`MODE_ENERGY`):**
   - **Potência Ativa/Aparente Instantânea (`W`):**
     $$P(W) = V_{\text{LM358}} (V) \times I_{\text{SCT-013}} (A)$$
   - **Consumo Acumulado de Energia (`Wh` / `kWh`):**
     $$E_{\text{acumulado}}(Wh) = E_{\text{anterior}}(Wh) + P(W) \times \frac{\Delta t(s)}{3600}$$
   - **Estrutura Visual Estática da Tela 2 (`MODE_ENERGY`) no LCD 16x2:**
     Diferente de versões preliminares de simulação que cogitavam alternância temporizada de telas a cada 3 segundos, o firmware do protótipo físico consolida **todas as variáveis na mesma tela estática**, eliminando trocas automáticas involuntárias que prejudicariam a leitura do técnico de campo. Conforme implementado nas linhas 685 a 695 do código [`teste_agua_lcd_rgb.ino`](../../src/firmware/teste_agua_lcd_rgb/teste_agua_lcd_rgb.ino):
     - **Linha 0 fixa:** `E:NORM C: 0.85Wh`
       *(Exibe o status da energia `E:PARA`, `E:NORM` ou `E:SOBR` e o consumo acumulado em Watt-hora `Wh` integrado monotonicamente a cada segundo)*
     - **Linha 1 fixa:** `220V 1.45A  319W`
       *(Exibe simultaneamente a Tensão eficaz medida pelo LM358 em Volts, a Corrente eficaz do SCT-013 em Ampères e a Potência ativa calculada em Watts)*

---

### 5.2. Sequência de Inicialização e Autodiagnóstico Estática Controlada pelo Botão (`GPIO 32`)

&ensp;&ensp;&ensp; Em conformidade com o firmware real da bancada (`runBootDiagnosticsSequence()`), a inicialização do dispositivo **NÃO utiliza temporizadores automáticos de espera (como os antigos 3,0 s ou 3,5 s por etapa)**. O sistema adota uma abordagem de **inspeção estática passo a passo**: cada teste de hardware congela o LCD na respectiva mensagem e sinaliza a cor correspondente no LED RGB, aguardando que o operador pressione intencionalmente a chave tátil no **`GPIO 32`** (com o filtro RC de *debounce* por hardware e a guarda de **`50 ms`** na interrupção) para validar e avançar para o próximo subsistema:

1. **Etapa 1/5 — Boas-vindas e Login Inicial (`LED RGB: Verde`):**
   - **Display LCD:** `Ola, Tecnico!   ` / `Click P32 p/Prox`
   - **Ação:** O sistema sinaliza prontidão e aguarda o operador pressionar o botão no `GPIO 32` para iniciar o checklist dos módulos.
2. **Etapa 2/5 — Autodiagnóstico do Cartão MicroSD SPI (`GPIOs 5, 18, 19, 23`):**
   - **Se o cartão for detectado e montado em FAT32 (`LED RGB: Verde`):**
     - **Display LCD:** `1.Cartao SD: OK!` / `FAT32 Pronto! > `
   - **Se o cartão estiver ausente ou desconectado (`LED RGB: Vermelho`):**
     - **Display LCD:** `1.SD: NAO DETECT` / `RAM Ativa (P32>)`
     - **Ação de Resiliência (`RNF06`):** O firmware passa a contar em RAM (`ramBufferedRows`) as leituras não gravadas, sem armazená-las, e permite que o técnico continue a inicialização pressionando o botão.
3. **Etapa 3/5 — Diagnóstico do Sensor de Vazão de Água `YF-S201` (`GPIO 25`) (`LED RGB: Amarelo`):**
   - **Display LCD:** `2.Agua YF-S201  ` / `Pino 25: OK!  > `
   - **Ação:** Valida o canal de interrupção externa do sensor Hall e a presença do divisor de tensão resistivo.
4. **Etapa 4/5 — Diagnóstico Elétrico dos Sensores de Energia (`SCT-013` P34 + `LM358_V3` P35):**
   - **Display LCD (Linha 1 em tempo real):** Exibe a tensão contínua aferida nos pinos: `34: 1.6V  35: 1.6V`.
   - **Se as tensões de bias estiverem corretas (SCT entre 1,20 V e 2,10 V e LM358 $\le$ 3,05 V) (`LED RGB: Verde`):**
     - **Display LCD:** `3.SCT+LM358: OK!` / `34: 1.6V  35: 1.6V`
   - **Se houver curto-circuito ou polarização fora da faixa (`LED RGB: Vermelho`):**
     - **Display LCD:** `3.ERRO ENERGIA! ` / `34: X.XV  35: X.XV`
5. **Etapa 5/5 — Diagnóstico do Módulo Wi-Fi e Medição de Sinal RSSI (`LED RGB: Azul`):**
   - O rádio executa o escaneamento ou conexão na rede IEEE 802.11 e exibe o RSSI em dBm:
   - **Display LCD:** `4.WiFi Validado!` / `OK! -55dBm P32>`

&ensp;&ensp;&ensp; Ao pressionar o botão pela quinta vez, o microcontrolador encerra a sequência de boot (`inBootSequence = false`), entra no Modo 0 (`MODE_WIFI`) e disponibiliza as **4 telas de monitoramento estático** (alternadas em ciclo 0 $\rightarrow$ 1 $\rightarrow$ 2 $\rightarrow$ 3 $\rightarrow$ 0 a cada toque no botão do `GPIO 32`, com o filtro RC de *debounce* por hardware).

---

### 5.3. Tabela Completa de Diagnóstico de Falhas, Curtos e Mensagens no LCD (`RNF06`)

&ensp;&ensp;&ensp; O Quadro abaixo consolida as mensagens reais implementadas no firmware [`teste_agua_lcd_rgb.ino`](../../src/firmware/teste_agua_lcd_rgb/teste_agua_lcd_rgb.ino) para detecção de anomalias elétricas, curto-circuitos e ausência de periféricos:

| Subsistema / Condição Elétrica | Mensagem na Linha 0 do LCD | Mensagem na Linha 1 do LCD | Causa Física Provável | Comportamento de Resiliência e Solução (`RNF06`) |
| :--- | :--- | :--- | :--- | :--- |
| **MicroSD Ausente na Inicialização** (`Setup`) | `1.SD: NAO DETECT` | `RAM Ativa (P32>)` | Cartão MicroSD não inserido no slot ou fiação SPI desconectada | Ativa buffer em memória RAM; permite avançar o setup pelo botão no `GPIO 32`. |
| **MicroSD Ausente na Operação Normal** (`Modo 3`) | `SD:ERRO SemCabo!` | `RAM:#000 P5..P23` | Cartão ejetado ou perda de contato durante a gravação | Retém leituras no buffer circular em RAM (`#000` = registros em fila) sem travar o processamento. |
| **MicroSD Operando com Sucesso** (`Modo 3`) | `SD:OK Gravando1s` | `Reg:#042  12.4KB` | Cartão montado em FAT32 gravando no arquivo `/dados_sensores.csv` | Grava 1 linha/s com cabeçalho canônico e integridade temporal. |
| **SCT-013 Curto com GND / Fio Solto** (`GPIO 34 < 0,30 V`) | `ERRO P34:SOLTO/0` | `Checar SCT e 10k` | Jumper do `GPIO 34` solto ou terminal conectado diretamente ao terra | Registra campo em branco no CSV (`RN12`); requer verificação do fio marrom no pino 34 e resistor `R4` (`10 kΩ`). |
| **SCT-013 Curto com 3,3 V** (`GPIO 34 > 3,00 V`) | `ERRO P34:CURTO3V` | `Checar GND do R5` | Resistor inferior `R5` solto do barramento `-GND` ou curto com `+3,3 V` | Alerta no LCD e Serial; restabelecer o jumper do resistor `R5` à trilha de terra. |
| **SCT-013 Polarização Incorreta** (`V_DC fora de 1,2 V .. 2,1 V`) | `ERRO P34: 0.85V ` | `Ajustar 2x 10k  ` | Resistores assimétricos no divisor de tensão de 1,65 V | Substituir resistores por dois componentes idênticos de `10 kΩ` (1%). |
| **SCT-013 Ceifamento de Sinal** (`Clipping`) | `ALERTA SCT CLIP!` | `Checar Plugue P2` | Onda senoidal atingindo os trilhos de 0 V ou 3,3 V | Verificar o encaixe do conector P2 do sensor no jack da bancada. |
| **LM358_V3 Curto com 3,3 V** (`GPIO 35 > 3,05 V`) | `ERRO P35:CURTO3V` | `Checar LM358 OUT` | Curto-circuito na saída do amplificador operacional ou alimentação incorreta | Desconectar a entrada AC e conferir a alimentação de 3,3 V e GND do módulo `LM358`. |
| **Água YF-S201 Ruído / Fio Flutuante** (`f > 600 pulsos/s`) | `ERRO AGUA (P25)!` | `Ruido/Fio Solto!` | Terminal de pulso desconectado captando ruído eletromagnético | Verificar conexão do divisor resistivo e o aterramento comum do sensor. |
| **Botão Travado em Nível Baixo** (`GPIO 32 LOW > 5 s`) | `ALERTA P32:CURTO` | `Botao Preso GND!` | Chave tátil travada mecanicamente ou jumper em curto com `-GND` | Destravar a chave tátil ou afastar jumper da trilha de terra da protoboard. |
| **Display LCD Desconectado** (`Wire.endTransmission() != 0`) | *(Apaga / Sem sinal)* | *(Display inoperante)* | Mau contato momentâneo nos fios `SDA` (`P21`) ou `SCL` (`P22`) | O microcontrolador continua executando o loop normalmente e, ao reconectar, executa `lcd.init()` automático. |
