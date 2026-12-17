// Experimento de Fisica - Circuito RC (Grupo 5)
// Coleta serial da carga do capacitor em 51 instantes de 0 s a 300 s (Secao 6.1.4)
// R1 nominal = 160 kOhm (medido no multimetro: 158,2 kOhm)
// R2 nominal = 33 kOhm  (medido no multimetro: 32,0 kOhm)
// Req nominal = 27.357,51 Ohm | Req medida = 26.616,19 Ohm (26,62 kOhm)
// C nominal = 2200 uF -> tau_teorico_corrigido = 58,56 s (com Req medida; 60,19 s nominal)
// Placa: Arduino Uno (5V, GND e leitura em A0)
// Tensao real medida no multimetro entre 5V e GND: 4,98 V a 5,00 V

const int PINO_CAPACITOR = A0;
const float TENSAO_FONTE = 5.00; // Aferida no multimetro entre 4,98 V e 5,00 V
const int LIMIAR_ZERO_ADC = 2;   // Considera descarregado (0.00 V) ate ~0,01 V
const int LIMIAR_INICIO_ADC = 6; // Dispara t = 0 s assim que A0 passar de ~0,03 V
const float ADC_MAXIMO = 1023.0; // Maior leitura do ADC de 10 bits do Uno
const unsigned long BAUD_SERIAL = 9600;
const unsigned long INTERVALO_AVISO_MS = 1000; // Repeticao do aviso de capacitor carregado

// 51 instantes de coleta (s): 20 intervalos de 3s + 20 de 6s + 10 de 12s
const unsigned int TEMPOS_S[] = {
  0,
  3, 6, 9, 12, 15, 18, 21, 24, 27, 30,
  33, 36, 39, 42, 45, 48, 51, 54, 57, 60,
  66, 72, 78, 84, 90, 96, 102, 108, 114, 120,
  126, 132, 138, 144, 150, 156, 162, 168, 174, 180,
  192, 204, 216, 228, 240, 252, 264, 276, 288, 300
};
const int TOTAL_PONTOS = sizeof(TEMPOS_S) / sizeof(TEMPOS_S[0]);

bool cargaProntaZero = false;
bool cargaIniciada = false;
bool coletaConcluida = false;
unsigned long instanteZeroMs = 0;
unsigned long ultimoAvisoMs = 0;
int proximoIndice = 0;

// Converte a leitura bruta do ADC em tensao no capacitor (V)
float converterParaTensao(int leitura) {
  return (leitura * TENSAO_FONTE) / ADC_MAXIMO;
}

void setup() {
  Serial.begin(BAUD_SERIAL);
  pinMode(PINO_CAPACITOR, INPUT);

  Serial.println("# Circuito RC - Grupo 5 (R1=160k, R2=33k, C=2200uF)");
  Serial.println("# Verificando tensao inicial do capacitor em A0...");
}

void loop() {
  if (coletaConcluida) {
    return;
  }

  int leituraBruta = analogRead(PINO_CAPACITOR);
  float tensaoAtual = converterParaTensao(leituraBruta);

  // Etapa 1: garante que o capacitor esteja realmente em 0.00 V antes de liberar o inicio
  if (!cargaProntaZero) {
    if (leituraBruta <= LIMIAR_ZERO_ADC) {
      cargaProntaZero = true;
      Serial.println("# [OK] Capacitor descarregado (0.00 V)!");
      Serial.println("# ---> Agora conecte o fio do 5V para iniciar a coleta dos 51 pontos:");
      Serial.println("ponto,tempo_s,tensao_v");
    } else if (millis() - ultimoAvisoMs >= INTERVALO_AVISO_MS) {
      ultimoAvisoMs = millis();
      Serial.print("# [AVISO] Capacitor ainda carregado com ");
      Serial.print(tensaoAtual, 2);
      Serial.println(" V! Tire o fio 5V e encoste um jumper entre + e - do capacitor.");
    }
    return;
  }

  // Etapa 2: capacitor ja estava em 0.00 V; aguarda o usuario espetar o fio 5V
  if (!cargaIniciada) {
    if (leituraBruta >= LIMIAR_INICIO_ADC) {
      cargaIniciada = true;
      instanteZeroMs = millis();
      // Ponto 1 (t = 0 s, Vc = 0.00 V) convencionado no instante do disparo
      Serial.println("1,0,0.00");
      proximoIndice = 1;
    }
    return;
  }

  unsigned long decorridoMs = millis() - instanteZeroMs;
  unsigned long alvoMs = (unsigned long)TEMPOS_S[proximoIndice] * 1000UL;

  if (decorridoMs >= alvoMs) {
    int adc = analogRead(PINO_CAPACITOR);
    float vc = converterParaTensao(adc);

    Serial.print(proximoIndice + 1);
    Serial.print(",");
    Serial.print(TEMPOS_S[proximoIndice]);
    Serial.print(",");
    Serial.println(vc, 2);

    proximoIndice++;
    if (proximoIndice >= TOTAL_PONTOS) {
      coletaConcluida = true;
      Serial.println("# Coleta concluida (51 pontos registrados).");
    }
  }
}
