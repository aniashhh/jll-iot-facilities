#ifndef OFFLINE_TELEMETRY_QUEUE_H
#define OFFLINE_TELEMETRY_QUEUE_H

#include <stddef.h>
#include <stdint.h>
#include <string.h>

/**
 * @brief Fila circular estática (ring buffer) em RAM para retenção e reenvio de leituras MQTT
 *        durante quedas de Wi-Fi/broker (RF024 / RN26 / RNF06 — Card #223).
 *
 *        Usa exclusivamente memória estática (sem heap/String) e descarta o registro mais antigo
 *        quando cheia, garantindo tempo O(1) e estabilidade de memória no ESP32.
 */
template <size_t CAPACITY = 60, size_t QUANTITY_SIZE = 24, size_t PAYLOAD_SIZE = 256>
class OfflineTelemetryQueue {
public:
  struct Entry {
    char quantity[QUANTITY_SIZE];
    char payload[PAYLOAD_SIZE];
  };

  OfflineTelemetryQueue() : head_(0), tail_(0), count_(0), dropped_(0) {}

  /**
   * @brief Enfileira uma leitura; retorna false apenas se os ponteiros forem nulos ou truncamento vazio.
   *        Quando a fila atinge CAPACITY, sobrescreve a entrada mais antiga e incrementa droppedCount().
   */
  bool push(const char* quantity, const char* payload) {
    if (!quantity || !payload || quantity[0] == '\0' || payload[0] == '\0') {
      return false;
    }

    if (count_ == CAPACITY) {
      head_ = (head_ + 1) % CAPACITY;
      --count_;
      ++dropped_;
    }

    Entry& slot = entries_[tail_];
    strncpy(slot.quantity, quantity, QUANTITY_SIZE - 1);
    slot.quantity[QUANTITY_SIZE - 1] = '\0';
    strncpy(slot.payload, payload, PAYLOAD_SIZE - 1);
    slot.payload[PAYLOAD_SIZE - 1] = '\0';

    tail_ = (tail_ + 1) % CAPACITY;
    ++count_;
    return true;
  }

  /** @brief Lê a entrada mais antiga sem removê-la (permite remover só após publish bem-sucedido). */
  bool peek(Entry& out) const {
    if (count_ == 0) return false;
    out = entries_[head_];
    return true;
  }

  /** @brief Remove a entrada mais antiga após envio confirmado. */
  bool pop() {
    if (count_ == 0) return false;
    head_ = (head_ + 1) % CAPACITY;
    --count_;
    return true;
  }

  void clear() {
    head_ = 0;
    tail_ = 0;
    count_ = 0;
  }

  size_t   size() const { return count_; }
  size_t   capacity() const { return CAPACITY; }
  bool     empty() const { return count_ == 0; }
  bool     full() const { return count_ == CAPACITY; }
  uint32_t droppedCount() const { return dropped_; }

private:
  Entry    entries_[CAPACITY];
  size_t   head_;
  size_t   tail_;
  size_t   count_;
  uint32_t dropped_;
};

/**
 * @brief Fila circular estática em RAM para linhas CSV pendentes quando o cartão MicroSD está ausente
 *        (substitui contador simbólico por buffer real drenado assim que o cartão é remontado — RNF06).
 */
template <size_t CAPACITY = 16, size_t ROW_SIZE = 192>
class OfflineCsvRowQueue {
public:
  OfflineCsvRowQueue() : head_(0), tail_(0), count_(0), dropped_(0) {}

  bool push(const char* csvLine) {
    if (!csvLine || csvLine[0] == '\0') return false;

    if (count_ == CAPACITY) {
      head_ = (head_ + 1) % CAPACITY;
      --count_;
      ++dropped_;
    }

    strncpy(rows_[tail_], csvLine, ROW_SIZE - 1);
    rows_[tail_][ROW_SIZE - 1] = '\0';
    tail_ = (tail_ + 1) % CAPACITY;
    ++count_;
    return true;
  }

  const char* peek() const {
    if (count_ == 0) return nullptr;
    return rows_[head_];
  }

  bool pop() {
    if (count_ == 0) return false;
    head_ = (head_ + 1) % CAPACITY;
    --count_;
    return true;
  }

  size_t   size() const { return count_; }
  size_t   capacity() const { return CAPACITY; }
  bool     empty() const { return count_ == 0; }
  uint32_t droppedCount() const { return dropped_; }

private:
  char     rows_[CAPACITY][ROW_SIZE];
  size_t   head_;
  size_t   tail_;
  size_t   count_;
  uint32_t dropped_;
};

#endif // OFFLINE_TELEMETRY_QUEUE_H
