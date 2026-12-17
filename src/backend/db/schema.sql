-- =============================================================================
-- Schema SQL (SQLite 3 — modo WAL + integridade referencial ativa)
-- Plataforma IoT para Gestão de Facilities (Grupo 05 — JLL)
-- Card #160 (SP04-A12-03) | Rastreabilidade: RF007-RF035, RN01-RN27, RNF11-RNF20
-- =============================================================================

PRAGMA foreign_keys = ON;
PRAGMA journal_mode = WAL;

-- 1. Propriedades / Prédios (RF010, RF017, RF028, RN05, RN08, RN14, RN27)
CREATE TABLE IF NOT EXISTS propriedades (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    codigo TEXT NOT NULL UNIQUE,
    nome TEXT NOT NULL,
    cliente TEXT NOT NULL,
    localizacao TEXT NOT NULL,
    ocupantes INTEGER NOT NULL CHECK (ocupantes >= 0),
    area_m2 REAL CHECK (area_m2 IS NULL OR area_m2 > 0),
    horario_ocupacao_inicio TEXT,
    horario_ocupacao_fim TEXT,
    fuso_horario TEXT NOT NULL DEFAULT 'America/Sao_Paulo',
    meta_agua_mensal_l REAL CHECK (meta_agua_mensal_l IS NULL OR meta_agua_mensal_l > 0),
    meta_energia_mensal_kwh REAL CHECK (meta_energia_mensal_kwh IS NULL OR meta_energia_mensal_kwh > 0),
    certificacao_alvo TEXT, -- Ex.: 'LEED O+M', 'AQUA-HQE'
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

-- 2. Ativos monitorados em cada propriedade (RF010, RN05)
CREATE TABLE IF NOT EXISTS ativos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    propriedade_id INTEGER NOT NULL,
    nome TEXT NOT NULL,
    categoria TEXT NOT NULL CHECK (categoria IN ('hidraulica', 'eletrica', 'hvac', 'motor', 'misto')),
    localizacao_interna TEXT,
    ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    FOREIGN KEY (propriedade_id) REFERENCES propriedades(id) ON DELETE RESTRICT
);

-- 3. Dispositivos / Nós IoT (RF011, RF014, RF030, RF043, RN01, RN11)
CREATE TABLE IF NOT EXISTS dispositivos (
    device_id TEXT PRIMARY KEY,
    propriedade_id INTEGER NOT NULL,
    ativo_id INTEGER NOT NULL,
    nome TEXT NOT NULL,
    tipo TEXT NOT NULL DEFAULT 'ESP32-WROOM-32U',
    local_instalacao TEXT,
    instalado_em TEXT,
    versao_firmware TEXT NOT NULL DEFAULT 'v0.4.0',
    url_manual TEXT,
    status_comunicacao TEXT NOT NULL DEFAULT 'offline'
        CHECK (status_comunicacao IN ('online', 'offline', 'sem_comunicacao')),
    intervalo_publicacao_s INTEGER NOT NULL DEFAULT 5
        CHECK (intervalo_publicacao_s BETWEEN 1 AND 60),
    ultimo_contato_em TEXT,
    ultima_leitura_valida_em TEXT,
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    FOREIGN KEY (propriedade_id) REFERENCES propriedades(id) ON DELETE RESTRICT,
    FOREIGN KEY (ativo_id) REFERENCES ativos(id) ON DELETE RESTRICT
);

-- 4. Sensores e grandezas por dispositivo (RF001, RF011, RN01, RN03, RNF14)
-- Modelo normalizado: novos sensores (ex.: S1 BMP280/BME280, S4 HW-072) entram via cadastro sem alterar schema.
CREATE TABLE IF NOT EXISTS sensores (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    device_id TEXT NOT NULL,
    sensor_id TEXT NOT NULL,
    grandeza TEXT NOT NULL,
    unidade TEXT NOT NULL,
    valor_min_valido REAL,
    valor_max_valido REAL,
    ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    UNIQUE (device_id, sensor_id, grandeza),
    FOREIGN KEY (device_id) REFERENCES dispositivos(device_id) ON DELETE RESTRICT
);

