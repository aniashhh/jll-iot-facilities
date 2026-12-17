# Testes de bancada do nó ESP32

Sketches curtos para conferir cada componente do protótipo separadamente, sem Wi-Fi, broker nem `secrets.h`. Use-os depois da montagem (Seção 2 do [Manual de Instruções](../../../document/TemplateManual.md)) ou quando o firmware oficial apontar uma falha e for preciso isolar o componente.

Todos usam os mesmos pinos, endereços I²C e limites do firmware oficial (`../teste_agua_lcd_rgb/`), conforme o [esquema de pinagem](../../../document/outros/esquema_pinagem_protoboard.md).

## Como usar

1. Na Arduino IDE, abra o `.ino` desejado (cada sketch fica numa pasta com o mesmo nome, como a IDE exige).
2. Selecione a placa **ESP32 Dev Module** e a porta USB do nó.
3. Clique em **Upload** e abra o **Monitor Serial** a **115200 baud**.
4. Ao terminar, grave de novo o firmware oficial.

## Sketches

| Sketch | Componente e pinos | Bibliotecas | O que observar no Monitor Serial | Se falhar |
|--------|--------------------|-------------|----------------------------------|-----------|
| `teste_yf_s201` | Sensor de vazão YF-S201 (S3), GPIO 25 | — | Pulsos/s, vazão (L/min), volume acumulado e situação (PARADO, LENTO, NORMAL, LIMITE_EXCEDIDO) ao passar água ou soprar | Sempre 0: confira o divisor 5 V → 3,3 V e o fio amarelo. "Ruído": fio solto no GPIO 25 |
| `teste_energia_sct_zmpt` | Garra SCT-013-030 (S2), GPIO 34; módulo ZMPT101B + LM358, GPIO 35 | — | Polarização de cada pino perto de 1,65 V, corrente (A) e tensão (V) RMS | "Curto com GND/3,3 V" ou polarização fora de 1,2–2,1 V: revise o divisor de 1,65 V, o plugue P2 e os fios do módulo de tensão |
| `teste_temperatura_bmp280` | Sensor GY-BME/BMP280 (S1), I²C GPIO 21/22, endereço 0x76 | Adafruit BMP280 Library, Adafruit BME280 Library, Adafruit Unified Sensor | Varredura do I²C (0x27 e 0x76), chip identificado e temperatura a cada 2 s. Com o BMP280, a umidade aparece como `--.-` | Sensor não encontrado: confira os 4 fios (VIN, GND, SDA, SCL) |
| `teste_vibracao_hw072` | Sensor de vibração HW-072 (S4), GPIO 27 | — | Disparos/s e nível (NORMAL, LEVE, ALTA) ao bater de leve na mesa | Sempre 0: ajuste o trimpot do módulo ou confira o fio DO. "Ruído": fio solto no GPIO 27 |
| `teste_lcd_i2c` | Visor LCD 16x2 I²C (5 V), pelo conversor de nível LS1 até o GPIO 21/22 (RNF21), endereço 0x27 (reserva 0x3F) | LiquidCrystal I2C | Endereço encontrado; no visor, texto de teste, contador por segundo e luz de fundo piscando a cada 5 s | Visor aceso sem texto: gire o trimpot de contraste. Não encontrado: confira os 4 fios e o conversor LS1 |
| `teste_leds_botao` | LED RGB (GPIO 4/16/17), LED de conectividade (GPIO 26), botão (GPIO 32) | — | Cores do LED RGB usadas pelo firmware, LED de conectividade piscando a 2 Hz e 1 toque contado por aperto do botão | Cor faltando: resistor ou fio do canal. Toques duplos: confira o capacitor C2 do filtro RC |
| `teste_microsd` | Leitor MicroSD (3,3 V), SPI CS 5, SCK 18, MISO 19, MOSI 23 | — (SD e SPI vêm com o pacote ESP32) | Tipo e tamanho do cartão e as etapas de gravação, leitura e remoção de `teste_bancada.txt` | Módulo não respondeu: confira os 6 fios. Erro de gravação: formate em FAT32 |

O teste do MicroSD usa um arquivo próprio e não altera o `dados_sensores.csv` gravado pelo firmware oficial.

## Segurança

O `teste_energia_sct_zmpt` confere a montagem **sem** o cabo de força do módulo de tensão na tomada. Para medir a tensão da rede (127 V / 220 V), siga a Seção 3.4 do Manual de Instruções e não toque nos bornes verdes do módulo com o cabo na tomada.
