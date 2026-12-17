const VALID_CONDITIONS = new Set(["acima", "abaixo", "entre", "fora_horario"]);
const VALID_SEVERITIES = new Set(["atencao", "critico"]);
const AUTOMATIC_ORIGINS = new Set(["automatica", "bancada_fisica"]);
const HH_MM_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
const MIN_READINGS_PER_DAY = 2; // Delta de contador acumulado exige 2+ leituras válidas no dia (RN12)
const MAX_PROFILE_ANDARES = 8;
const MAX_PROFILE_AMBIENTES = 4;
const MAX_PROFILE_SENSORES = 10;
const MAX_PROFILE_NOME = 40;
const VALID_PROFILE_SENSOR_TYPES = new Set(["vazao", "temperatura", "corrente", "tensao", "vibracao"]);

/**
 * Monta o perfil/planta padrão inicial de uma propriedade a partir do registro em SQLite (RF010/RF011).
 *
 * @param {object} prop Registro da tabela propriedades.
 * @returns {object}
 */
function buildDefaultPropertyProfile(prop) {
  const isBenchPilot = prop.codigo === "prop-01" || prop.id === 1;
  return {
    propriedade: {
      nome: prop.nome,
      cliente: prop.cliente,
      endereco: prop.localizacao,
      ocupantes: Math.max(1, Number(prop.ocupantes) || 1),
    },
    andares: [
      {
        id: "andar-2",
        nome: "2º andar",
        subsolo: false,
        ambientes: [
          { id: "banheiro", nome: "Banheiro" },
          { id: "escritorios", nome: "Escritórios" },
        ],
      },
      {
        id: "andar-1",
        nome: "1º andar",
        subsolo: false,
        ambientes: [
          { id: "recepcao", nome: "Recepção" },
          { id: "sala-tecnica", nome: "Sala técnica" },
        ],
      },
      {
        id: "terreo",
        nome: "Térreo",
        subsolo: false,
        ambientes: [
          { id: "quadro-eletrico", nome: "Quadro elétrico" },
          { id: "hall", nome: "Hall" },
        ],
      },
      {
        id: "subsolo",
        nome: "Subsolo",
        subsolo: true,
        ambientes: [{ id: "casa-bombas", nome: "Casa de bombas" }],
      },
    ],
    sensores: [
      { id: "vazao", tipo: "vazao", ambienteId: "banheiro", bancada: isBenchPilot },
      { id: "temperatura", tipo: "temperatura", ambienteId: "sala-tecnica", bancada: isBenchPilot },
      { id: "corrente", tipo: "corrente", ambienteId: "quadro-eletrico", bancada: isBenchPilot },
      { id: "tensao", tipo: "tensao", ambienteId: "quadro-eletrico", bancada: isBenchPilot },
      { id: "vibracao", tipo: "vibracao", ambienteId: "casa-bombas", bancada: isBenchPilot },
    ],
  };
}

/**
 * Valida e normaliza a estrutura de perfil/planta de um prédio antes de persistir no SQLite (RF010, RF011, RN05).
 *
 * @param {unknown} payload
 * @returns {{ ok: true, profile: object } | { ok: false, reason: string }}
 */