-- 5. Leituras de telemetria — série temporal (RF009, RF024, RN02, RN04, RN10, RN12, RN17, RN20, RN22)
CREATE TABLE IF NOT EXISTS leituras (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    device_id TEXT NOT NULL,
    sensor_pk INTEGER NOT NULL,
    sensor_id TEXT NOT NULL,
    grandeza TEXT NOT NULL,
    valor REAL, -- NULL obrigatório quando qualidade != 'valida' (RN12: dado ausente nunca vira zero)
    unidade TEXT NOT NULL,
    timestamp_coleta TEXT, -- ISO-8601 UTC da coleta no nó; NULL permitido apenas se ts_confiavel = 0 (RN02)
    recebido_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    ts_confiavel INTEGER NOT NULL CHECK (ts_confiavel IN (0, 1)),
    qualidade TEXT NOT NULL CHECK (qualidade IN ('valida', 'invalida', 'indisponivel')),
    origem TEXT NOT NULL CHECK (origem IN ('automatica', 'manual', 'importada', 'simulada', 'bancada_fisica')),
    reenviada INTEGER NOT NULL DEFAULT 0 CHECK (reenviada IN (0, 1)),
    CHECK (
        (qualidade = 'valida' AND valor IS NOT NULL)
        OR (qualidade IN ('invalida', 'indisponivel') AND valor IS NULL)
    ),
    FOREIGN KEY (device_id) REFERENCES dispositivos(device_id) ON DELETE RESTRICT,
    FOREIGN KEY (sensor_pk) REFERENCES sensores(id) ON DELETE RESTRICT
);

-- Deduplicação idempotente para QoS 1 e reenvios do cartão MicroSD (RF024, RN17, Seção 3.3.5)
CREATE UNIQUE INDEX IF NOT EXISTS idx_leituras_dedup
    ON leituras (device_id, sensor_id, grandeza, timestamp_coleta)
    WHERE timestamp_coleta IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_leituras_serie_temporal
    ON leituras (device_id, grandeza, timestamp_coleta DESC);

CREATE INDEX IF NOT EXISTS idx_leituras_sensor_tempo
    ON leituras (sensor_pk, timestamp_coleta DESC);

CREATE INDEX IF NOT EXISTS idx_leituras_recebido
    ON leituras (device_id, recebido_em DESC);

-- 6. Auditoria de mensagens rejeitadas na ingestão (RF008, RF023, RN01, RN04)
CREATE TABLE IF NOT EXISTS mensagens_rejeitadas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    topico TEXT,
    device_id_informado TEXT,
    payload_bruto TEXT NOT NULL,
    motivo_rejeicao TEXT NOT NULL,
    recebido_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_mensagens_rejeitadas_tempo
    ON mensagens_rejeitadas (recebido_em DESC);

-- 7. Regras configuráveis de alerta (RF019, RN06, RN07, RN08, RN09)
CREATE TABLE IF NOT EXISTS regras_alerta (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    ativo_id INTEGER NOT NULL,
    sensor_pk INTEGER,
    grandeza TEXT NOT NULL,
    condicao TEXT NOT NULL CHECK (condicao IN ('acima', 'abaixo', 'entre', 'fora_horario')),
    valor_limite REAL NOT NULL,
    valor_limite_max REAL, -- Obrigatório quando condicao = 'entre' (ex.: vazamento lento 0.2 a 3.0 L/min — RN08)
    severidade TEXT NOT NULL CHECK (severidade IN ('atencao', 'critico')),
    leituras_consecutivas INTEGER NOT NULL DEFAULT 3 CHECK (leituras_consecutivas >= 1),
    ativa INTEGER NOT NULL DEFAULT 1 CHECK (ativa IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    CHECK (condicao != 'entre' OR (valor_limite_max IS NOT NULL AND valor_limite_max > valor_limite)),
    FOREIGN KEY (ativo_id) REFERENCES ativos(id) ON DELETE CASCADE,
    FOREIGN KEY (sensor_pk) REFERENCES sensores(id) ON DELETE CASCADE
);

-- 8. Usuários e controle de acesso por perfil e escopo (RF012, RF013, RF029, RN18, RN19, RNF16, RNF17)
CREATE TABLE IF NOT EXISTS usuarios (
    user_id TEXT PRIMARY KEY,
    nome TEXT NOT NULL,
    email TEXT NOT NULL UNIQUE,
    senha_hash TEXT NOT NULL,
    perfil TEXT NOT NULL CHECK (perfil IN ('tecnico', 'gestor', 'analista_sustentabilidade', 'administrador')),
    ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0, 1)),
    created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE TABLE IF NOT EXISTS usuario_escopos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id TEXT NOT NULL,
    propriedade_id INTEGER NOT NULL,
    ativo_id INTEGER, -- NULL = acesso a todos os ativos da propriedade
    FOREIGN KEY (user_id) REFERENCES usuarios(user_id) ON DELETE CASCADE,
    FOREIGN KEY (propriedade_id) REFERENCES propriedades(id) ON DELETE CASCADE,
    FOREIGN KEY (ativo_id) REFERENCES ativos(id) ON DELETE CASCADE
);

-- 8b. Sessões autenticadas com expiração por inatividade (30 min) e revogação imediata (RF012, RNF16, RNF17)
-- Armazena apenas o SHA-256 do token Bearer, nunca o token em texto puro.
CREATE TABLE IF NOT EXISTS sessoes (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    criada_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    ultimo_uso_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    expira_em TEXT NOT NULL,
    revogada INTEGER NOT NULL DEFAULT 0 CHECK (revogada IN (0, 1)),
    FOREIGN KEY (user_id) REFERENCES usuarios(user_id) ON DELETE CASCADE
);

