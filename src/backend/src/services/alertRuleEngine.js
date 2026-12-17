/**
 * Motor de avaliação de regras de alerta (RF020, RN06, RN07, RN08, RN09, RN10, RN15, RN24).
 *
 * - Avalia somente leituras válidas (RN10).
 * - Gera alerta crítico na 1ª violação ou atenção após N leituras válidas consecutivas (RN07).
 * - Suporta condicao 'entre' (ex.: vazamento lento 0,2 <= vazão < 3,0 L/min — RN08), deixando
 *   a faixa de uso normal (3,0 a 18,0 L/min) sem disparar alerta, exatamente como no firmware.
 * - Não duplica alerta enquanto já houver um alerta aberto (ativo/ciente) para a mesma regra (RN15).
 * - Encerra automaticamente alertas abertos quando 3 leituras válidas consecutivas voltam à faixa normal (RN15).
 */

const NORMAL_READINGS_TO_CLOSE_ALERT = 3;

/**
 * Avalia se um valor numérico viola uma regra configurada.
 *
 * @param {number} value Valor medido.
 * @param {{ condicao: string, valor_limite: number, valor_limite_max?: number | null }} rule Regra de alerta.
 * @returns {boolean}
 */
function isRuleViolated(value, rule) {
  if (rule.condicao === "acima") {
    return value > rule.valor_limite;
  }
  if (rule.condicao === "abaixo") {
    return value < rule.valor_limite;
  }
  if (rule.condicao === "entre" && typeof rule.valor_limite_max === "number") {
    return value >= rule.valor_limite && value < rule.valor_limite_max;
  }
  return false;
}

export class AlertRuleEngine {
  /**
   * @param {import('node:sqlite').DatabaseSync} db Conexão SQLite.
   * @param {import('../repositories/alertRepository.js').AlertRepository} alertRepository
   */
  constructor(db, alertRepository) {
    this.db = db;
    this.alertRepository = alertRepository;

    this.stmtGetRulesForSensor = db.prepare(`
      SELECT r.*, d.propriedade_id, d.ativo_id, s.unidade
      FROM regras_alerta r
      JOIN sensores s ON s.id = r.sensor_pk
      JOIN dispositivos d ON d.device_id = s.device_id
      WHERE r.ativa = 1
        AND s.device_id = ?
        AND s.sensor_id = ?
        AND r.grandeza = ?
      ORDER BY CASE r.severidade WHEN 'critico' THEN 1 ELSE 2 END
    `);

    this.stmtGetRecentValidReadings = db.prepare(`
      SELECT valor
      FROM leituras
      WHERE device_id = ?
        AND sensor_id = ?
        AND grandeza = ?
        AND qualidade = 'valida'
      ORDER BY id DESC
      LIMIT ?
    `);

    this.stmtFindOpenAlertByRule = db.prepare(`
      SELECT id, status, severidade, propriedade_id, ativo_id, tecnico_atribuido_id, ciente_por_user_id
      FROM alertas
      WHERE regra_id = ?
        AND device_id = ?
        AND status IN ('ativo', 'ciente')
      ORDER BY id DESC
      LIMIT 1
    `);
  }

  /**
   * Avalia todas as regras ativas associadas à leitura recém-gravada.
   *
   * @param {{
   *   device_id: string,
   *   sensor_id: string,
   *   grandeza: string,
   *   valor: number | null,
   *   unidade: string,
   *   qualidade: string
   * }} reading Leitura validada e persistida.
   * @returns {{ triggered: Array<object>, closed: Array<number> }}
   */
  evaluateReading(reading) {
    // RN10 / RF020: leituras inválidas ou indisponíveis nunca disparam nem encerram alertas.
    if (reading.qualidade !== "valida" || typeof reading.valor !== "number") {
      return { triggered: [], closed: [] };
    }

    const rules = this.stmtGetRulesForSensor.all(
      reading.device_id,
      reading.sensor_id,
      reading.grandeza
    );

    const triggered = [];
    const closed = [];

    for (const rule of rules) {
      const openAlert = this.stmtFindOpenAlertByRule.get(rule.id, reading.device_id);
      const violatedNow = isRuleViolated(reading.valor, rule);

      if (violatedNow) {
        if (openAlert) {
          // RN15: não repetir alerta enquanto já estiver ativo/ciente para esta regra.
          continue;
        }

        const needed = rule.leituras_consecutivas || 1;
        const recent = this.stmtGetRecentValidReadings.all(
          reading.device_id,
          reading.sensor_id,
          reading.grandeza,
          needed
        );

        if (recent.length >= needed && recent.every((row) => isRuleViolated(row.valor, rule))) {
          let conditionDesc;
          if (rule.condicao === "entre") {
            conditionDesc = `na faixa de ${rule.valor_limite} a ${rule.valor_limite_max} ${reading.unidade}`;
          } else {
            const operatorLabel = rule.condicao === "acima" ? "acima de" : "abaixo de";
            conditionDesc = `${operatorLabel} ${rule.valor_limite} ${reading.unidade}`;
          }

          const mensagem =
            `Grandeza '${reading.grandeza}' em ${reading.valor} ${reading.unidade} ` +
            `(${conditionDesc} — severidade ${rule.severidade}).`;

          const created = this.alertRepository.createAlert({
            regraId: rule.id,
            propriedadeId: rule.propriedade_id,
            ativoId: rule.ativo_id,
            deviceId: reading.device_id,
            sensorPk: rule.sensor_pk,
            tipo: "limite",
            severidade: rule.severidade,
            valorLido: reading.valor,
            valorLimite: rule.valor_limite,
            mensagem,
          });

          triggered.push({
            id: created.id,
            regra_id: rule.id,
            propriedade_id: rule.propriedade_id,
            ativo_id: rule.ativo_id,
            device_id: reading.device_id,
            grandeza: reading.grandeza,
            severidade: rule.severidade,
            tecnico_atribuido_id: created.tecnicoAtribuidoId,
            valor_lido: reading.valor,
            valor_limite: rule.valor_limite,
            valor_limite_max: rule.valor_limite_max ?? null,
            mensagem,
          });
        }
      } else if (openAlert) {
        // RN15: encerra alerta quando 3 leituras válidas consecutivas voltam à faixa normal.
        const recent = this.stmtGetRecentValidReadings.all(
          reading.device_id,
          reading.sensor_id,
          reading.grandeza,
          NORMAL_READINGS_TO_CLOSE_ALERT
        );

        if (
          recent.length >= NORMAL_READINGS_TO_CLOSE_ALERT &&
          recent.every((row) => !isRuleViolated(row.valor, rule))
        ) {
          const res = this.alertRepository.closeAlert(openAlert.id);
          if (res.updated) {
            closed.push(openAlert.id);
          }
        }
      }
    }

    return { triggered, closed };
  }
}
