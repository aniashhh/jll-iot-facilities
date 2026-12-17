# Pesquisa de Mercado de Componentes de Prateleira (Sprint 2 — Task T09)

**Projeto:** Plataforma IoT para Gestão de Facilities (JLL x Inteli — Grupo 05)  
**Card:** #45 — SP02: [Extra] Pesquisa de mercado de prateleira  
**Base:** lista de materiais do nó (Quadro 3, seção 3.1.7 da [`documentacao.md`](../documentacao.md)), firmware em [`src/firmware/`](../../src/firmware/) e pinagem em [`esquema_pinagem_protoboard.md`](./esquema_pinagem_protoboard.md)  
**Data da cotação:** 05/11/2026

---

## 1. Objetivo e critérios

&ensp;Esta pesquisa compara opções de prateleira, isto é, produtos vendidos prontos em lojas brasileiras, que a JLL pode comprar para as cinco funções do nó de monitoramento: **medição de água**, **medição de energia**, **controlador**, **display** e **armazenamento**. Para cada função há pelo menos duas alternativas, com preço, fornecedor, link e a verificação de compatibilidade com o ESP32. No fim de cada categoria vem a recomendação justificada, que será usada na atualização do BOM (card #46, T10).

&ensp;Os critérios de comparação foram:

- **Compatibilidade com o ESP32:** nenhum pino de entrada acima de 3,6 V (RNF21) e interface que o ESP32 já suporta (GPIO, ADC, I²C, SPI ou UART).
- **Alimentação:** o nó deve funcionar com fonte de 5 V / 1 A, com no máximo 500 mA (RNF24).
- **Armazenamento:** cartão microSD de no mínimo 4 GB para o buffer local (RNF19).
- **Preço e disponibilidade:** produto em estoque em loja brasileira na data da cotação.
- **Adequação ao uso real:** robustez para quadros elétricos e casas de máquinas e esforço de instalação.

> **Sobre os preços:** valores consultados em 05/11/2026. Para MakerHero e Usinainfo, o preço indicado é o do cartão (as duas lojas dão cerca de 5% de desconto no PIX). Para a KaBuM!, o preço indicado é o do PIX, que é o que a loja destaca. Preços e estoque mudam com frequência e devem ser confirmados no momento da compra.

---

## 2. Medição de água

<div align="center">
<sup>Quadro 1 - Alternativas para medição de água</sup>
</div>

| Alternativa | Fornecedor | Preço | Compatibilidade com o ESP32 | Pontos fortes | Limitações |
|---|---|---:|---|---|---|
| **A1. Sensor de fluxo YF-S201 G1/2", 1–30 L/min** (atual, S3) | [MakerHero](https://www.makerhero.com/produto/sensor-de-fluxo-de-agua-12-yf-s201/) · [Usinainfo](https://www.usinainfo.com.br/sensores-de-fluxo-e-vazao/sensor-de-fluxo-de-agua-yf-s201-g12-1-30-lmin-2578.html) | R$ 29,90 · R$ 27,94 | Pulso de efeito Hall alimentado em 5 V. **Exige o divisor 10 kΩ / 20 kΩ** para baixar o pulso a 3,3 V (RNF21), como já está no protótipo. | Barato, já validado no protótipo e no firmware. | Corpo plástico, precisão de bancada, sem certificação metrológica. |
| **A2. Sensor de fluxo YF-B7 G1/2", metálico, 1–25 L/min, com sensor de temperatura** | [Usinainfo](https://www.usinainfo.com.br/sensores-de-fluxo-e-vazao/sensor-de-fluxo-de-agua-yf-b7-g-12-1-25-lmin-metalico-com-sensor-de-temperatura-6073.html) | R$ 101,43 | Mesmo princípio do YF-S201 (pulso Hall em 5 V): **também exige o divisor** para 3,3 V. O termistor de temperatura usa uma entrada ADC. | Corpo metálico, mais durável em instalação hidráulica real. Mede também a temperatura da água. | Cerca de 3,5 vezes o preço do YF-S201, e continua sem certificação metrológica. |
| **A3. Hidrômetro unijato 1/2" pré-equipado para telemetria + emissor de pulsos** | Sem preço publicado em loja. **Referência pública:** composição [ORSE-12250](https://orcamentor.com/orse/composicoes/ORSE-12250/) (CEHOP/SE, 07/2026), com fornecimento e assentamento do hidrômetro. O emissor de pulsos precisa de cotação com o fabricante do hidrômetro. | R$ 192,68 (referência, sem o emissor) | O emissor é um **contato seco (reed)**. Ele vai direto num GPIO com `INPUT_PULLUP` em 3,3 V, **sem divisor**. Cada pulso equivale a um volume fixo (por exemplo, 1 L/pulso). | Equipamento de mercado, padronizado e com selo do Inmetro. É o tipo de medidor que a JLL já encontra nos prédios. | Exige instalação hidráulica por profissional e a escolha de um emissor compatível com a marca do hidrômetro. Preço final depende de cotação. |

**Recomendação:** manter o **YF-S201 (A1)** no protótipo, porque é o mais barato, já está validado e atende ao MVP. Para a implantação nos prédios da JLL, recomendar o **hidrômetro pré-equipado com emissor de pulsos (A3)**: é um medidor certificado, que o setor de facilities já conhece, e liga ao ESP32 com menos componentes (sem divisor). O YF-B7 (A2) só compensa se a medição da temperatura da água virar requisito.

---

## 3. Medição de energia

<div align="center">
<sup>Quadro 2 - Alternativas para medição de energia</sup>
</div>

| Alternativa | Fornecedor | Preço | Compatibilidade com o ESP32 | Pontos fortes | Limitações |
|---|---|---:|---|---|---|
| **E1. SCT-013-030 (30 A : 1 V) + módulo ZMPT101B** (atual, S2 + S5) | [Usinainfo – SCT-013-030](https://www.usinainfo.com.br/sensor-de-corrente/sensor-de-corrente-nao-invasivo-30a-sct013-saida-1v-4496.html) · [Usinainfo – ZMPT101B](https://www.usinainfo.com.br/sensor-de-tensao/sensor-de-tensao-ac-0-250v-zmpt101b-voltimetro-para-arduino-5658.html) | R$ 61,64 + R$ 17,94 = **R$ 79,58** | Sinais analógicos em **2 entradas ADC**. O SCT-013 precisa da referência de 1,65 V (2 × 10 kΩ + capacitor) para não gerar tensão negativa no pino. | Medição não invasiva da corrente e componentes conhecidos pelo grupo. | O ADC do ESP32 não é linear nas pontas da faixa, então a potência e a energia exigem calibração no firmware. São mais componentes passivos na montagem. |
| **E2. PZEM-004T V4.0, 100 A, com TC e saída serial TTL** | [Usinainfo](https://www.usinainfo.com.br/voltimetro-digital-analogico/voltimetro-ac-wattimetro-amperimetro-pzem-004t-v40-100a-260v-com-saida-ttl-tc-9126.html) | R$ 103,04 | Saída **UART TTL compatível com 3,3 V e 5 V** (ficha técnica do V4.0) e isolamento digital. Liga na UART2 do ESP32 (2 pinos), sem ADC. Há biblioteca pronta para o ESP32 (`PZEM004Tv30`). | Um único módulo entrega tensão, corrente, potência ativa, energia acumulada, fator de potência e frequência, já calculados e calibrados. Substitui o SCT-013, o ZMPT101B e os passivos da malha de 1,65 V. | Os bornes de tensão ligam direto na rede de 127/220 V, então a instalação deve seguir a NBR 5410 e ser feita por eletricista. |
| **E3. PZEM-016, Modbus RS485, 100 A, com TC + conversor TTL–RS485 HW-519** | [Usinainfo – PZEM-016](https://www.usinainfo.com.br/sensores-rs485/medidor-de-energia-modbus-rs485-pzem-016-80260vac-100a-tc-peacefair-8746.html) · [Usinainfo – HW-519](https://www.usinainfo.com.br/conversores-rs485/conversor-ttl-para-rs485-hw-519-8683.html) | R$ 235,29 + R$ 7,19 = **R$ 242,48** | RS485/Modbus RTU convertido para UART pelo HW-519, que **opera de 3,3 V a 5 V** (alimentado com os 3,3 V do ESP32). | RS485 aceita cabos longos, então o medidor pode ficar no quadro elétrico e o ESP32 em outro ponto. Modbus é o protocolo padrão de automação predial. | Custa cerca de 3 vezes o E1. Exige conversor e a mesma instalação na rede elétrica do E2. |

**Recomendação:** trocar o conjunto SCT-013 + ZMPT101B pelo **PZEM-004T V4.0 (E2)**. Ele custa cerca de R$ 23 a mais que o conjunto atual, mas entrega energia e potência já calibradas (RN09, RF001), libera dois pinos de ADC e reduz a montagem. O **PZEM-016 (E3)** fica como opção para quando o quadro elétrico estiver longe do nó, porque o RS485 suporta essa distância e o Modbus facilita a integração com sistemas prediais.

---

## 4. Controlador

<div align="center">
<sup>Quadro 3 - Alternativas de controlador</sup>
</div>

| Alternativa | Fornecedor | Preço | Compatibilidade | Pontos fortes | Limitações |
|---|---|---:|---|---|---|
| **C1. ESP32 DevKitC V4 (ESP32-WROOM-32, antena na placa)** | [MakerHero](https://www.makerhero.com/produto/placa-esp32-devkitc-v4/) | R$ 42,90 | É a placa de referência do firmware atual (mesmos pinos e bibliotecas). | Mais barata e fácil de encontrar. | A antena na placa perde alcance em subsolos e casas de máquinas. |
| **C2. ESP32-WROOM-32U DevKitC V4 (CP2102) + antena externa 2,4 GHz 3 dBi U.FL/IPEX** | [Usinainfo – placa](https://www.usinainfo.com.br/esp32/esp32-wroom-32u-devkitc-v4-com-wifi-bluetooth-e-cp2102-7077.html) · [Usinainfo – antena](https://www.usinainfo.com.br/esp8266/antena-wifi-e-bluetooth-24ghz-3dbi-uflipx1-2mm-para-esp32-esp8266-esp-07-e-hlk-rm04-5120.html) | R$ 64,74 + R$ 6,28 = **R$ 71,02** | Mesmo chip e mesma pinagem do WROOM-32 (o modelo usado na montagem física, segundo o esquema de pinagem). Lógica de 3,3 V. Roda o firmware atual sem mudanças. | A antena externa pode ser posicionada fora do quadro metálico, o que melhora o Wi-Fi onde o sinal é fraco (cenário do técnico Hank, seção 3.2.1). | Custa cerca de R$ 28 a mais que o C1, e a antena precisa ser fixada. |
| **C3. NodeMCU-32S (ESP32-WROOM-32, 38 pinos, USB-C)** | [Usinainfo](https://www.usinainfo.com.br/esp32/esp32s-nodemcu-iot-com-wifi-e-bluetooth-38-pinos-com-usb-c-e-cp2102-8796.html) | R$ 60,14 | Mesmo chip do C1, com lógica de 3,3 V. A ordem dos pinos da placa muda, então o mapa da protoboard precisa ser revisto. | Conector USB-C, mais resistente. | Mais cara que o C1 sem ganho de alcance. |
| **C4. ESP32-S3 DevKitC** | [MakerHero](https://www.makerhero.com/produto/placa-esp32-s3-devkitc/) | R$ 67,90 | Chip mais novo, com outra numeração de GPIO. **Exige ajustar a pinagem e o firmware.** | Mais memória e processamento. | O projeto não precisa desse desempenho e teria retrabalho no firmware. |

**Recomendação:** **ESP32-WROOM-32U com antena externa (C2)**. É o mesmo chip do firmware atual e já é o modelo usado na montagem física. A antena externa resolve o principal risco de campo, que é o sinal fraco em casas de máquinas e subsolos (RNF05, buffer local). O C1 continua como opção mais barata para nós instalados em áreas com bom Wi-Fi.

---

## 5. Display

<div align="center">
<sup>Quadro 4 - Alternativas de display</sup>
</div>

| Alternativa | Fornecedor | Preço | Compatibilidade com o ESP32 | Pontos fortes | Limitações |
|---|---|---:|---|---|---|
| **D1. LCD 16x2 com módulo I²C** (atual, LCD1) | [MakerHero](https://www.makerhero.com/produto/display-lcd-16x2-i2c-backlight-azul/) | R$ 19,90 | Funciona em 5 V: **exige o conversor de nível lógico** (LS1, R$ 3,90 na [MakerHero](https://www.makerhero.com/produto/conversor-de-nivel-logico-33-5v-bidirecional-4-canais/)) para proteger o I²C do ESP32 (RNF21). | Barato, já está no firmware (`LiquidCrystal I2C`). | Só 2 linhas de 16 caracteres, então o operador precisa trocar de tela com o botão. |
| **D2. LCD 20x4 com módulo I²C** | [MakerHero](https://www.makerhero.com/produto/display-lcd-20x4-i2c-backlight-azul/) | R$ 36,90 | Mesma situação do D1: 5 V com **conversor de nível lógico**. Usa a mesma biblioteca. | 4 linhas de 20 caracteres, o que permite mostrar água, energia, estado e alerta na mesma tela. | Maior e mais caro. A luz de fundo consome mais corrente. |
| **D3. OLED 0,96" 128x64 I²C** | [Usinainfo](https://www.usinainfo.com.br/display-arduino/display-oled-096-i2c-128x64-branco-5366.html) | R$ 27,94 | Opera de **3,3 V a 5 V**: ligado nos 3,3 V do ESP32, **dispensa o conversor de nível lógico**. Exige trocar a biblioteca do firmware (ex.: `Adafruit SSD1306` ou `U8g2`). | Alto contraste, sem luz de fundo, baixo consumo (ajuda na RNF24). Permite ícones e texto em mais linhas. | Tela pequena para leitura a distância. Imagens paradas por muito tempo podem marcar a tela. |

**Recomendação:** **OLED 0,96" I²C (D3)**. Ele funciona direto em 3,3 V, o que tira o conversor de nível lógico do circuito e elimina um ponto de risco da RNF21. Também consome menos e mostra mais informação que o LCD 16x2. O custo é praticamente o mesmo do conjunto atual (LCD 16x2 + LS1 = R$ 23,80). A troca exige mudar a biblioteca de display no firmware. Se o grupo não quiser mexer no firmware nesta sprint, o **LCD 20x4 (D2)** é a alternativa que mantém a biblioteca atual.

---

## 6. Armazenamento

<div align="center">
<sup>Quadro 5 - Alternativas de módulo leitor microSD</sup>
</div>

| Alternativa | Fornecedor | Preço | Compatibilidade com o ESP32 | Pontos fortes | Limitações |
|---|---|---:|---|---|---|
| **M1. Mini módulo leitor microSD SPI 3,3 V** (atual, SD1) | [Usinainfo](https://www.usinainfo.com.br/memorias-e-armazenamento/mini-sd-card-esp32-mini-leitor-micro-sd-card-esp32-5051.html) | R$ 6,44 | Alimentado em **3,3 V**, ligado direto ao SPI do ESP32 (GPIOs 5, 18, 19 e 23, os mesmos da montagem atual). | Feito para 3,3 V, sem regulador nem conversor. Pequeno. | Depende de os 3,3 V da placa aguentarem o pico de gravação do cartão. |
| **M2. Módulo leitor microSD SPI 5 V com nível lógico de 3,3 V** | [Usinainfo](https://www.usinainfo.com.br/memorias-e-armazenamento/sd-card-para-arduino-leitor-micro-sd-card-2637.html) | R$ 10,03 | Alimentado em 5 V, com regulador e conversão para lógica de 3,3 V. Compatível. | O regulador próprio alivia a linha de 3,3 V do ESP32. | Um pouco maior e mais caro. |
| **M3. OpenLog (ATmega328P) com slot microSD, interface serial** | [Usinainfo](https://www.usinainfo.com.br/memorias-e-armazenamento/openlog-datalogger-registrador-de-dados-serial-atmega328p-com-slot-micro-sd-5741.html) | R$ 53,19 | Recebe os dados por UART. | Grava sozinho, sem ocupar o ESP32. | Só grava, e o ESP32 não consegue reler o buffer para reenviar os dados depois de uma queda de rede (RN17). **Não atende ao projeto.** |

<div align="center">
<sup>Quadro 6 - Alternativas de cartão microSD (RNF19: mínimo de 4 GB)</sup>
</div>

| Alternativa | Fornecedor | Preço | Compatibilidade com o ESP32 | Pontos fortes | Limitações |
|---|---|---:|---|---|---|
| **S1. SanDisk Ultra microSDHC 32 GB, classe 10, UHS-I** | [KaBuM!](https://www.kabum.com.br/produto/130177/cartao-microsd-sandisk-ultra-microsdhc-uhs-i-32gb-100mb-s-com-adaptador-sdsqunr-032g-gn3ma) | R$ 99,90 (PIX) | microSDHC de 32 GB já vem em **FAT32**, formato lido pela biblioteca `SD` do ESP32. | Marca conhecida e boa relação custo-benefício. | Feito para uso comum, não para gravação contínua 24 horas por dia. |
| **S2. WD Purple microSD 32 GB, 16 TBW, para segurança eletrônica** | [KaBuM!](https://www.kabum.com.br/produto/314013/cartao-de-memoria-wd-purple-32gb-micro-sd-16tbw-seguranca-eletronica-4600162) | R$ 143,31 (PIX) | 32 GB em FAT32, compatível com a biblioteca `SD`. | Feito para gravação contínua (câmeras), com vida útil declarada de 16 TB gravados. | Cerca de 43% mais caro que o S1. |
| **S3. SanDisk microSD 64 GB, classe 10** | [MakerHero](https://www.makerhero.com/produto/cartao-de-memoria-classe-10-64gb-microsd-sandisk-com-adaptador/) | R$ 199,90 | Cartões de 64 GB vêm em **exFAT**, que a biblioteca `SD` do ESP32 não lê na configuração padrão. **Precisa ser formatado em FAT32** antes do uso. | Mais espaço. | Caro e superdimensionado: o buffer de 30 minutos tem cerca de 1.800 linhas (seção 3.3.3), muito menos que 1 GB. |

**Recomendação:** **mini módulo de 3,3 V (M1)** com o **cartão WD Purple 32 GB (S2)**. O módulo é o mais simples para o ESP32. O cartão foi feito para gravação contínua, que é o que o nó faz o dia inteiro, e 32 GB atende à RNF19 com folga sem exigir reformatação. Para o protótipo de bancada, o **SanDisk Ultra 32 GB (S1)** é suficiente e mais barato. O OpenLog (M3) foi descartado porque não permite reler o buffer.

---

## 7. Resumo das recomendações

<div align="center">
<sup>Quadro 7 - Resumo das recomendações por categoria</sup>
</div>

| Categoria | Recomendação | Preço | Muda o firmware? | Muda o circuito? |
|---|---|---:|---|---|
| Água | YF-S201 no protótipo; hidrômetro pré-equipado com emissor de pulsos na implantação | R$ 29,90 (protótipo) | Não (contagem de pulsos igual) | Na implantação, o emissor dispensa o divisor resistivo |
| Energia | PZEM-004T V4.0 com TC | R$ 103,04 | Sim: leitura por UART com a biblioteca `PZEM004Tv30` | Sai SCT-013, ZMPT101B, malha de 1,65 V e capacitor C1; entra 1 módulo na UART2 |
| Controlador | ESP32-WROOM-32U DevKitC V4 + antena externa | R$ 71,02 | Não | Não (mesma pinagem) |
| Display | OLED 0,96" I²C | R$ 27,94 | Sim: troca da biblioteca de display | Sai o conversor de nível lógico LS1 |
| Armazenamento | Mini módulo microSD 3,3 V + WD Purple 32 GB | R$ 6,44 + R$ 143,31 | Não | Módulo alimentado em 3,3 V |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

&ensp;Todas as recomendações respeitam a RNF21, porque nenhum sinal acima de 3,6 V chega ao ESP32, e a RNF24, porque o PZEM-004T tira a energia da própria rede elétrica no lado AC e o OLED consome menos que a luz de fundo do LCD. Os valores do Quadro 7 serão levados ao BOM da seção 3.1.7 no card #46 (T10).

> **Segurança elétrica:** os medidores PZEM (E2 e E3) ligam direto na rede de 127/220 V. A instalação nos quadros dos prédios deve seguir a NBR 5410 e ser feita por eletricista habilitado.

---

## 8. Uso de IA

&ensp;Uma ferramenta de IA foi usada para consultar as páginas dos fornecedores, organizar os preços e redigir o rascunho dos quadros a partir dos componentes do protótipo. Os preços, os links e as especificações foram conferidos nas páginas dos produtos em 05/11/2026, e o conteúdo foi revisado antes da entrega.