CREATE INDEX IF NOT EXISTS idx_sessoes_user
    ON sessoes (user_id, revogada);

-- 9. Alertas ativos e histórico (RF020, RF021, RF022, RF031, RF043, RN07, RN11, RN15, RN16)
CREATE TABLE IF NOT EXISTS alertas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    regra_id INTEGER,
    propriedade_id INTEGER NOT NULL,
    ativo_id INTEGER NOT NULL,
    device_id TEXT NOT NULL,
    sensor_pk INTEGER,
    tipo TEXT NOT NULL CHECK (tipo IN ('limite', 'sem_comunicacao')),
    severidade TEXT NOT NULL CHECK (severidade IN ('atencao', 'critico')),
    status TEXT NOT NULL DEFAULT 'ativo' CHECK (status IN ('ativo', 'ciente', 'encerrado')),
    valor_lido REAL,
    valor_limite REAL,
    mensagem TEXT NOT NULL,
    tecnico_atribuido_id TEXT, -- Técnico notificado/responsável pelo atendimento (libera acesso ao prédio enquanto aberto)
    codigo_chamado_jll TEXT,   -- Referência opcional ao chamado/OS externo da JLL (RN16)
    aberto_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    ciente_por_user_id TEXT,
    ciente_em TEXT,
    encerrado_em TEXT,
    FOREIGN KEY (regra_id) REFERENCES regras_alerta(id) ON DELETE SET NULL,
    FOREIGN KEY (propriedade_id) REFERENCES propriedades(id) ON DELETE RESTRICT,
    FOREIGN KEY (ativo_id) REFERENCES ativos(id) ON DELETE RESTRICT,
    FOREIGN KEY (device_id) REFERENCES dispositivos(device_id) ON DELETE RESTRICT,
    FOREIGN KEY (sensor_pk) REFERENCES sensores(id) ON DELETE SET NULL,
    FOREIGN KEY (tecnico_atribuido_id) REFERENCES usuarios(user_id) ON DELETE SET NULL,
    FOREIGN KEY (ciente_por_user_id) REFERENCES usuarios(user_id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_alertas_status_tempo
    ON alertas (status, propriedade_id, aberto_em DESC);

CREATE INDEX IF NOT EXISTS idx_alertas_tecnico
    ON alertas (tecnico_atribuido_id, status, propriedade_id);

-- 10. Comandos remotos enviados aos dispositivos (RF030, RF031, RN16)
CREATE TABLE IF NOT EXISTS comandos_dispositivo (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    device_id TEXT NOT NULL,
    user_id TEXT,
    comando TEXT NOT NULL CHECK (comando IN ('intervalo_publicacao', 'ciencia_alerta')),
    payload_json TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'publicado', 'confirmado', 'erro')),
    criado_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    publicado_em TEXT,
    FOREIGN KEY (device_id) REFERENCES dispositivos(device_id) ON DELETE RESTRICT,
    FOREIGN KEY (user_id) REFERENCES usuarios(user_id) ON DELETE SET NULL
);

CREATE INDEX IF NOT EXISTS idx_comandos_device_tempo
    ON comandos_dispositivo (device_id, criado_em DESC);

-- 11. Registro transversal de eventos relevantes (RF023, RN11, RN18)
CREATE TABLE IF NOT EXISTS eventos_sistema (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    tipo TEXT NOT NULL CHECK (tipo IN (
        'alerta_gerado',
        'alerta_ciencia',
        'alerta_encerrado',
        'mensagem_rejeitada',
        'sem_comunicacao',
        'acesso_negado',
        'comando_enviado',
        'status_dispositivo'
    )),
    origem TEXT NOT NULL,
    referencia_id TEXT,
    detalhes_json TEXT NOT NULL,
    ocorrido_em TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now'))
);

CREATE INDEX IF NOT EXISTS idx_eventos_tipo_tempo
    ON eventos_sistema (tipo, ocorrido_em DESC);

-- 12. Perfis e planta de andares/ambientes/sensores das propriedades (RF010, RF011, RN05 — Card #227)
CREATE TABLE IF NOT EXISTS propriedade_perfis (
    propriedade_id INTEGER PRIMARY KEY,
    perfil_json TEXT NOT NULL,
    updated_by_user_id TEXT,
    updated_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
    FOREIGN KEY (propriedade_id) REFERENCES propriedades(id) ON DELETE CASCADE,
    FOREIGN KEY (updated_by_user_id) REFERENCES usuarios(user_id) ON DELETE SET NULL
);