function validatePropertyProfilePayload(payload) {
  if (!payload || typeof payload !== "object" || Array.isArray(payload)) {
    return { ok: false, reason: "Corpo do perfil do prédio inválido." };
  }

  const p = payload.propriedade;
  if (!p || typeof p !== "object" || Array.isArray(p)) {
    return { ok: false, reason: "Bloco 'propriedade' é obrigatório no perfil do prédio." };
  }
  const nome = typeof p.nome === "string" ? p.nome.trim() : "";
  const cliente = typeof p.cliente === "string" ? p.cliente.trim() : "";
  const endereco = typeof p.endereco === "string" ? p.endereco.trim() : "";
  const ocupantes = Number(p.ocupantes);
  if (nome.length < 2 || nome.length > 80) {
    return { ok: false, reason: "Campo 'propriedade.nome' deve ter entre 2 e 80 caracteres." };
  }
  if (cliente.length < 2 || cliente.length > 80) {
    return { ok: false, reason: "Campo 'propriedade.cliente' deve ter entre 2 e 80 caracteres." };
  }
  if (endereco.length < 2 || endereco.length > 120) {
    return { ok: false, reason: "Campo 'propriedade.endereco' deve ter entre 2 e 120 caracteres." };
  }
  if (!Number.isInteger(ocupantes) || ocupantes < 1 || ocupantes > 100000) {
    return { ok: false, reason: "Campo 'propriedade.ocupantes' deve ser inteiro entre 1 e 100000." };
  }

  if (!Array.isArray(payload.andares) || payload.andares.length < 1 || payload.andares.length > MAX_PROFILE_ANDARES) {
    return { ok: false, reason: `Campo 'andares' deve conter entre 1 e ${MAX_PROFILE_ANDARES} andares.` };
  }

  const ambienteIds = new Set();
  const andarIds = new Set();
  const normalizedAndares = [];
  for (const andar of payload.andares) {
    if (!andar || typeof andar !== "object" || typeof andar.id !== "string" || !andar.id.trim()) {
      return { ok: false, reason: "Cada andar deve possuir um 'id' textual válido." };
    }
    const andarId = andar.id.trim();
    if (andarIds.has(andarId)) {
      return { ok: false, reason: `Andar duplicado no perfil: '${andarId}'.` };
    }
    andarIds.add(andarId);
    const andarNome = typeof andar.nome === "string" ? andar.nome.trim() : "";
    if (!andarNome || andarNome.length > MAX_PROFILE_NOME || typeof andar.subsolo !== "boolean") {
      return { ok: false, reason: "Cada andar deve possuir 'nome' (1..40 chars) e 'subsolo' booleano." };
    }
    if (!Array.isArray(andar.ambientes) || andar.ambientes.length > MAX_PROFILE_AMBIENTES) {
      return { ok: false, reason: `Cada andar pode conter no máximo ${MAX_PROFILE_AMBIENTES} ambientes.` };
    }
    const normalizedAmbientes = [];
    for (const amb of andar.ambientes) {
      if (!amb || typeof amb !== "object" || typeof amb.id !== "string" || !amb.id.trim()) {
        return { ok: false, reason: "Cada ambiente deve possuir um 'id' textual válido." };
      }
      const ambNome = typeof amb.nome === "string" ? amb.nome.trim() : "";
      if (!ambNome || ambNome.length > MAX_PROFILE_NOME) {
        return { ok: false, reason: "Cada ambiente deve possuir 'nome' entre 1 e 40 caracteres." };
      }
      const ambienteId = amb.id.trim();
      if (ambienteIds.has(ambienteId)) {
        return { ok: false, reason: `Ambiente duplicado no perfil: '${ambienteId}'.` };
      }
      ambienteIds.add(ambienteId);
      normalizedAmbientes.push({ id: ambienteId, nome: ambNome });
    }
    normalizedAndares.push({
      id: andarId,
      nome: andarNome,
      subsolo: andar.subsolo,
      ambientes: normalizedAmbientes,
    });
  }

  if (!Array.isArray(payload.sensores) || payload.sensores.length > MAX_PROFILE_SENSORES) {
    return { ok: false, reason: `Campo 'sensores' deve ser uma lista com no máximo ${MAX_PROFILE_SENSORES} itens.` };
  }

  const sensorIds = new Set();
  const normalizedSensores = [];
  for (const sensor of payload.sensores) {
    if (!sensor || typeof sensor !== "object" || typeof sensor.id !== "string" || !sensor.id.trim()) {
      return { ok: false, reason: "Cada sensor deve possuir um 'id' textual válido." };
    }
    const sensorId = sensor.id.trim();
    if (sensorIds.has(sensorId)) {
      return { ok: false, reason: `Sensor duplicado no perfil: '${sensorId}'.` };
    }
    if (!VALID_PROFILE_SENSOR_TYPES.has(sensor.tipo) || typeof sensor.bancada !== "boolean") {
      return { ok: false, reason: `Tipo ou flag 'bancada' inválido para o sensor '${sensorId}'.` };
    }
    if (sensor.ambienteId !== null && (typeof sensor.ambienteId !== "string" || !ambienteIds.has(sensor.ambienteId))) {
      return { ok: false, reason: `Sensor '${sensorId}' referencia ambiente inexistente.` };
    }
    sensorIds.add(sensorId);
    normalizedSensores.push({
      id: sensorId,
      tipo: sensor.tipo,
      ambienteId: sensor.ambienteId,
      bancada: sensor.bancada,
    });
  }

  return {
    ok: true,
    profile: {
      propriedade: { nome, cliente, endereco, ocupantes },
      andares: normalizedAndares,
      sensores: normalizedSensores,
    },
  };
}

/**
 * Consolida a série diária de consumo (água L e energia kWh) a partir de leituras válidas reais.
 * Dias sem medição permanecem ausentes ou null (nunca convertidos em zero — RN12).
 * As grandezas são contadores acumulados: o consumo do dia é o delta entre a 1ª e a última leitura válida,
 * então um dia com menos de 2 leituras válidas da grandeza fica null (o valor bruto do contador não é consumo).
 *
 * @param {Array<{ grandeza: string, valor: number, qualidade: string, origem: string, timestamp_coleta: string }>} rows
 * @returns {Array<{ data: string, agua_l: number | null, energia_kwh: number | null, origem: 'sensor' | 'manual' | null }>}
 */
export function buildDailyConsumptionSeries(rows) {
  const byDay = new Map();
  for (const row of rows) {
    if (row.qualidade !== "valida" || typeof row.timestamp_coleta !== "string" || row.timestamp_coleta.length < 10) {
      continue;
    }
    if (row.grandeza !== "volume_acumulado" && row.grandeza !== "consumo_acumulado") {
      continue;
    }
    const day = row.timestamp_coleta.slice(0, 10);
    if (!byDay.has(day)) {
      byDay.set(day, { water: [], energy: [], origins: [] });
    }
    const bucket = byDay.get(day);
    if (row.grandeza === "volume_acumulado") {
      bucket.water.push(row);
    } else {
      bucket.energy.push(row);
    }
    bucket.origins.push(row.origem);
  }

  return [...byDay.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([data, bucket]) => {
      const aguaL = bucket.water.length >= MIN_READINGS_PER_DAY ? computeAccumulatedConsumption(bucket.water) : null;
      const energiaKwh =
        bucket.energy.length >= MIN_READINGS_PER_DAY ? computeAccumulatedConsumption(bucket.energy) : null;
      const hasAuto = bucket.origins.some((o) => AUTOMATIC_ORIGINS.has(o));
      const origem = aguaL === null && energiaKwh === null ? null : hasAuto ? "sensor" : "manual";
      return {
        data,
        agua_l: aguaL,
        energia_kwh: energiaKwh,
        origem,
      };
    });
}

