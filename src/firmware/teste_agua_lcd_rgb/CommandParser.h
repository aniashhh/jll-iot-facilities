/**
 * @file CommandParser.h
 * @brief Leitura dos comandos remotos recebidos por MQTT em JSON plano (RF030 / RF031 / RNF23). Só interpreta a
 *        estrutura e o formato; as regras de cada comando ficam em MqttLink e AssetMonitor.
 *        Sem Arduino.h, para os testes no PC (#226).
 */
#pragma once

#include <cstddef>
#include <cstdint>
#include <cstring>

#include "config.h"

/** Resultado da leitura, validação e execução de um comando recebido por MQTT. */
enum CommandResult : uint8_t {
  CMD_ACCEPTED = 0,                  // Comando válido e executado
  CMD_ERR_EMPTY_PAYLOAD,             // Mensagem vazia ou só com espaços
  CMD_ERR_PAYLOAD_TOO_LARGE,         // Maior que COMMAND_PAYLOAD_MAX_LENGTH
  CMD_ERR_MALFORMED_JSON,            // JSON quebrado ou fora do formato aceito (objeto plano, sem escapes)
  CMD_ERR_DUPLICATE_FIELD,           // Mesmo campo repetido
  CMD_ERR_UNEXPECTED_FIELD,          // Campo que o comando não prevê
  CMD_ERR_MISSING_FIELD,             // Campo obrigatório ausente
  CMD_ERR_WRONG_FIELD_TYPE,          // Campo com tipo errado (texto onde se espera número ou o contrário)
  CMD_ERR_UNKNOWN_COMMAND,           // Nome de comando que o firmware não conhece
  CMD_ERR_VALUE_OUT_OF_RANGE,        // Valor fora da faixa ou com caracteres inválidos
  CMD_ERR_NO_ACTIVE_ALERT,           // Ciência pedida sem alerta ativo (RN16)
  CMD_ERR_ALERT_ALREADY_ACKNOWLEDGED // Ciência pedida para um alerta que já está ciente
};

/** Campos lidos de um comando. Os tamanhos reais ficam em *Length, porque o texto guardado é truncado. */
struct CommandFields {
  bool   hasCommandName = false;
  bool   hasValue       = false;
  bool   hasUserId      = false;
  char   commandName[COMMAND_NAME_MAX_LENGTH + 1] = {0};
  size_t commandNameLength = 0;
  long   value          = 0;
  char   userId[COMMAND_USER_ID_MAX_LENGTH + 1] = {0};
  size_t userIdLength   = 0;
};

class CommandParser {
public:
  /**
   * Lê um comando em JSON plano, como {"comando":"intervalo_publicacao","valor":10}. Aceita só um objeto com os campos
   * comando, valor e user_id, sem escapes, listas ou objetos aninhados, e sem texto depois do "}".
   * @param text Texto terminado em '\0' (copiado do payload, que a PubSubClient entrega sem terminador).
   */
  static CommandResult parse(const char* text, CommandFields& fields) {
    const char* cursor = text;
    skipWhitespace(cursor);
    if (*cursor == '\0') return CMD_ERR_EMPTY_PAYLOAD;
    if (*cursor != '{') return CMD_ERR_MALFORMED_JSON;
    ++cursor;
    skipWhitespace(cursor);

    if (*cursor == '}') {
      ++cursor; // objeto vazio: o campo "comando" ausente será apontado depois
    } else {
      while (true) {
        skipWhitespace(cursor);
        char key[COMMAND_KEY_MAX_LENGTH + 1];
        size_t keyLength = 0;
        if (!parseString(cursor, key, sizeof(key), keyLength)) return CMD_ERR_MALFORMED_JSON;

        skipWhitespace(cursor);
        if (*cursor != ':') return CMD_ERR_MALFORMED_JSON;
        ++cursor;
        skipWhitespace(cursor);

        const CommandResult fieldResult = parseField(cursor, key, keyLength, fields);
        if (fieldResult != CMD_ACCEPTED) return fieldResult;

        skipWhitespace(cursor);
        if (*cursor == ',') {
          ++cursor;
          continue;
        }
        if (*cursor == '}') {
          ++cursor;
          break;
        }
        return CMD_ERR_MALFORMED_JSON;
      }
    }

    skipWhitespace(cursor);
    return (*cursor == '\0') ? CMD_ACCEPTED : CMD_ERR_MALFORMED_JSON;
  }

