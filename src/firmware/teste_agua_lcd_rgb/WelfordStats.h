/**
 * @file WelfordStats.h
 * @brief Mínimo, máximo, média e valor eficaz (RMS) da parte alternada em uma passada, pelo método de Welford, sem
 *        guardar as amostras. Usado na janela de energia de 1 s (1000 amostras por canal).
 *        Sem Arduino.h, para os testes no PC (#226).
 */
#pragma once

#include <cmath>
#include <cstdint>

struct WelfordStats {
  uint32_t count  = 0;
  uint32_t minMv  = UINT32_MAX;
  uint32_t maxMv  = 0;
  double   meanMv = 0.0; // Nível DC do sinal (polarização de 1,65 V nos dois canais)
  double   m2     = 0.0; // Soma dos quadrados das distâncias até a média

  /** Acrescenta uma amostra em mV. */
  void add(uint32_t sampleMv) {
    if (sampleMv < minMv) minMv = sampleMv;
    if (sampleMv > maxMv) maxMv = sampleMv;
    ++count;
    const double delta = (double)sampleMv - meanMv;
    meanMv += delta / count;
    m2     += delta * ((double)sampleMv - meanMv);
  }

  /** Valor eficaz da parte alternada (desvio padrão populacional), em mV; 0 sem amostras. */
  double rmsMv() const {
    return count > 0 ? std::sqrt(std::fmax(0.0, m2 / count)) : 0.0;
  }
};
