# Levantamento de Materiais, Vida Útil e Descarte dos Componentes (Sprint 4 — Art. 15)

**Projeto:** Plataforma IoT para Gestão de Facilities (JLL x Inteli — Grupo 05)  
**Base:** Tabela 1.1 (Seção 1.1) e Seções 3 e 6 do [`TemplateManual.md`](../TemplateManual.md); lista de materiais (Quadro 3), Quadros 18, 26 e 39 da [`documentacao.md`](../documentacao.md); firmware do protótipo físico em [`src/firmware/teste_agua_lcd_rgb/teste_agua_lcd_rgb.ino`](../../src/firmware/teste_agua_lcd_rgb/teste_agua_lcd_rgb.ino); *datasheets* e normas listados nas Referências  
**Uso:** base da tabela consolidada da Seção 6 do Manual

---

## 1. Objetivo e escopo

&ensp;Este levantamento registra, para cada componente do protótipo físico da Sprint 4, **de que materiais ele é feito**, **quais substâncias exigem atenção no descarte**, **por quanto tempo se espera que ele funcione** (vida útil, com a fonte da estimativa) e **como descartá-lo**, conforme a Política Nacional de Resíduos Sólidos (PNRS)<sup>[1](#ref-l1)</sup> e o Decreto nº 10.240/2020, que regulamenta a logística reversa de eletroeletrônicos<sup>[2](#ref-l2)</sup>.

&ensp;O escopo é a Tabela 1.1 do Manual, atualizada na Sprint 4 com o sensor de temperatura (módulo GY-BME/BMP280) e o sensor de vibração (HW-072). As 23 linhas de componentes físicos da tabela correspondem aos itens 1 a 23 deste levantamento, na mesma ordem. Foram incluídos também três grupos que aparecem nas Seções 1 a 3 do Manual, mas não têm linha própria na Tabela 1.1: a antena externa (item 24), citada na linha do ESP32 e no Quadro 3 da documentação como ANT1; o cabo de força do módulo de tensão (item 25), citado na Figura 1.1 e nas Seções 2.1, 3.3.2 e 3.4; e os materiais de instalação (item 26), listados na Seção 3.1. São, portanto, 26 componentes físicos analisados. As linhas de software e serviços da Tabela 1.1 não geram resíduo físico, ficam fora do levantamento e não entram nessa conta (Seção 6).

---

## 2. Critérios

- **Vida útil** é o momento em que o item deve ser substituído e descartado. Para cada item, o Quadro 2 traz a estimativa e o **sinal de fim de vida**, isto é, o que o técnico consegue observar para decidir a troca.
- **Condição de uso considerada:** operação contínua (24 h por dia, 8.760 h por ano), com o nó dentro de uma caixa plástica em casa de máquinas, a uma temperatura de referência de 35 °C. Essa temperatura é uma hipótese do grupo, dentro da faixa exigida na Tabela 3.1 do Manual.
- **Base da estimativa:** segue os três níveis da coluna "Base" do Quadro 18 da documentação (Seção 3.3.3.9), com nomes abreviados. **Datasheet** é o valor publicado pelo fabricante do componente ou de um componente de referência equivalente. **Cálculo** é uma conta feita a partir de um valor de *datasheet* e de uma condição de uso do projeto. **Estimativa** é usada quando o fabricante não publica vida útil: o valor vem do modo de desgaste do item e deve ser confirmado com o uso.
- **Limites das estimativas:** vários módulos do protótipo são genéricos, sem fabricante identificado. Nesses casos, o valor é o de um componente equivalente, e a peça instalada pode durar menos. Nenhum valor foi confirmado em ensaio de durabilidade pelo grupo. Para validar uma estimativa, é preciso identificar o fabricante e o modelo da peça, registrar a temperatura e as horas (ou ciclos) de uso reais e acompanhar várias unidades até o fim de vida. Até lá, a troca deve ser decidida pelo sinal de fim de vida do Quadro 2, e não pela data estimada.
- **Nível de atenção no descarte:**
  - **Alto:** contém substâncias tóxicas ou de risco ambiental imediato, como chumbo de solda, retardantes de chama bromados, metais dos LEDs, cristal líquido ou capacitores que guardam carga.
  - **Médio:** oferece risco quando manuseado da forma errada, como dados no cartão, PVC queimado, eletrólito que vaza ou cacos.
  - **Baixo:** plástico, metal ou papel sem substância perigosa relevante.
- **Precaução com o chumbo:** a diretiva europeia RoHS limita o chumbo a 0,1 % da massa dos materiais homogêneos de um eletroeletrônico<sup>[3](#ref-l3)</sup>. Os módulos genéricos do protótipo (sensores, LCD, conversor e módulo MicroSD) não trazem declaração de conformidade com a RoHS, por isso são tratados como se contivessem solda com chumbo.

---

## 3. Materiais utilizados e substâncias de atenção

<div align="center">
<sup>Quadro 1 — Composição de materiais e substâncias de atenção por componente</sup>
</div>

| Item | Componente (Tabela 1.1) | Qtd. | Materiais utilizados | Substâncias de atenção | Atenção |
| :---: | :--- | :---: | :--- | :--- | :---: |
| 1 | ESP32-WROOM-32U DevKitC V4 | 1 | Placa de circuito impresso de fibra de vidro e resina epóxi (FR-4) com trilhas de cobre; módulo com chip de silício, memória *flash* e blindagem metálica; regulador de tensão, conversor USB-serial e capacitores cerâmicos; conector micro-USB e barras de pinos de liga de cobre estanhada em base plástica; soldas de estanho. | Possível chumbo nas soldas; retardantes de chama bromados no laminado FR-4<sup>[4](#ref-l4)</sup>; metais preciosos recuperáveis (ouro, prata e cobre). Guarda na memória *flash* as credenciais do Wi-Fi e do broker. | Alto |
| 2 | Protoboard de 830 pontos | 1 | Corpo de plástico ABS; molas de contato de bronze fosforoso niqueladas<sup>[5](#ref-l5)</sup>; fita adesiva dupla face no fundo. | Nenhuma substância tóxica relevante; os contatos metálicos impedem a reciclagem como plástico comum. | Baixo |
| 3 | Sensor de temperatura BMP280 (módulo GY-BME/BMP280) | 1 | Placa FR-4 com trilhas de cobre; sensor de silício em encapsulamento metálico com furo de ventilação<sup>[6](#ref-l6)</sup>; resistores e capacitores de montagem em superfície; barra de pinos; soldas. | Possível chumbo nas soldas; retardantes de chama bromados no laminado. | Alto |
| 4 | Sensor de vibração HW-072 | 1 | Placa FR-4; chave de vibração de mola com carcaça de ABS, pino-guia de latão dourado, mola de fio de cobre fosforoso, vedação de resina epóxi e tubo termorretrátil de PET<sup>[7](#ref-l7)</sup>; comparador LM393; potenciômetro; LEDs e resistores de montagem em superfície; barra de pinos; soldas. | Possível chumbo nas soldas da placa; metais dos LEDs<sup>[8](#ref-l8)</sup>; retardantes de chama bromados. | Alto |
| 5 | Sensor de fluxo YF-S201 | 1 | Corpo e tampa de poliamida (*nylon*), rotor de POM, eixo de aço inox 304, parafusos zincados e fio de PVC<sup>[9](#ref-l9)</sup>; ímã no rotor e sensor de efeito Hall em pequena placa eletrônica; anel de vedação de borracha. | Placa eletrônica do sensor Hall; PVC do fio, que libera gases tóxicos se queimado; água e sedimentos retidos no corpo. | Médio |
| 6 | Transformador de corrente SCT-013-030 | 1 | Carcaça plástica antichama (UL94-V0), núcleo de ferrite bipartido, bobina de fio de cobre esmaltado, resistor de carga interno, cabo com isolamento plástico e plugue P2 metálico<sup>[10](#ref-l10)</sup>. | A ferrite é uma cerâmica frágil que se quebra em cacos cortantes; retardante de chama na carcaça. | Médio |
| 7 | Conector jack P2 fêmea de 3,5 mm | 1 | Corpo plástico e contatos de liga de cobre com acabamento metálico (níquel ou estanho). | Nenhuma substância tóxica relevante. | Baixo |
| 8 | Módulo de tensão AC LM358 / ZMPT101B | 1 | Placa FR-4; transformador de tensão encapsulado (núcleo metálico, bobinas de cobre esmaltado e resina); amplificador LM358; potenciômetro; bornes de parafuso de plástico e metal; soldas. | Possível chumbo nas soldas; retardantes de chama bromados no laminado. | Alto |
| 9 | Display LCD 16×2 com interface I²C | 1 | Duas lâminas de vidro com película condutora de óxido de índio e estanho, cristal líquido entre elas, filmes polarizadores, luz de fundo de LED com guia de luz plástico, moldura metálica, placa com o controlador coberto por resina epóxi e módulo I²C (PCF8574) com potenciômetro e barra de pinos; soldas. | Monômeros de cristal líquido, classificados como persistentes e bioacumuláveis<sup>[11](#ref-l11)</sup>; índio; possível chumbo nas soldas; vidro cortante se a tela quebrar. | Alto |
| 10 | Conversor de nível lógico bidirecional de 4 canais | 1 | Placa FR-4 com transistores MOSFET e resistores de montagem em superfície; barras de pinos; soldas. | Possível chumbo nas soldas; retardantes de chama bromados. | Alto |
| 11 | LED RGB difuso de 5 mm, cátodo comum | 1 | Chips semicondutores (um por cor), fios de ligação de ouro, terminais metálicos estanhados e encapsulamento de resina epóxi. | Arsênio, chumbo, cobre, níquel e prata; LEDs vermelhos de baixa intensidade liberaram chumbo acima do limite de resíduo perigoso em ensaio de lixiviação<sup>[8](#ref-l8)</sup>. | Alto |
| 12 | LED vermelho de conectividade, 5 mm | 1 | Mesmos materiais do item 11, com um único chip vermelho. | Mesmas do item 11, com o chumbo dos LEDs vermelhos<sup>[8](#ref-l8)</sup>. | Alto |
| 13 | Botão tátil de 6×6 mm | 1 | Base plástica, cúpula de contato metálica e terminais de metal estanhado. | Nenhuma substância tóxica relevante. | Baixo |
| 14 | Resistores de 10 kΩ, 1/4 W | 6 | Corpo cerâmico com filme de carbono, capas e terminais metálicos estanhados e revestimento de tinta com faixas coloridas. | Possível chumbo no estanhado dos terminais; componente pequeno, que se perde com facilidade no lixo comum. | Médio |
| 15 | Resistores de 220 Ω, 1/4 W | 5 | Mesmos materiais do item 14. | Mesmas do item 14. | Médio |
| 16 | Capacitor eletrolítico de 10 µF | 1 | Lata de alumínio com folhas de alumínio e papel embebidos em eletrólito líquido, vedação de borracha, capa plástica termorretrátil e terminais estanhados. | Eletrólito líquido, que pode vazar e irrita a pele e os olhos; não deve ser furado, aquecido ou esmagado. | Médio |
| 17 | Capacitor eletrolítico de 2,2 µF | 1 | Mesmos materiais do item 16. | Mesmas do item 16. | Médio |
| 18 | Jumpers macho-macho, 20 cm | 15 | Fio de cobre, isolamento de PVC e terminais metálicos estanhados ou niquelados. | PVC, que libera gases tóxicos e corrosivos se queimado<sup>[4](#ref-l4)</sup>. | Médio |
| 19 | Jumpers macho-fêmea, 20 cm | 20 | Mesmos materiais do item 18, com capa plástica no terminal fêmea. | Mesmas do item 18. | Médio |
| 20 | Módulo leitor MicroSD SPI | 1 | Placa FR-4, soquete metálico com mola, resistores, barra de pinos e soldas. | Possível chumbo nas soldas; retardantes de chama bromados. | Alto |
| 21 | Cartão microSDHC de 32 GB | 1 | Chips de memória *flash* e controlador de silício encapsulados em resina plástica, com contatos dourados. | Histórico de medições do edifício gravado em CSV, com risco de acesso indevido aos dados do cliente. | Médio |
| 22 | Fonte de alimentação 5 V / 2 A, micro-USB | 1 | Carcaça plástica; placa FR-4 com transformador de ferrite e cobre, capacitores eletrolíticos, semicondutores e fusível; cabo de cobre com isolamento de PVC; pinos do plugue de latão. | O capacitor do lado da rede elétrica pode guardar carga perigosa mesmo com a fonte desligada; possível chumbo nas soldas; retardantes de chama; PVC. | Alto |
| 23 | Cabo USB com conector micro-USB, 2 m | 1 | Condutores de cobre, isolamento e capa plástica (PVC ou similar) e plugues com carcaça metálica, contatos dourados e capa plástica. | PVC, que libera gases tóxicos e corrosivos se queimado<sup>[4](#ref-l4)</sup>. | Médio |
| 24 | Antena externa de 2,4 GHz, 3 dBi (ANT1) | 1 | Elemento irradiante metálico, cobertura plástica, cabo coaxial fino (cobre, dielétrico plástico, malha e capa) e conector U.FL de latão dourado. | Nenhuma substância tóxica relevante. | Baixo |
| 25 | Cabo de força do módulo de tensão | 1 | Condutores de cobre, isolamento e capa de PVC e plugue plástico com pinos de latão. | PVC, que libera gases tóxicos e corrosivos se queimado<sup>[4](#ref-l4)</sup>. | Médio |
| 26 | Materiais de instalação e embalagens | — | Caixa plástica com tampa, abraçadeiras de *nylon*, fita dupla face, parafusos de aço e buchas plásticas, fita veda-rosca de PTFE, adaptadores de rosca de 1/2" (PVC ou latão), etiquetas e embalagens dos componentes (papel, papelão e plástico). | Nenhuma substância tóxica relevante. | Baixo |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base na Tabela 1.1 do Manual, no Quadro 3 da documentação e nas referências indicadas.</sup>
</div>

---

## 4. Vida útil estimada e sinal de fim de vida

<div align="center">
<sup>Quadro 2 — Vida útil estimada, base da estimativa e sinal de fim de vida</sup>
</div>

| Item | Componente | Vida útil estimada | Base | Fonte | Quando descartar (sinal de fim de vida) |
| :---: | :--- | :--- | :---: | :---: | :--- |
| 1 | ESP32-WROOM-32U DevKitC V4 | Não tem peça de desgaste além do conector micro-USB, especificado para no mínimo 10.000 conexões; opera de −40 °C a 85 °C. Acompanha a vida do nó. A Espressif garante a fabricação do ESP32 até janeiro de 2031, o que facilita a reposição. | Datasheet e estimativa | [12](#ref-l12), [13](#ref-l13), [14](#ref-l14) | Não liga ou não aceita gravação; não conecta ao Wi-Fi mesmo com sinal bom (Seção 1.2.3 do Manual); reinicia sozinho; aquece de forma anormal; conector micro-USB frouxo. |
| 2 | Protoboard de 830 pontos | Contatos especificados para 50.000 inserções na protoboard de referência BB830; a genérica pode durar menos. Uso restrito ao protótipo: na implantação, a protoboard dá lugar a uma placa de circuito impresso (Seção 3.3.6 da documentação). | Datasheet | [5](#ref-l5) | Componentes ou jumpers frouxos; mau contato que some ao pressionar o fio; plástico trincado ou derretido. |
| 3 | Módulo GY-BME/BMP280 | Sem vida em horas declarada. A umidade deriva até 0,5 %UR por ano (BME280) e a pressão, que o projeto não usa, até ±1,0 hPa por ano; faixa de −40 °C a 85 °C. Conferir uma vez por ano. | Datasheet | [6](#ref-l6) | Diferença maior que ±1 °C (ou ±3 %UR com o BME280) em relação a um termo-higrômetro de referência, repetida em nova conferência; sensor não encontrado no I²C; sinais de corrosão. |
| 4 | Sensor de vibração HW-072 | A chave de mola é especificada para 200.000 disparos ou mais de 50.000 h de operação (cerca de 5,7 anos), o que ocorrer primeiro. Em vibração contínua, o limite de disparos chega antes (ver Seção 4.1). **É o componente de menor vida útil do nó.** | Datasheet e cálculo | [7](#ref-l7) | A contagem de vibração fica zerada com o motor ligado, ou passa a contar com o motor parado; o LED do módulo não acende ao tocar o sensor; o ajuste de sensibilidade deixa de responder. |
| 5 | Sensor de fluxo YF-S201 | No mínimo 300.000 ciclos de fluxo, ou seja, aberturas e fechamentos da água. A 100 ciclos por dia, são cerca de 8 anos; a 300 por dia, cerca de 2,7 anos. Sedimentos na água desgastam o rotor mais cedo. | Datasheet e cálculo | [15](#ref-l15) | Vazamento pelo corpo ou pelas roscas; rotor travado ou ruidoso; divergência persistente maior que a precisão do sensor (±10 %) em relação ao hidrômetro do prédio, mesmo após limpeza. |
| 6 | Transformador de corrente SCT-013-030 | Sem vida em horas declarada; a garra suporta no mínimo 1.000 aberturas e fechamentos; faixa de −25 °C a 70 °C. Como a garra só é aberta na instalação e na manutenção, acompanha a vida do nó. | Datasheet | [10](#ref-l10) | A trava não fecha ou o núcleo de ferrite está trincado; cabo ou plugue P2 danificado; divergência em relação a um alicate amperímetro. |
| 7 | Conector jack P2 fêmea | Sem dado do fabricante. Fica fixo na protoboard e só é desconectado na manutenção; acompanha a vida do nó. | Estimativa | — | Plugue frouxo; leitura de corrente que oscila ao mexer no cabo; contatos oxidados. |
| 8 | Módulo de tensão LM358 / ZMPT101B | Sem dado do fabricante. Não tem partes móveis; o desgaste vem do calor e de surtos da rede. Acompanha a vida do nó. | Estimativa | — | Tensão diferente da medida pelo multímetro na mesma tomada, mesmo após recalibração; placa escurecida ou com cheiro de queimado; bornes frouxos ou quebrados. |
| 9 | Display LCD 16×2 I²C | Sem dado do fabricante do módulo genérico. O primeiro desgaste é a perda de brilho da luz de fundo de LED. Acompanha a vida do nó. | Estimativa | — | Luz de fundo apagada ou fraca; caracteres faltando; manchas escuras, que indicam vazamento do cristal líquido; vidro trincado. |
| 10 | Conversor de nível lógico | Sem dado do fabricante e sem partes móveis. Acompanha a vida do nó. | Estimativa | — | LCD em branco ou com caracteres aleatórios mesmo depois de trocado por outro LCD que funciona. |
| 11 | LED RGB | Sem dado do fabricante. Cada cor opera com cerca de 6 mA ou menos (resistor de 220 Ω em 3,3 V), bem abaixo do limite usual de 20 mA dos LEDs de 5 mm, o que reduz o desgaste. Dura mais que o nó. | Cálculo e estimativa | — | Uma das cores não acende, está fraca ou trocada; terminal quebrado. |
| 12 | LED vermelho de conectividade | Igual ao item 11, com cerca de 6 mA. | Cálculo e estimativa | — | Não acende ou está fraco; terminal quebrado. |
| 13 | Botão tátil de 6×6 mm | Chaves táteis de 6×6 mm de referência (Omron B3F) suportam de 100 mil a 1 milhão de acionamentos, conforme a força de acionamento. A 20 toques por dia, 100 mil acionamentos correspondem a mais de 13 anos. | Datasheet e cálculo | [16](#ref-l16) | A troca de telas falha ou pula telas mesmo com o filtro RC; botão afundado ou sem o clique. |
| 14 | Resistores de 10 kΩ | Dissipam menos de 2 mW, menos de 1 % do limite de 250 mW (1/4 W), portanto sem estresse térmico. Duram mais que o nó. | Cálculo | — | Corpo escurecido ou trincado; valor fora da tolerância no multímetro; terminal quebrado. |
| 15 | Resistores de 220 Ω | Dissipam no máximo cerca de 8 mW (6 mA nos LEDs), cerca de 3 % do limite de 250 mW. Duram mais que o nó. | Cálculo | — | Os mesmos do item 14. |
| 16 | Capacitor eletrolítico de 10 µF | Pela regra dos 10 °C, a vida dobra a cada 10 °C abaixo da temperatura máxima do capacitor. Um modelo de 85 °C / 2.000 h a 35 °C dura cerca de 64.000 h (≈ 7 anos); um de 105 °C / 2.000 h chega ao teto prático de 13 a 15 anos. A tensão de trabalho (até 3,3 V) fica muito abaixo da nominal (25 V), o que também favorece a vida. | Cálculo | [17](#ref-l17) | Topo estufado; corpo inchado; vazamento de eletrólito (resíduo marrom); erro de polarização do SCT-013 na inicialização (`3.ERRO ENERGIA!`). |
| 17 | Capacitor eletrolítico de 2,2 µF | Mesmo cálculo do item 16 (≈ 7 anos com modelo de 85 °C; 13 a 15 anos com modelo de 105 °C). | Cálculo | [17](#ref-l17) | Topo estufado; vazamento; o botão volta a contar um aperto mais de uma vez. |
| 18 | Jumpers macho-macho | Sem dado do fabricante. O desgaste é mecânico: os terminais afrouxam após muitas reconexões e os fios se partem perto do terminal. Podem ser reaproveitados enquanto passarem na inspeção. | Estimativa | — | Terminal frouxo; fio partido; isolamento rachado; leitura que oscila ao mexer no fio. |
| 19 | Jumpers macho-fêmea | Igual ao item 18. | Estimativa | — | Os mesmos do item 18. |
| 20 | Módulo leitor MicroSD | Sem dado do fabricante e sem partes móveis além da mola do soquete. Acompanha a vida do nó. | Estimativa | — | Um cartão que funciona em outro leitor não é reconhecido; mola do soquete solta. |
| 21 | Cartão microSDHC de 32 GB | O nó grava de 4 a 5,5 GB por ano (ver Seção 4.3), volume pequeno diante da resistência dos cartões de 32 GB: o WD Purple de mesma capacidade, indicado para a implantação, suporta 16 TB gravados (Seção 3.3.6 da documentação). O risco maior é a corrupção do arquivo por queda de energia durante a gravação. Acompanha a vida do nó. | Cálculo e estimativa | Quadros 26 e 39 da documentação | Erro de gravação na tela de diagnóstico; arquivo CSV corrompido ou ilegível no computador; cartão que não aceita formatação. |
| 22 | Fonte 5 V / 2 A | A vida é limitada pelos capacitores eletrolíticos internos, que trabalham mais quentes que o ambiente. Com capacitores de 105 °C / 2.000 h a 65 °C (hipótese para o interior da fonte), são cerca de 32.000 h, ou 3,7 anos de uso contínuo. | Cálculo | [17](#ref-l17) | Tensão de saída fora de 4,75 V a 5,25 V no multímetro; o ESP32 reinicia durante a transmissão Wi-Fi; carcaça deformada, muito quente, com zumbido ou cheiro de queimado. |
| 23 | Cabo USB micro-USB | O conector micro-USB é especificado para no mínimo 10.000 conexões. Na operação, fica conectado de forma permanente; acompanha a vida do nó. | Datasheet | [14](#ref-l14) | Mau contato ao mexer no cabo; falha na gravação do firmware; isolamento rompido. |
| 24 | Antena externa de 3 dBi | Antena passiva, sem desgaste elétrico. O conector U.FL suporta cerca de 30 conexões, por isso a antena não deve ser desconectada sem necessidade. Acompanha a vida do nó. | Datasheet | [18](#ref-l18) | Sinal (RSSI) muito pior que o registrado na instalação, no mesmo ponto (Seção 1.2.3 do Manual); conector U.FL solto; cabo coaxial dobrado ou rompido. |
| 25 | Cabo de força | Sem dado do fabricante; a condição do cabo é conferida em cada manutenção. | Estimativa | — | Isolamento rachado; cobre aparente; plugue quebrado ou aquecido; fios frouxos nos bornes (Seção 3.4 do Manual). |
| 26 | Materiais de instalação | Sem dado do fabricante. As abraçadeiras de *nylon* ressecam com calor e luz solar; as fitas adesivas perdem aderência; a fita veda-rosca é trocada sempre que a conexão hidráulica é desfeita. Conferir uma vez por ano. | Estimativa | — | Caixa trincada ou tampa que não fecha; abraçadeira quebradiça; fita descolando; vazamento na rosca. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base nas referências indicadas na coluna Fonte.</sup>
</div>

### 4.1. Vida útil do sensor de vibração HW-072

&ensp;O *datasheet* da chave de mola da família SW-18015P (equivalente indicada no Quadro 3 da documentação) informa dois limites: **200.000 disparos** e **mais de 50.000 h de operação**<sup>[7](#ref-l7)</sup>. Cada disparo da chave gera um pulso que o firmware conta no GPIO 27. Por isso, em um motor que vibra de forma contínua, o limite de disparos é atingido muito antes das 50.000 h:

$$\text{vida (h)} = \frac{200.000\ \text{disparos}}{\text{taxa (pulsos/s)} \times 3.600\ \text{s/h}}$$

&ensp;A 1 pulso por segundo, por exemplo, os 200.000 disparos equivalem a cerca de 56 h de vibração. Em um motor que fica ligado 8 h por dia, isso daria cerca de uma semana. O valor real depende da taxa medida pelo próprio nó (em pulsos/s) e do tempo em que o equipamento fica ligado. Além disso, o número de disparos do fabricante vem de um ensaio padronizado, e a chave pode durar mais que isso, mas o *datasheet* não dá base para contar com essa folga. Por isso, o HW-072 é tratado como o item de menor vida útil do nó e deve ser conferido toda semana. Para a implantação, o GY-521 (MPU-6050), listado como alternativa para a vibração no Quadro 26 da documentação (Seção 3.3.6), mede vibração sem partes móveis e não tem esse desgaste.

### 4.2. Vida útil dos capacitores eletrolíticos

&ensp;O eletrólito líquido seca com o tempo, e a velocidade desse processo depende da temperatura. Por isso, a regra usada pelos fabricantes é a de que a vida útil dobra a cada 10 °C abaixo da temperatura máxima do capacitor<sup>[17](#ref-l17)</sup>:

$$L_x = L_{\text{nom}} \times 2^{\frac{T_0 - T_a}{10}}$$

&ensp;Nessa fórmula, $L_{\text{nom}}$ é a vida nominal impressa no capacitor, $T_0$ é a temperatura máxima e $T_a$, a temperatura de trabalho. Para um capacitor de 85 °C / 2.000 h a 35 °C: $2.000 \times 2^{5} = 64.000$ h, cerca de 7,3 anos. Para um de 105 °C / 2.000 h, a conta dá mais de 29 anos, mas o mesmo documento indica que os fabricantes limitam a vida esperada a 13 a 15 anos. A classe de temperatura vem impressa no corpo do capacitor e deve ser conferida antes de estimar a troca.

### 4.3. Volume gravado no cartão microSD

&ensp;O firmware do protótipo físico (`teste_agua_lcd_rgb.ino`) grava 1 linha por segundo no arquivo `/dados_sensores.csv` (Quadro 39 da documentação). O cabeçalho tem 19 colunas, que incluem as de temperatura, umidade e vibração da Sprint 4. Uma linha típica, como `86400,ESP32-T26-G05,bancada_fisica,86400,6.40,1234.567,NORMAL,1.648,1.450,220.0,319.0,12345.6789,NORMAL,Estavel,-55,24.5,,1.25,NORMAL`, tem cerca de 135 caracteres. Com contadores maiores e estados de alerta mais longos, chega a cerca de 175. Isso dá de 11 a 15 MB por dia, ou **de 4 a 5,5 GB por ano**. Esse volume é uma pequena fração dos 16 TB de gravação suportados por um cartão de 32 GB feito para gravação contínua, como o WD Purple do Quadro 26 da documentação. Por isso, a vida do cartão é limitada mais pela corrupção de dados em quedas de energia do que pelo desgaste da memória.

---

## 5. Método de descarte

&ensp;Os destinos do Quadro 3 seguem a ordem de prioridade da PNRS: primeiro reaproveitar, depois reciclar e, por último, descartar<sup>[1](#ref-l1)</sup>. Eles são identificados por códigos:

- **D1 — Ponto de entrega de eletroeletrônicos:** ponto de recebimento do sistema de logística reversa do Decreto nº 10.240/2020<sup>[2](#ref-l2)</sup> ou ecoponto municipal. Nos edifícios administrados pela JLL, a entrega deve ser feita a empresa licenciada, com Manifesto de Transporte de Resíduos (MTR) e Certificado de Destinação Final (CDF) emitidos no sistema MTR do SINIR<sup>[19](#ref-l19)</sup>. As empresas que desmontam eletroeletrônicos para reciclagem seguem a ABNT NBR 16156<sup>[20](#ref-l20)</sup>.
- **D2 — Coleta seletiva:** separar os materiais em plástico, metal e papel.
- **D3 — Rejeito (lixo comum):** somente para o que não é reciclável nem perigoso.

<div align="center">
<sup>Quadro 3 — Método de descarte por componente</sup>
</div>

| Item | Componente | Destino | Preparação antes da entrega | Nunca fazer |
| :---: | :--- | :---: | :--- | :--- |
| 1 | ESP32-WROOM-32U DevKitC V4 | Reaproveitar ou D1 | Apagar a memória *flash* (`esptool erase_flash`) e revogar as credenciais do Wi-Fi e do broker (Seção 6.1 do Manual); retirar a antena (item 24) e guardá-la; embalar em saco antiestático ou caixa. | Repassar ou descartar com as credenciais ainda válidas; jogar no lixo comum; queimar; quebrar a placa para retirar metais. |
| 2 | Protoboard | Reaproveitar ou D1 | Retirar todos os componentes e jumpers. | Colocar na coleta de plástico comum, porque os contatos são metálicos. |
| 3 | Módulo GY-BME/BMP280 | Reaproveitar ou D1 | Embalar junto com as demais placas. | Lixo comum; remover componentes soldados. |
| 4 | Sensor de vibração HW-072 | D1 | Embalar junto com as demais placas. | Lixo comum; remover componentes soldados. |
| 5 | Sensor de fluxo YF-S201 | Reaproveitar ou D1 | Drenar e secar; retirar os adaptadores de rosca e a fita veda-rosca (item 26). | Colocar na coleta de plástico, porque ele tem sensor eletrônico e ímã. |
| 6 | SCT-013-030 | Reaproveitar ou D1 | Retirar do condutor com o circuito desligado (Seção 6.1 do Manual) e entregar inteiro. | Abrir a carcaça; forçar a garra ou quebrar o núcleo de ferrite. |
| 7 | Conector P2 | D1 | Juntar aos componentes discretos em saco fechado. | Lixo comum. |
| 8 | Módulo ZMPT101B | Reaproveitar ou D1 | Desligar da tomada e soltar o cabo de força dos bornes. | Desmontar o transformador. |
| 9 | Display LCD 16×2 | Reaproveitar ou D1 | Entregar inteiro. Se o vidro estiver quebrado, recolher os cacos com luvas e embalar tudo em papelão identificado. | Quebrar ou triturar a tela; jogar no lixo comum, porque o cristal líquido é persistente no ambiente<sup>[11](#ref-l11)</sup>. |
| 10 | Conversor de nível lógico | Reaproveitar ou D1 | Embalar junto com as demais placas. | Lixo comum. |
| 11 | LED RGB | D1 | Juntar aos componentes discretos em saco fechado. | Lixo comum, porque contém chumbo e arsênio<sup>[8](#ref-l8)</sup>. |
| 12 | LED vermelho | D1 | Juntar aos componentes discretos em saco fechado. | Lixo comum, porque contém chumbo e arsênio<sup>[8](#ref-l8)</sup>. |
| 13 | Botão tátil | Reaproveitar ou D1 | Juntar aos componentes discretos em saco fechado. | Lixo comum. |
| 14 | Resistores de 10 kΩ | Reaproveitar ou D1 | Juntar aos componentes discretos em saco fechado. | Lixo comum. |
| 15 | Resistores de 220 Ω | Reaproveitar ou D1 | Juntar aos componentes discretos em saco fechado. | Lixo comum. |
| 16 | Capacitor de 10 µF | D1 | Aguardar cerca de 1 min após desligar (Seção 6.1 do Manual). Se houver vazamento, manusear com luvas e embalar separado. | Furar, aquecer ou esmagar. |
| 17 | Capacitor de 2,2 µF | D1 | Igual ao item 16. | Furar, aquecer ou esmagar. |
| 18 | Jumpers macho-macho | Reaproveitar ou D1 | Separar os que estão em bom estado. | Queimar para retirar o isolamento. |
| 19 | Jumpers macho-fêmea | Reaproveitar ou D1 | Separar os que estão em bom estado. | Queimar para retirar o isolamento. |
| 20 | Módulo leitor MicroSD | Reaproveitar ou D1 | Embalar junto com as demais placas. | Lixo comum. |
| 21 | Cartão microSDHC | Reaproveitar ou D1 | Copiar os dados necessários e formatar; se não for reaproveitado, cortar ao meio (Seção 6.1 do Manual). | Descartar ou repassar sem apagar os dados. |
| 22 | Fonte 5 V / 2 A | Reaproveitar ou D1 | Entregar inteira, com o cabo. | Abrir a carcaça, porque o capacitor do lado da rede pode guardar carga perigosa. |
| 23 | Cabo USB | Reaproveitar ou D1 | Enrolar sem dobrar o conector. | Queimar para retirar o cobre. |
| 24 | Antena externa | Reaproveitar ou D1 | Proteger o conector U.FL. | Lixo comum. |
| 25 | Cabo de força | D1 | Inutilizar o cabo se o isolamento estiver danificado (cortar o plugue). | Reaproveitar com isolamento danificado; queimar para retirar o cobre. |
| 26 | Materiais de instalação e embalagens | D2 e D3 | Caixa, abraçadeiras e adaptadores de PVC: D2 (plástico). Parafusos e adaptadores de latão: D2 (metal). Embalagens: D2 (papel e plástico). Fitas adesivas, fita veda-rosca e etiquetas: D3. Antes da entrega, confirmar com o recebedor se ele aceita as abraçadeiras, os adaptadores de PVC, as fitas e as sobras de material; o que for recusado vai para D3. | Misturar os eletrônicos com estes materiais; entregar sem confirmar a aceitação. |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026), com base na Lei nº 12.305/2010, no Decreto nº 10.240/2020, na Portaria MMA nº 280/2020 e na ABNT NBR 16156:2013.</sup>
</div>

&ensp;O protótipo não usa pilhas nem baterias. Se uma versão futura incluir bateria, ela deverá ser retirada do equipamento e entregue em ponto de coleta de pilhas e baterias, conforme a Resolução CONAMA nº 401/2008<sup>[21](#ref-l21)</sup>.

---

## 6. Conferência de cobertura

<div align="center">
<sup>Quadro 4 — Componentes físicos analisados e itens de software excluídos</sup>
</div>

| Grupo | Origem | Componentes físicos | Situação neste levantamento |
| :--- | :--- | :---: | :--- |
| Físicos com linha na Tabela 1.1 | Do ESP32-WROOM-32U ao cabo USB | 23 | Analisados: itens 1 a 23, na mesma ordem da tabela |
| Físicos sem linha na Tabela 1.1 | Citados nas Seções 1 a 3 do Manual | 3 | Analisados: itens 24 (antena), 25 (cabo de força) e 26 (materiais de instalação) |
| **Total de componentes físicos** | | **26** | **Todos com materiais, vida útil e descarte (Quadros 1 a 3)** |
| Software e serviços | Demais linhas da Tabela 1.1: Arduino IDE e bibliotecas, Wokwi, broker EMQX Cloud, *backend* e painel web | — | Excluídos do escopo: não geram resíduo físico e não entram no total |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

---

## 7. Pontos de atenção para a Seção 6 e para a equipe

1. **O HW-072 é o item de menor vida útil** (Seção 4.1). A Seção 6 do Manual orienta uma conferência semanal do sensor, e a equipe pode avaliar o GY-521 para a implantação.
2. **A fonte de 5 V não deve ser aberta**, porque o capacitor do lado da rede elétrica pode guardar carga perigosa mesmo com ela desligada.
3. **Os módulos genéricos não declaram conformidade com a RoHS.** Por precaução, são tratados como se contivessem chumbo. Na compra para a implantação, vale exigir essa declaração do fornecedor.
4. **Divergências encontradas na documentação, que não foram corrigidas neste levantamento:** a antena externa e o cabo de força não têm linha própria na Tabela 1.1. Além disso, o Quadro 3 da documentação registra 13 jumpers macho-fêmea, enquanto a Tabela 1.1 registra 20, porque inclui os 7 dos sensores da Sprint 4.

---

## Referências

<a id="ref-l1"></a>[1] BRASIL. Lei nº 12.305, de 2 de agosto de 2010. Institui a Política Nacional de Resíduos Sólidos; altera a Lei nº 9.605, de 12 de fevereiro de 1998; e dá outras providências. **Diário Oficial da União**: seção 1, Brasília, DF, 3 ago. 2010. Disponível em: https://www.planalto.gov.br/ccivil_03/_ato2007-2010/2010/lei/l12305.htm. Acesso em: 2 dez. 2026.<br>
<a id="ref-l2"></a>[2] BRASIL. Decreto nº 10.240, de 12 de fevereiro de 2020. Regulamenta o inciso VI do caput do art. 33 e o art. 56 da Lei nº 12.305, de 2 de agosto de 2010, e complementa o Decreto nº 9.177, de 23 de outubro de 2017, quanto à implementação de sistema de logística reversa de produtos eletroeletrônicos e seus componentes de uso doméstico. **Diário Oficial da União**: seção 1, Brasília, DF, 13 fev. 2020. Disponível em: https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2020/decreto/d10240.htm. Acesso em: 2 dez. 2026.<br>
<a id="ref-l3"></a>[3] UNIÃO EUROPEIA. Diretiva 2011/65/UE do Parlamento Europeu e do Conselho, de 8 de junho de 2011, relativa à restrição do uso de determinadas substâncias perigosas em equipamentos elétricos e eletrónicos. **Jornal Oficial da União Europeia**, Luxemburgo, L 174, p. 88-110, 1 jul. 2011. Disponível em: https://eur-lex.europa.eu/eli/dir/2011/65/oj. Acesso em: 2 dez. 2026.<br>
<a id="ref-l4"></a>[4] FORTI, Vanessa *et al*. **The Global E-waste Monitor 2020**: quantities, flows and the circular economy potential. Bonn: United Nations University; Genebra: International Telecommunication Union; Roterdã: International Solid Waste Association, 2020.<br>
<a id="ref-l5"></a>[5] BUSBOARD PROTOTYPE SYSTEMS. **BB830**: solderless plug-in breadboard: datasheet. [*S. l.*]: BusBoard Prototype Systems, [20--]. Disponível em: https://www.mouser.com/datasheet/2/58/BPS_DAT__BB830_KIT__Datasheet-1282386.pdf. Acesso em: 2 dez. 2026.<br>
<a id="ref-l6"></a>[6] BOSCH SENSORTEC. **BME280**: combined humidity and pressure sensor: data sheet. Documento BST-BME280-DS001-24, revisão 1.24. Reutlingen: Bosch Sensortec, fev. 2024. Disponível em: https://www.bosch-sensortec.com/media/boschsensortec/downloads/datasheets/bst-bme280-ds002.pdf. Acesso em: 2 dez. 2026. Nota: o arquivo publicado pela Bosch nesse endereço se chama `bst-bme280-ds002.pdf`, mas o documento que ele contém é o BST-BME280-DS001-24, revisão 1.24.<br>
<a id="ref-l7"></a>[7] BAI LING ELECTRONICS. **Vibration sensor switch SW-18015P/20P**: product details specification. Dongguan: Bai Ling Electronics, 2011. Disponível em: https://cdn.shopify.com/s/files/1/0672/9409/files/vibratio-sensor-datasheet.pdf. Acesso em: 2 dez. 2026.<br>
<a id="ref-l8"></a>[8] LIM, Seong-Rin *et al*. Potential environmental impacts of light-emitting diodes (LEDs): metallic resources, toxicity, and hazardous waste classification. **Environmental Science & Technology**, Washington, DC, v. 45, n. 1, p. 320-327, 2011. Disponível em: https://pubmed.ncbi.nlm.nih.gov/21138290/. Acesso em: 2 dez. 2026.<br>
<a id="ref-l9"></a>[9] COMPONENTS101. **YF-S201 water flow measurement sensor**: pinout, features, application, working, datasheet. [*S. l.*]: Components101, 2021. Disponível em: https://components101.com/sensors/yf-s201-water-flow-measurement-sensor. Acesso em: 2 dez. 2026.<br>
<a id="ref-l10"></a>[10] YHDC. **SCT013-030**: current transformer: product specification. [*S. l.*]: YHDC, 7 ago. 2015. Disponível em: https://cdn.eicom.ru/media/PDF/5605856.pdf. Acesso em: 16 dez. 2026. Nota: o mínimo de 1.000 aberturas da garra consta na folha de dados da série SCT-013, que inclui o modelo SCT-013-030, disponível em: https://pdf.direnc.net/upload/sct-013-akim-sensoru-datasheet.pdf.<br>
<a id="ref-l11"></a>[11] SU, Huijun *et al*. Persistent, bioaccumulative, and toxic properties of liquid crystal monomers and their detection in indoor residential dust. **Proceedings of the National Academy of Sciences of the United States of America**, Washington, DC, v. 116, n. 52, p. 26450-26458, 2019. DOI: 10.1073/pnas.1915322116.<br>
<a id="ref-l12"></a>[12] ESPRESSIF SYSTEMS. **ESP32-WROOM-32**: datasheet, versão 3.8. Xangai: Espressif Systems, 2026. Disponível em: https://www.espressif.com/sites/default/files/documentation/esp32-wroom-32_datasheet_en.pdf. Acesso em: 23 out. 2026.<br>
<a id="ref-l13"></a>[13] ESPRESSIF SYSTEMS. **Product longevity commitment**. Xangai: Espressif Systems, [2026]. Disponível em: https://www.espressif.com/en/products/longevity-commitment. Acesso em: 2 dez. 2026.<br>
<a id="ref-l14"></a>[14] USB IMPLEMENTERS FORUM. **Universal Serial Bus Micro-USB Cables and Connectors Specification**: revision 1.01. Beaverton: USB-IF, 2007.<br>
<a id="ref-l15"></a>[15] ROBOTER-BAUSATZ.DE. **YF-S201 Halleffekt Wasser-/Durchflusssensor 1-30 l/min G1/2**: Informationsblatt RBS11099. [*S. l.*]: Roboter-Bausatz.de, [2026?]. Disponível em: https://roboter-bausatz.de/datasheet/RBS11099.pdf. Acesso em: 2 dez. 2026.<br>
<a id="ref-l16"></a>[16] OMRON. **B3F tactile switch**. Kyoto: Omron Electronic Components, [2026]. Disponível em: https://components.omron.com/us-en/products/switches/b3f. Acesso em: 2 dez. 2026.<br>
<a id="ref-l17"></a>[17] PUHANE, Frank. **Expected lifetime of aluminum electrolytic and aluminum polymer capacitor**. Waldenburg: Würth Elektronik eiSos, 2018. (Support Note SN008a). Disponível em: https://www.we-online.com/components/media/o173043v410%20SN008a%20EN.pdf. Acesso em: 2 dez. 2026.<br>
<a id="ref-l18"></a>[18] HIROSE ELECTRIC. **U.FL series**: ultra small surface mount coaxial connectors. Tóquio: Hirose Electric, [2026]. Disponível em: https://www.hirose.com/en/product/series/U.FL. Acesso em: 17 dez. 2026.<br>
<a id="ref-l19"></a>[19] BRASIL. Ministério do Meio Ambiente. Portaria nº 280, de 29 de junho de 2020. Institui o Manifesto de Transporte de Resíduos – MTR nacional, como ferramenta de gestão e documento declaratório de implantação e operacionalização do plano de gerenciamento de resíduos, e dá outras providências. Brasília, DF: MMA, 2020. Disponível em: https://www.normasbrasil.com.br/norma/portaria-280-2020_397699.html. Acesso em: 2 dez. 2026.<br>
<a id="ref-l20"></a>[20] ASSOCIAÇÃO BRASILEIRA DE NORMAS TÉCNICAS. **ABNT NBR 16156**: resíduos de equipamentos eletroeletrônicos: requisitos para atividade de manufatura reversa. Rio de Janeiro: ABNT, 2013.<br>
<a id="ref-l21"></a>[21] CONSELHO NACIONAL DO MEIO AMBIENTE (Brasil). Resolução nº 401, de 4 de novembro de 2008. Estabelece os limites máximos de chumbo, cádmio e mercúrio para pilhas e baterias comercializadas no território nacional e os critérios e padrões para o seu gerenciamento ambientalmente adequado, e dá outras providências. **Diário Oficial da União**: seção 1, Brasília, DF, 5 nov. 2008. Disponível em: https://www.poli.usp.br/wp-content/uploads/2018/10/CONAMA_RES_CONS_2008_401.pdf. Acesso em: 2 dez. 2026.

---

## 8. Uso de IA

&ensp;Uma ferramenta de IA foi usada para pesquisar os *datasheets*, organizar os dados e redigir o rascunho dos quadros a partir da Tabela 1.1 do Manual e da documentação do projeto. Os valores de vida útil e de materiais foram conferidos nas fontes citadas, e o conteúdo foi revisado antes da entrega.