/**
 * Calcula o consumo consolidado de uma grandeza acumulada (ex.: volume_acumulado em L ou consumo_acumulado em kWh)
 * a partir da série válida no período, sem nunca converter dado ausente em zero (RN12).
 *
 * @param {Array<{ valor: number }>} rows Leituras válidas ordenadas cronologicamente.
 * @returns {number | null}
 */
function computeAccumulatedConsumption(rows) {
  if (!rows || rows.length === 0) {
    return null;
  }
  if (rows.length === 1) {
    return Number(rows[0].valor.toFixed(4));
  }
  const delta = rows[rows.length - 1].valor - rows[0].valor;
  return Number((delta >= 0 ? delta : rows[rows.length - 1].valor).toFixed(4));
}

/**
 * Escapa valores para geração fiel de CSV (RF027 / RN21: null -> campo vazio, nunca 0).
 *
 * @param {unknown} value
 * @returns {string}
 */
function csvCell(value) {
  if (value === null || value === undefined) {
    return "";
  }
  const str = String(value);
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Repositório de propriedades (prédios), edição modular de configurações e regras pelo Gerente,
 * e relatórios/exportação ESG & LEED para o Analista de Sustentabilidade e Gerente.
 * Implementa RF010, RF016, RF017, RF019, RF027, RF028, RF035, RN05, RN06, RN12, RN13, RN14, RN21.
 */
export class PropertyRepository {
  /**
   * @param {import('node:sqlite').DatabaseSync} db
   */
  constructor(db) {
    this.db = db;
  }

  /**
   * Resolve identificador numérico (ex.: 1) ou código/slug (ex.: 'prop-01') para o ID numérico da propriedade.
   *
   * @param {string | number} rawIdOrCode
   * @returns {number | null}
   */
  resolvePropertyId(rawIdOrCode) {
    if (typeof rawIdOrCode === "number") {
      return Number.isInteger(rawIdOrCode) && rawIdOrCode > 0 ? rawIdOrCode : null;
    }
    if (typeof rawIdOrCode !== "string") {
      return null;
    }
    const trimmed = rawIdOrCode.trim();
    if (!trimmed) {
      return null;
    }
    if (/^\d+$/.test(trimmed)) {
      const numeric = Number(trimmed);
      return Number.isSafeInteger(numeric) && numeric > 0 ? numeric : null;
    }
    const row = this.db.prepare("SELECT id FROM propriedades WHERE codigo = ?").get(trimmed);
    return row ? row.id : null;
  }

  /**
   * Retorna o perfil/planta persistido de uma propriedade (ou gera o padrão hidratado do SQLite na 1ª consulta).
   *
   * @param {number} propertyId
   * @returns {{ property_id: number, codigo: string, persisted: boolean, updated_at: string | null, updated_by_user_id: string | null, profile: object } | null}
   */
  getPropertyProfile(propertyId) {
    const prop = this.db.prepare("SELECT * FROM propriedades WHERE id = ?").get(propertyId);
    if (!prop) {
      return null;
    }

    const saved = this.db
      .prepare("SELECT perfil_json, updated_by_user_id, updated_at FROM propriedade_perfis WHERE propriedade_id = ?")
      .get(propertyId);

    if (saved) {
      try {
        const parsed = JSON.parse(saved.perfil_json);
        const validated = validatePropertyProfilePayload(parsed);
        if (validated.ok) {
          // Mantém o bloco `propriedade` sempre sincronizado com a tabela `propriedades`
          // (fonte de verdade usada também em PATCH /api/properties/:id e no relatório ESG).
          const syncedProfile = {
            ...validated.profile,
            propriedade: {
              ...validated.profile.propriedade,
              nome: prop.nome,
              cliente: prop.cliente,
              endereco: prop.localizacao,
              ocupantes: Math.max(1, Number(prop.ocupantes) || 1),
            },
          };
          return {
            property_id: prop.id,
            codigo: prop.codigo,
            persisted: true,
            updated_at: saved.updated_at,
            updated_by_user_id: saved.updated_by_user_id,
            profile: syncedProfile,
          };
        }
      } catch {
        // Fallback seguro para o perfil padrão caso JSON legado esteja corrompido
      }
    }

    return {
      property_id: prop.id,
      codigo: prop.codigo,
      persisted: false,
      updated_at: null,
      updated_by_user_id: null,
      profile: buildDefaultPropertyProfile(prop),
    };
  }

  /**
   * Valida e persiste o perfil/planta de andares, ambientes e sensores de uma propriedade no SQLite (RF010, RF011, RN05).
   * Sincroniza também nome, cliente, localizacao e ocupantes na tabela propriedades.
   *
   * @param {number} propertyId
   * @param {object} payload
   * @param {string | null} [updatedByUserId=null]
   * @returns {{ ok: true, property_id: number, codigo: string, persisted: true, updated_at: string, updated_by_user_id: string | null, profile: object } | { ok: false, statusCode: number, reason: string }}
   */
  savePropertyProfile(propertyId, payload, updatedByUserId = null) {
    const existing = this.db.prepare("SELECT * FROM propriedades WHERE id = ?").get(propertyId);
    if (!existing) {
      return { ok: false, statusCode: 404, reason: `Propriedade #${propertyId} não encontrada.` };
    }

    const validated = validatePropertyProfilePayload(payload);
    if (!validated.ok) {
      return { ok: false, statusCode: 422, reason: validated.reason };
    }

    const nowIso = new Date().toISOString();
    const profileJson = JSON.stringify(validated.profile);

    this.db.exec("BEGIN");
    try {
      this.db
        .prepare(`
          INSERT INTO propriedade_perfis (propriedade_id, perfil_json, updated_by_user_id, updated_at)
          VALUES (?, ?, ?, ?)
          ON CONFLICT(propriedade_id) DO UPDATE SET
            perfil_json = excluded.perfil_json,
            updated_by_user_id = excluded.updated_by_user_id,
            updated_at = excluded.updated_at
        `)
        .run(propertyId, profileJson, updatedByUserId, nowIso);

      this.db
        .prepare(`
          UPDATE propriedades
          SET nome = ?, cliente = ?, localizacao = ?, ocupantes = ?
          WHERE id = ?
        `)
        .run(
          validated.profile.propriedade.nome,
          validated.profile.propriedade.cliente,
          validated.profile.propriedade.endereco,
          validated.profile.propriedade.ocupantes,
          propertyId
        );

      this.db.exec("COMMIT");
    } catch (err) {
      this.db.exec("ROLLBACK");
      throw err;
    }

    return {
      ok: true,
      property_id: existing.id,
      codigo: existing.codigo,
      persisted: true,
      updated_at: nowIso,
      updated_by_user_id: updatedByUserId,
      profile: validated.profile,
    };
  }

  /**
   * Lista propriedades acessíveis pelo usuário autenticado:
   * - administrador: todas;
   * - gestor e analista_sustentabilidade: 1 ou N prédios vinculados em usuario_escopos;
   * - tecnico: apenas os prédios onde possui chamado/alerta aberto atribuído a ele.
   *
   * @param {{ user_id: string, perfil: string, escopos: Array<{ propriedade_id: number, ativo_id: number | null }> }} user
   * @param {import('./authRepository.js').AuthRepository} authRepository
   * @returns {Array<object>}
   */
  listPropertiesForUser(user, authRepository) {
    const allProps = this.db
      .prepare(`
        SELECT
          p.*,
          (SELECT COUNT(*) FROM ativos a WHERE a.propriedade_id = p.id AND a.ativo = 1) AS ativos_count,
          (SELECT COUNT(*) FROM dispositivos d WHERE d.propriedade_id = p.id) AS dispositivos_count,
          (SELECT COUNT(*) FROM alertas al WHERE al.propriedade_id = p.id AND al.status IN ('ativo', 'ciente')) AS alertas_abertos_count
        FROM propriedades p
        ORDER BY p.id
      `)
      .all();

    if (user.perfil === "administrador") {
      return allProps;
    }

    if (user.perfil === "tecnico") {
      const allowedPropertyIds = new Set(user.escopos.map((s) => s.propriedade_id));
      for (const pid of authRepository.getTechnicianOpenPropertyIds(user.user_id)) {
        allowedPropertyIds.add(pid);
      }
      return allProps.filter((p) => allowedPropertyIds.has(p.id));
    }

    const allowedPropertyIds = new Set(user.escopos.map((s) => s.propriedade_id));
    return allProps.filter((p) => allowedPropertyIds.has(p.id));
  }

  /**
   * Busca uma propriedade pelo ID com ativos, dispositivos (já com sensores, últimas leituras e manual/instalação)
   * e regras — pronto para o botão "Ver dados do prédio" dentro do chamado do técnico ou seleção do gerente.
   *
   * @param {number} propertyId
   * @returns {object | null}
   */
  getPropertyDetail(propertyId) {
    const prop = this.db.prepare("SELECT * FROM propriedades WHERE id = ?").get(propertyId);
    if (!prop) {
      return null;
    }

    const ativos = this.db
      .prepare("SELECT * FROM ativos WHERE propriedade_id = ? ORDER BY id")
      .all(propertyId);

    const rawDispositivos = this.db
      .prepare("SELECT * FROM dispositivos WHERE propriedade_id = ? ORDER BY device_id")
      .all(propertyId);

    const stmtSensors = this.db.prepare(
      "SELECT id, sensor_id, grandeza, unidade, valor_min_valido, valor_max_valido, ativo FROM sensores WHERE device_id = ? AND ativo = 1 ORDER BY grandeza"
    );
    const stmtLatest = this.db.prepare(`
      SELECT l.id, l.sensor_id, l.grandeza, l.valor, l.unidade, l.timestamp_coleta, l.qualidade, l.origem
      FROM leituras l
      INNER JOIN (
        SELECT sensor_pk, MAX(id) AS max_id
        FROM leituras
        WHERE device_id = ?
        GROUP BY sensor_pk
      ) latest ON latest.max_id = l.id
      ORDER BY l.grandeza
    `);

    const dispositivos = rawDispositivos.map((dev) => ({
      ...dev,
      sensores: stmtSensors.all(dev.device_id),
      ultimas_leituras: stmtLatest.all(dev.device_id),
    }));

    const regras = this.listRulesByProperty(propertyId);

    return {
      ...prop,
      ativos,
      dispositivos,
      regras_alerta: regras,
    };
  }

  /**
   * Atualiza configurações operacionais e metas de um prédio (uso modular do Gerente / Admin).
   *
   * @param {number} propertyId
   * @param {object} updates
   * @returns {{ ok: true, property: object } | { ok: false, statusCode: number, reason: string }}
   */
  updateProperty(propertyId, updates) {
    const existing = this.db.prepare("SELECT * FROM propriedades WHERE id = ?").get(propertyId);
    if (!existing) {
      return { ok: false, statusCode: 404, reason: `Propriedade #${propertyId} não encontrada.` };
    }

    if (!updates || typeof updates !== "object" || Array.isArray(updates)) {
      return { ok: false, statusCode: 400, reason: "Corpo de atualização inválido." };
    }

    const next = { ...existing };

    if (updates.nome !== undefined) {
      if (typeof updates.nome !== "string" || !updates.nome.trim()) {
        return { ok: false, statusCode: 422, reason: "Campo 'nome' não pode ser vazio." };
      }
      next.nome = updates.nome.trim();
    }
    if (updates.localizacao !== undefined) {
      if (typeof updates.localizacao !== "string" || !updates.localizacao.trim()) {
        return { ok: false, statusCode: 422, reason: "Campo 'localizacao' não pode ser vazio." };
      }
      next.localizacao = updates.localizacao.trim();
    }
    if (updates.ocupantes !== undefined) {
      if (typeof updates.ocupantes !== "number" || !Number.isInteger(updates.ocupantes) || updates.ocupantes < 0) {
        return { ok: false, statusCode: 422, reason: "Campo 'ocupantes' deve ser inteiro >= 0." };
      }
      next.ocupantes = updates.ocupantes;
    }
    if (updates.area_m2 !== undefined) {
      if (updates.area_m2 !== null && (typeof updates.area_m2 !== "number" || updates.area_m2 <= 0)) {
        return { ok: false, statusCode: 422, reason: "Campo 'area_m2' deve ser número > 0 ou null." };
      }
      next.area_m2 = updates.area_m2;
    }
    if (updates.horario_ocupacao_inicio !== undefined) {
      if (
        updates.horario_ocupacao_inicio !== null &&
        (typeof updates.horario_ocupacao_inicio !== "string" || !HH_MM_REGEX.test(updates.horario_ocupacao_inicio))
      ) {
        return { ok: false, statusCode: 422, reason: "Campo 'horario_ocupacao_inicio' deve seguir formato HH:MM." };
      }
      next.horario_ocupacao_inicio = updates.horario_ocupacao_inicio;
    }
    if (updates.horario_ocupacao_fim !== undefined) {
      if (
        updates.horario_ocupacao_fim !== null &&
        (typeof updates.horario_ocupacao_fim !== "string" || !HH_MM_REGEX.test(updates.horario_ocupacao_fim))
      ) {
        return { ok: false, statusCode: 422, reason: "Campo 'horario_ocupacao_fim' deve seguir formato HH:MM." };
      }
      next.horario_ocupacao_fim = updates.horario_ocupacao_fim;
    }
    if (updates.fuso_horario !== undefined) {
      if (typeof updates.fuso_horario !== "string" || !updates.fuso_horario.trim()) {
        return { ok: false, statusCode: 422, reason: "Campo 'fuso_horario' inválido." };
      }
      next.fuso_horario = updates.fuso_horario.trim();
    }
    if (updates.meta_agua_mensal_l !== undefined) {
      if (
        updates.meta_agua_mensal_l !== null &&
        (typeof updates.meta_agua_mensal_l !== "number" || updates.meta_agua_mensal_l <= 0)
      ) {
        return { ok: false, statusCode: 422, reason: "Campo 'meta_agua_mensal_l' deve ser número > 0 ou null." };
      }
      next.meta_agua_mensal_l = updates.meta_agua_mensal_l;
    }
    if (updates.meta_energia_mensal_kwh !== undefined) {
      if (
        updates.meta_energia_mensal_kwh !== null &&
        (typeof updates.meta_energia_mensal_kwh !== "number" || updates.meta_energia_mensal_kwh <= 0)
      ) {
        return { ok: false, statusCode: 422, reason: "Campo 'meta_energia_mensal_kwh' deve ser número > 0 ou null." };
      }
      next.meta_energia_mensal_kwh = updates.meta_energia_mensal_kwh;
    }
    if (updates.certificacao_alvo !== undefined) {
      if (updates.certificacao_alvo !== null && typeof updates.certificacao_alvo !== "string") {
        return { ok: false, statusCode: 422, reason: "Campo 'certificacao_alvo' deve ser string ou null." };
      }
      next.certificacao_alvo = updates.certificacao_alvo ? updates.certificacao_alvo.trim() : null;
    }

    this.db
      .prepare(`
        UPDATE propriedades
        SET nome = ?, localizacao = ?, ocupantes = ?, area_m2 = ?,
            horario_ocupacao_inicio = ?, horario_ocupacao_fim = ?, fuso_horario = ?,
            meta_agua_mensal_l = ?, meta_energia_mensal_kwh = ?, certificacao_alvo = ?
        WHERE id = ?
      `)
      .run(
        next.nome,
        next.localizacao,
        next.ocupantes,
        next.area_m2,
        next.horario_ocupacao_inicio,
        next.horario_ocupacao_fim,
        next.fuso_horario,
        next.meta_agua_mensal_l,
        next.meta_energia_mensal_kwh,
        next.certificacao_alvo,
        propertyId
      );

    return {
      ok: true,
      property: this.db.prepare("SELECT * FROM propriedades WHERE id = ?").get(propertyId),
    };
  }

  /**
   * Lista todas as regras de alerta configuradas nos ativos de uma propriedade (RF019 / RN06).
   *
   * @param {number} propertyId
   * @returns {Array<object>}
   */
  listRulesByProperty(propertyId) {
    return this.db
      .prepare(`
        SELECT r.*, a.nome AS ativo_nome, a.propriedade_id, s.device_id, s.sensor_id, s.unidade
        FROM regras_alerta r
        JOIN ativos a ON a.id = r.ativo_id
        LEFT JOIN sensores s ON s.id = r.sensor_pk
        WHERE a.propriedade_id = ?
        ORDER BY r.id
      `)
      .all(propertyId);
  }

  /**
   * Busca uma regra por ID junto da propriedade vinculada (para checagem de escopo).
   *
   * @param {number} ruleId
   * @returns {object | null}
   */
  getRuleById(ruleId) {
    return (
      this.db
        .prepare(`
          SELECT r.*, a.propriedade_id
          FROM regras_alerta r
          JOIN ativos a ON a.id = r.ativo_id
          WHERE r.id = ?
        `)
        .get(ruleId) || null
    );
  }

  /**
   * Cria uma nova regra configurável de alerta para um ativo/sensor da propriedade (RF019 / RN06).
   *
   * @param {number} propertyId
   * @param {object} payload
   * @returns {{ ok: true, rule: object } | { ok: false, statusCode: number, reason: string }}
   */
  createRule(propertyId, payload) {
    const ativoId = payload?.ativo_id;
    const sensorPk = payload?.sensor_pk ?? null;
    const grandeza = typeof payload?.grandeza === "string" ? payload.grandeza.trim() : "";
    const condicao = payload?.condicao;
    const valorLimite = payload?.valor_limite;
    const valorLimiteMax = payload?.valor_limite_max ?? null;
    const severidade = payload?.severidade;
    const leiturasConsecutivas = payload?.leituras_consecutivas ?? (severidade === "critico" ? 1 : 3);

    if (!Number.isInteger(ativoId) || !grandeza || !VALID_CONDITIONS.has(condicao) || !VALID_SEVERITIES.has(severidade)) {
      return {
        ok: false,
        statusCode: 422,
        reason: "Campos obrigatórios inválidos: ativo_id, grandeza, condicao ('acima'|'abaixo'|'entre'|'fora_horario') e severidade ('atencao'|'critico').",
      };
    }
    if (typeof valorLimite !== "number" || !Number.isFinite(valorLimite)) {
      return { ok: false, statusCode: 422, reason: "Campo 'valor_limite' deve ser numérico finito." };
    }
    if (condicao === "entre") {
      if (typeof valorLimiteMax !== "number" || !Number.isFinite(valorLimiteMax) || valorLimiteMax <= valorLimite) {
        return {
          ok: false,
          statusCode: 422,
          reason: "Para condicao 'entre', 'valor_limite_max' é obrigatório e deve ser maior que 'valor_limite'.",
        };
      }
    }
    if (!Number.isInteger(leiturasConsecutivas) || leiturasConsecutivas < 1) {
      return { ok: false, statusCode: 422, reason: "Campo 'leituras_consecutivas' deve ser inteiro >= 1." };
    }

    const ativo = this.db
      .prepare("SELECT id, propriedade_id FROM ativos WHERE id = ? AND propriedade_id = ?")
      .get(ativoId, propertyId);
    if (!ativo) {
      return { ok: false, statusCode: 404, reason: `Ativo #${ativoId} não pertence à propriedade #${propertyId}.` };
    }

    const res = this.db
      .prepare(`
        INSERT INTO regras_alerta (ativo_id, sensor_pk, grandeza, condicao, valor_limite, valor_limite_max, severidade, leituras_consecutivas, ativa)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)
      `)
      .run(ativoId, sensorPk, grandeza, condicao, valorLimite, condicao === "entre" ? valorLimiteMax : null, severidade, leiturasConsecutivas);

    return { ok: true, rule: this.getRuleById(Number(res.lastInsertRowid)) };
  }

  /**
   * Edita limite, severidade, quantidade de leituras consecutivas ou estado ativo de uma regra (RF019 / RN06).
   *
   * @param {number} ruleId
   * @param {object} updates
   * @returns {{ ok: true, rule: object } | { ok: false, statusCode: number, reason: string }}
   */
  updateRule(ruleId, updates) {
    const existing = this.getRuleById(ruleId);
    if (!existing) {
      return { ok: false, statusCode: 404, reason: `Regra #${ruleId} não encontrada.` };
    }

    const next = { ...existing };
    if (updates.condicao !== undefined) {
      if (!VALID_CONDITIONS.has(updates.condicao)) {
        return { ok: false, statusCode: 422, reason: "Campo 'condicao' inválido." };
      }
      next.condicao = updates.condicao;
    }
    if (updates.valor_limite !== undefined) {
      if (typeof updates.valor_limite !== "number" || !Number.isFinite(updates.valor_limite)) {
        return { ok: false, statusCode: 422, reason: "Campo 'valor_limite' deve ser numérico finito." };
      }
      next.valor_limite = updates.valor_limite;
    }
    if (updates.valor_limite_max !== undefined) {
      if (updates.valor_limite_max !== null && (typeof updates.valor_limite_max !== "number" || !Number.isFinite(updates.valor_limite_max))) {
        return { ok: false, statusCode: 422, reason: "Campo 'valor_limite_max' deve ser numérico finito ou null." };
      }
      next.valor_limite_max = updates.valor_limite_max;
    }
    if (next.condicao === "entre") {
      if (typeof next.valor_limite_max !== "number" || next.valor_limite_max <= next.valor_limite) {
        return {
          ok: false,
          statusCode: 422,
          reason: "Para condicao 'entre', 'valor_limite_max' é obrigatório e deve ser maior que 'valor_limite'.",
        };
      }
    } else {
      next.valor_limite_max = null;
    }
    if (updates.severidade !== undefined) {
      if (!VALID_SEVERITIES.has(updates.severidade)) {
        return { ok: false, statusCode: 422, reason: "Campo 'severidade' inválido." };
      }
      next.severidade = updates.severidade;
    }
    if (updates.leituras_consecutivas !== undefined) {
      if (!Number.isInteger(updates.leituras_consecutivas) || updates.leituras_consecutivas < 1) {
        return { ok: false, statusCode: 422, reason: "Campo 'leituras_consecutivas' deve ser inteiro >= 1." };
      }
      next.leituras_consecutivas = updates.leituras_consecutivas;
    }
    if (updates.ativa !== undefined) {
      if (typeof updates.ativa !== "boolean") {
        return { ok: false, statusCode: 422, reason: "Campo 'ativa' deve ser booleano." };
      }
      next.ativa = updates.ativa ? 1 : 0;
    }

    this.db
      .prepare(`
        UPDATE regras_alerta
        SET condicao = ?, valor_limite = ?, valor_limite_max = ?, severidade = ?, leituras_consecutivas = ?, ativa = ?
        WHERE id = ?
      `)
      .run(next.condicao, next.valor_limite, next.valor_limite_max, next.severidade, next.leituras_consecutivas, next.ativa, ruleId);

    return { ok: true, rule: this.getRuleById(ruleId) };
  }

  /**
   * Gera relatório consolidado de sustentabilidade / LEED de uma propriedade no período informado.
   * Atende RF016, RF017, RF028, RF035, RN02, RN10, RN12, RN13 e RN14.
   *
   * @param {number} propertyId
   * @param {{ from?: string | null, to?: string | null }} [period]
   * @returns {object | null}
   */
  getSustainabilityReport(propertyId, period = {}) {
    const prop = this.db.prepare("SELECT * FROM propriedades WHERE id = ?").get(propertyId);
    if (!prop) {
      return null;
    }

    const clauses = ["d.propriedade_id = ?", "l.ts_confiavel = 1"];
    const params = [propertyId];
    if (period.from) {
      clauses.push("l.timestamp_coleta >= ?");
      params.push(period.from);
    }
    if (period.to) {
      clauses.push("l.timestamp_coleta <= ?");
      params.push(period.to);
    }

    const allRows = this.db
      .prepare(`
        SELECT l.grandeza, l.valor, l.unidade, l.qualidade, l.origem, l.timestamp_coleta, d.intervalo_publicacao_s
        FROM leituras l
        JOIN dispositivos d ON d.device_id = l.device_id
        WHERE ${clauses.join(" AND ")}
        ORDER BY l.timestamp_coleta ASC, l.id ASC
      `)
      .all(...params);

    const validWater = allRows.filter((r) => r.grandeza === "volume_acumulado" && r.qualidade === "valida");
    const validEnergy = allRows.filter((r) => r.grandeza === "consumo_acumulado" && r.qualidade === "valida");

    // RN12: sem leituras válidas -> null (nunca consumo zero falso!)
    const consumoAguaL = computeAccumulatedConsumption(validWater);
    const consumoEnergiaKwh = computeAccumulatedConsumption(validEnergy);

    // RF028 / RN14: EUI e WUI somente quando area_m2 estiver cadastrada
    const euiKwhPorM2 =
      prop.area_m2 && consumoEnergiaKwh !== null ? Number((consumoEnergiaKwh / prop.area_m2).toFixed(4)) : null;
    const wuiLPorM2 =
      prop.area_m2 && consumoAguaL !== null ? Number((consumoAguaL / prop.area_m2).toFixed(4)) : null;

    // RF017 / RN14: consumo por ocupante
    const aguaPorOcupanteL =
      prop.ocupantes > 0 && consumoAguaL !== null ? Number((consumoAguaL / prop.ocupantes).toFixed(4)) : null;
    const energiaPorOcupanteKwh =
      prop.ocupantes > 0 && consumoEnergiaKwh !== null
        ? Number((consumoEnergiaKwh / prop.ocupantes).toFixed(4))
        : null;

    // RF035: percentual de dados de consumo capturados automaticamente
    const consumptionRows = allRows.filter(
      (r) => (r.grandeza === "volume_acumulado" || r.grandeza === "consumo_acumulado") && r.qualidade === "valida"
    );
    const autoCount = consumptionRows.filter((r) => AUTOMATIC_ORIGINS.has(r.origem)).length;
    const percentualCapturaAutomatica =
      consumptionRows.length > 0 ? Number(((autoCount / consumptionRows.length) * 100).toFixed(2)) : null;

    // RN13: cobertura do período e sinalização de consumo parcial
    const validCount = allRows.filter((r) => r.qualidade === "valida").length;
    const invalidCount = allRows.filter((r) => r.qualidade === "invalida").length;
    const unavailableCount = allRows.filter((r) => r.qualidade === "indisponivel").length;

    let coberturaPercentual = null;
    if (period.from && period.to) {
      const durationSec = Math.max(0, (Date.parse(period.to) - Date.parse(period.from)) / 1000);
      const activeSensors = this.db
        .prepare(`
          SELECT COUNT(*) AS total, COALESCE(MIN(d.intervalo_publicacao_s), 5) AS intervalo
          FROM sensores s
          JOIN dispositivos d ON d.device_id = s.device_id
          WHERE d.propriedade_id = ? AND s.ativo = 1
        `)
        .get(propertyId);
      const expected = durationSec > 0 && activeSensors.total > 0
        ? Math.max(1, Math.floor(durationSec / activeSensors.intervalo) * activeSensors.total)
        : 0;
      if (expected > 0) {
        coberturaPercentual = Number(Math.min(100, (validCount / expected) * 100).toFixed(2));
      }
    } else if (allRows.length > 0) {
      coberturaPercentual = Number(((validCount / allRows.length) * 100).toFixed(2));
    }

    const consumoParcial = coberturaPercentual === null ? true : coberturaPercentual < 100;
    const serieDiaria = buildDailyConsumptionSeries(allRows);

    return {
      propriedade: {
        id: prop.id,
        codigo: prop.codigo,
        nome: prop.nome,
        cliente: prop.cliente,
        ocupantes: prop.ocupantes,
        area_m2: prop.area_m2,
        certificacao_alvo: prop.certificacao_alvo,
        meta_agua_mensal_l: prop.meta_agua_mensal_l,
        meta_energia_mensal_kwh: prop.meta_energia_mensal_kwh,
      },
      periodo: {
        from: period.from || null,
        to: period.to || null,
      },
      indicadores_esg: {
        consumo_agua_l: consumoAguaL,
        consumo_energia_kwh: consumoEnergiaKwh,
        eui_kwh_por_m2: euiKwhPorM2,
        wui_l_por_m2: wuiLPorM2,
        agua_por_ocupante_l: aguaPorOcupanteL,
        energia_por_ocupante_kwh: energiaPorOcupanteKwh,
        percentual_captura_automatica: percentualCapturaAutomatica,
      },
      qualidade_dados: {
        total_leituras_periodo: allRows.length,
        validas: validCount,
        invalidas: invalidCount,
        indisponiveis: unavailableCount,
        cobertura_percentual: coberturaPercentual,
        consumo_parcial: consumoParcial,
      },
      serie_diaria: serieDiaria,
    };
  }

  /**
   * Exporta leituras da propriedade em CSV fiel (RF027 / RN21: valor nulo sai vazio, nunca zero).
   *
   * @param {number} propertyId
   * @param {{ from?: string | null, to?: string | null, grandeza?: string | null }} [filters]
   * @returns {string | null}
   */
  exportPropertyReadingsCsv(propertyId, filters = {}) {
    const prop = this.db.prepare("SELECT id FROM propriedades WHERE id = ?").get(propertyId);
    if (!prop) {
      return null;
    }

    const clauses = ["d.propriedade_id = ?"];
    const params = [propertyId];
    if (filters.from) {
      clauses.push("l.timestamp_coleta >= ?");
      params.push(filters.from);
    }
    if (filters.to) {
      clauses.push("l.timestamp_coleta <= ?");
      params.push(filters.to);
    }
    if (filters.grandeza) {
      clauses.push("l.grandeza = ?");
      params.push(filters.grandeza);
    }

    const rows = this.db
      .prepare(`
        SELECT
          p.codigo AS propriedade,
          a.nome AS ativo,
          l.device_id,
          l.sensor_id,
          l.grandeza,
          l.valor,
          l.unidade,
          l.qualidade,
          l.origem,
          l.timestamp_coleta
        FROM leituras l
        JOIN dispositivos d ON d.device_id = l.device_id
        JOIN ativos a ON a.id = d.ativo_id
        JOIN propriedades p ON p.id = d.propriedade_id
        WHERE ${clauses.join(" AND ")}
        ORDER BY COALESCE(l.timestamp_coleta, l.recebido_em) ASC, l.id ASC
      `)
      .all(...params);

    const header = "propriedade,ativo,device_id,sensor_id,grandeza,valor,unidade,qualidade,origem,timestamp_coleta";
    const lines = rows.map((r) =>
      [
        r.propriedade,
        r.ativo,
        r.device_id,
        r.sensor_id,
        r.grandeza,
        r.valor,
        r.unidade,
        r.qualidade,
        r.origem,
        r.timestamp_coleta,
      ]
        .map(csvCell)
        .join(",")
    );

    return [header, ...lines].join("\n") + "\n";
  }
}
