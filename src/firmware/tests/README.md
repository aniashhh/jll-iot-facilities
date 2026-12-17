# Testes Unitários do Firmware no PC (Grupo 05 — Card `#226`)

Esta pasta contém a suíte de testes unitários automatizados em C++17 executada diretamente no computador (`g++`), **sem necessidade de hardware ESP32 e sem dependência de `Arduino.h`**.

Os testes ficam fora da pasta do sketch (`src/firmware/teste_agua_lcd_rgb/`) para **não interferirem na compilação pela Arduino IDE**, e importam **diretamente** os headers puros de produção modularizados no card `#224` (sem duplicar lógica):

- `../teste_agua_lcd_rgb/WelfordStats.h` — média DC, mínimo, máximo e RMS AC online pelo método de Welford;
- `../teste_agua_lcd_rgb/Classifications.h` — classificações de vazão (`RN08`), energia (`NBR 5410`), vibração, Wi-Fi (`RN24`), qualidade (`RF003`), diagnóstico elétrico (`diagnoseEnergyHardware`) e tensão AC real (`evaluateMainsVoltage` retornando `NAN` sem rede — `RN12`);
- `../teste_agua_lcd_rgb/CommandParser.h` — parser restritivo de comandos MQTT (`RF030`/`RF031`/`RNF23`), incluindo rejeição de escapes, caracteres de controle, `\0` interno, zeros à esquerda, tipos inválidos, campos duplicados/inesperados e validação de `user_id`;
- `../teste_agua_lcd_rgb/OfflineTelemetryQueue.h` — filas circulares estáticas em RAM para retenção/reenvio MQTT (`OfflineTelemetryQueue` — `RF024`/`RN26`) e linhas CSV quando o MicroSD está ausente (`OfflineCsvRowQueue` — `RF040`/`RNF06`);
- `../teste_agua_lcd_rgb/config.h` e `../teste_agua_lcd_rgb/types.h` — constantes, limiares e estruturas oficiais do nó (incluindo verificação de `RESET_CSV_ON_BOOT == false` e folga de rajada frente ao limite do bridge MQTT).

## Como compilar e executar

### Opção 1 — Via `make` (a partir da raiz do repositório)
```bash
make -C src/firmware/tests test
```

### Opção 2 — Comando direto com `g++` (Linux, macOS ou Windows/MSYS2)
```bash
g++ -std=c++17 -Wall -Wextra -Werror src/firmware/tests/test_firmware_pure.cpp -o /tmp/test_firmware_pure && /tmp/test_firmware_pure
```

A execução deve encerrar com código `0` e **6/6 grupos aprovados** (`0` falhas).