  /** user_id válido: de 1 a COMMAND_USER_ID_MAX_LENGTH caracteres entre a-z, 0-9, ponto, sublinhado e hífen. */
  static bool isValidUserId(const char* userId, size_t actualLength) {
    if (actualLength < 1 || actualLength > COMMAND_USER_ID_MAX_LENGTH) return false;
    for (size_t index = 0; index < actualLength; ++index) {
      const char c = userId[index];
      const bool allowed = (c >= 'a' && c <= 'z') || (c >= '0' && c <= '9') || c == '.' || c == '_' || c == '-';
      if (!allowed) return false;
    }
    return true;
  }

  /** Texto do motivo de rejeição, mostrado no Serial (sem acentos, como o restante do log). */
  static const char* describe(CommandResult result) {
    switch (result) {
      case CMD_ACCEPTED:                       return "comando aceito";
      case CMD_ERR_EMPTY_PAYLOAD:              return "payload vazio";
      case CMD_ERR_PAYLOAD_TOO_LARGE:          return "payload maior que o limite";
      case CMD_ERR_MALFORMED_JSON:             return "JSON invalido ou fora do formato aceito";
      case CMD_ERR_DUPLICATE_FIELD:            return "campo repetido";
      case CMD_ERR_UNEXPECTED_FIELD:           return "campo nao previsto para este comando";
      case CMD_ERR_MISSING_FIELD:              return "campo obrigatorio ausente";
      case CMD_ERR_WRONG_FIELD_TYPE:           return "tipo de campo incorreto";
      case CMD_ERR_UNKNOWN_COMMAND:            return "comando desconhecido";
      case CMD_ERR_VALUE_OUT_OF_RANGE:         return "valor fora da faixa ou invalido";
      case CMD_ERR_NO_ACTIVE_ALERT:            return "nao ha alerta ativo para dar ciencia";
      case CMD_ERR_ALERT_ALREADY_ACKNOWLEDGED: return "alerta ja esta ciente";
      default:                                 return "erro desconhecido";
    }
  }

private:
  // Nomes dos campos aceitos no JSON dos comandos
  static constexpr const char* FIELD_NAME    = "comando";
  static constexpr const char* FIELD_VALUE   = "valor";
  static constexpr const char* FIELD_USER_ID = "user_id";

  /** Avança o cursor sobre espaços em branco do JSON (espaço, tabulação, CR e LF). */
  static void skipWhitespace(const char*& cursor) {
    while (*cursor == ' ' || *cursor == '\t' || *cursor == '\r' || *cursor == '\n') ++cursor;
  }

  /** Indica se o caractere pode iniciar um valor JSON (texto, número, true, false, null, lista ou objeto). */
  static bool looksLikeJsonValue(char c) {
    return c == '"' || c == '-' || (c >= '0' && c <= '9') || c == 't' || c == 'f' || c == 'n' || c == '[' || c == '{';
  }

  /**
   * Lê um texto JSON sem escapes; o cursor deve estar na aspa de abertura e termina depois da aspa de fechamento.
   * Copia no máximo destinationCapacity-1 caracteres e devolve em lengthOut o tamanho real do texto.
   * @return false se o texto for malformado: sem aspa de fechamento, com barra invertida, caractere de controle
   *         ou fora do ASCII imprimível.
   */
  static bool parseString(const char*& cursor, char* destination, size_t destinationCapacity, size_t& lengthOut) {
    if (*cursor != '"') return false;
    ++cursor;

    lengthOut = 0;
    while (*cursor != '"') {
      const unsigned char c = (unsigned char)*cursor;
      if (c < 0x20 || c > 0x7E || c == '\\') return false; // inclui o fim da string ('\0') sem aspa de fechamento
      if (lengthOut < destinationCapacity - 1) destination[lengthOut] = (char)c;
      ++lengthOut;
      ++cursor;
    }
    ++cursor; // aspa de fechamento

    destination[(lengthOut < destinationCapacity - 1) ? lengthOut : destinationCapacity - 1] = '\0';
    return true;
  }

  /**
   * Lê um inteiro JSON (com ou sem sinal, sem zeros à esquerda); o cursor deve estar no '-' ou no primeiro dígito.
   * Mais de COMMAND_INTEGER_MAX_DIGITS dígitos saturam o valor, que então cai sempre fora de qualquer faixa.
   * @return CMD_ACCEPTED se leu um inteiro; CMD_ERR_WRONG_FIELD_TYPE se o número tem parte decimal ou expoente;
   *         CMD_ERR_MALFORMED_JSON se não for um número JSON válido.
   */
  static CommandResult parseInteger(const char*& cursor, long& valueOut) {
    bool negative = false;
    if (*cursor == '-') {
      negative = true;
      ++cursor;
    }
    if (*cursor < '0' || *cursor > '9') return CMD_ERR_MALFORMED_JSON;
    if (*cursor == '0' && cursor[1] >= '0' && cursor[1] <= '9') return CMD_ERR_MALFORMED_JSON; // zero à esquerda

    long value = 0;
    size_t digits = 0;
    while (*cursor >= '0' && *cursor <= '9') {
      if (digits < COMMAND_INTEGER_MAX_DIGITS) value = value * DECIMAL_BASE + (*cursor - '0');
      ++digits;
      ++cursor;
    }
    if (digits > COMMAND_INTEGER_MAX_DIGITS) value = COMMAND_INTEGER_SATURATION;
    if (*cursor == '.' || *cursor == 'e' || *cursor == 'E') return CMD_ERR_WRONG_FIELD_TYPE;

    valueOut = negative ? -value : value;
    return CMD_ACCEPTED;
  }

  /**
   * Lê o valor de um campo conhecido e o guarda em fields, verificando o tipo esperado:
   * "comando" e "user_id" são texto; "valor" é inteiro. Campo desconhecido ou repetido é rejeitado.
   */
  static CommandResult parseField(const char*& cursor, const char* key, size_t keyLength, CommandFields& fields) {
    if (keyLength > COMMAND_KEY_MAX_LENGTH) return CMD_ERR_UNEXPECTED_FIELD;

    if (strcmp(key, FIELD_NAME) == 0) {
      if (fields.hasCommandName) return CMD_ERR_DUPLICATE_FIELD;
      if (*cursor != '"') return looksLikeJsonValue(*cursor) ? CMD_ERR_WRONG_FIELD_TYPE : CMD_ERR_MALFORMED_JSON;
      if (!parseString(cursor, fields.commandName, sizeof(fields.commandName), fields.commandNameLength)) {
        return CMD_ERR_MALFORMED_JSON;
      }
      fields.hasCommandName = true;
      return CMD_ACCEPTED;
    }

    if (strcmp(key, FIELD_USER_ID) == 0) {
      if (fields.hasUserId) return CMD_ERR_DUPLICATE_FIELD;
      if (*cursor != '"') return looksLikeJsonValue(*cursor) ? CMD_ERR_WRONG_FIELD_TYPE : CMD_ERR_MALFORMED_JSON;
      if (!parseString(cursor, fields.userId, sizeof(fields.userId), fields.userIdLength)) {
        return CMD_ERR_MALFORMED_JSON;
      }
      fields.hasUserId = true;
      return CMD_ACCEPTED;
    }

    if (strcmp(key, FIELD_VALUE) == 0) {
      if (fields.hasValue) return CMD_ERR_DUPLICATE_FIELD;
      if (*cursor != '-' && (*cursor < '0' || *cursor > '9')) {
        return looksLikeJsonValue(*cursor) ? CMD_ERR_WRONG_FIELD_TYPE : CMD_ERR_MALFORMED_JSON;
      }
      const CommandResult numberResult = parseInteger(cursor, fields.value);
      if (numberResult != CMD_ACCEPTED) return numberResult;
      fields.hasValue = true;
      return CMD_ACCEPTED;
    }

    return CMD_ERR_UNEXPECTED_FIELD;
  }
};
