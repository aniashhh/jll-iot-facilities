-- =============================================================================
-- Seed inicial do protótipo físico (Grupo 05 — JLL)
-- Idempotente (INSERT OR IGNORE): pode ser executado múltiplas vezes sem duplicar.
-- Inclui os 7 canais da Sprint 3 + S1 (BMP280/BME280: temperatura/umidade) e S4 (HW-072: vibração em pulsos/s)
-- e as 3 personas oficiais (Hank Almeida, Beatriz Nogueira, Alice Fritz) + Admin.
-- =============================================================================

INSERT OR IGNORE INTO propriedades (
    id, codigo, nome, cliente, localizacao, ocupantes, area_m2,
    horario_ocupacao_inicio, horario_ocupacao_fim, fuso_horario,
    meta_agua_mensal_l, meta_energia_mensal_kwh, certificacao_alvo
) VALUES (
    1,
    'prop-01',
    'Edifício Piloto Bancada G05',
    'JLL',
    'São Paulo - SP (Bancada Inteli)',
    120,
    2500.0,
    '07:00',
    '20:00',
    'America/Sao_Paulo',
    150000.0,
    18000.0,
    'LEED O+M'
);

INSERT OR IGNORE INTO ativos (
    id, propriedade_id, nome, categoria, localizacao_interna, ativo
) VALUES (
    1,
    1,
    'Casa de Máquinas / Quadro Bancada G05',
    'misto',
    'Subsolo 1 — Bancada Experimental',
    1
);

INSERT OR IGNORE INTO dispositivos (
    device_id, propriedade_id, ativo_id, nome, tipo,
    local_instalacao, instalado_em, versao_firmware, url_manual,
    status_comunicacao, intervalo_publicacao_s
) VALUES (
    'ESP32-T26-G05',
    1,
    1,
    'Nó de Monitoramento G05',
    'ESP32-WROOM-32U',
    'Bancada Experimental — Subsolo 1 (Quadro Elétrico + Tubulação 1/2")',
    '2026-11-24T12:00:00Z',
    'v0.4.0',
    'document/TemplateManual.md',
    'offline',
    5
);

-- Sensores / grandezas cadastrados para o nó ESP32-T26-G05 (Quadro 3 + RN03)
INSERT OR IGNORE INTO sensores (device_id, sensor_id, grandeza, unidade, valor_min_valido, valor_max_valido) VALUES
    ('ESP32-T26-G05', 'S3',    'vazao',             'L/min',   0.0,   60.0),
    ('ESP32-T26-G05', 'S3',    'volume_acumulado',  'L',       0.0,   NULL),
    ('ESP32-T26-G05', 'S2',    'corrente',          'A',       0.0,   30.0),
    ('ESP32-T26-G05', 'S5',    'tensao',            'V',      80.0,  260.0),
    ('ESP32-T26-G05', 'S2+S5', 'potencia_aparente', 'VA',      0.0, 7800.0),
    ('ESP32-T26-G05', 'S2+S5', 'consumo_acumulado', 'kWh',     0.0,   NULL),
    ('ESP32-T26-G05', 'U1',    'rssi',              'dBm',  -120.0,    0.0),
    -- Novos sensores da Sprint 4 (#158, #159, #164) alinhados à bancada física (BMP280 + HW-072):
    ('ESP32-T26-G05', 'S1',    'temperatura',       '°C',       -40.0,   85.0),
    ('ESP32-T26-G05', 'S1',    'umidade',           '%',          0.0,  100.0),
    ('ESP32-T26-G05', 'S4',    'vibracao',          'pulsos/s',   0.0, 2000.0);

-- Migração idempotente caso exista um banco local criado antes da troca GY-521 (m/s²) -> HW-072 (pulsos/s)
UPDATE sensores
SET unidade = 'pulsos/s', valor_max_valido = 2000.0
WHERE device_id = 'ESP32-T26-G05'
  AND sensor_id = 'S4'
  AND grandeza = 'vibracao'
  AND unidade = 'm/s²';

-- Regras padrão de referência (RN08 água, RN09 energia, RN24 Wi-Fi — RN06: temperatura/vibração configuráveis pelo gerente)
-- RN08: 0,2 <= vazão < 3,0 L/min -> atenção (vazamento lento); 3,0..18,0 -> uso normal; > 18,0 -> crítico
INSERT OR IGNORE INTO regras_alerta (id, ativo_id, sensor_pk, grandeza, condicao, valor_limite, valor_limite_max, severidade, leituras_consecutivas, ativa)
SELECT 1, 1, id, 'vazao', 'entre', 0.2, 3.0, 'atencao', 3, 1 FROM sensores WHERE device_id = 'ESP32-T26-G05' AND grandeza = 'vazao';

INSERT OR IGNORE INTO regras_alerta (id, ativo_id, sensor_pk, grandeza, condicao, valor_limite, valor_limite_max, severidade, leituras_consecutivas, ativa)
SELECT 2, 1, id, 'vazao', 'acima', 18.0, NULL, 'critico', 1, 1 FROM sensores WHERE device_id = 'ESP32-T26-G05' AND grandeza = 'vazao';

INSERT OR IGNORE INTO regras_alerta (id, ativo_id, sensor_pk, grandeza, condicao, valor_limite, valor_limite_max, severidade, leituras_consecutivas, ativa)
SELECT 3, 1, id, 'corrente', 'acima', 16.0, NULL, 'atencao', 3, 1 FROM sensores WHERE device_id = 'ESP32-T26-G05' AND grandeza = 'corrente';

INSERT OR IGNORE INTO regras_alerta (id, ativo_id, sensor_pk, grandeza, condicao, valor_limite, valor_limite_max, severidade, leituras_consecutivas, ativa)
SELECT 4, 1, id, 'corrente', 'acima', 20.0, NULL, 'critico', 1, 1 FROM sensores WHERE device_id = 'ESP32-T26-G05' AND grandeza = 'corrente';

INSERT OR IGNORE INTO regras_alerta (id, ativo_id, sensor_pk, grandeza, condicao, valor_limite, valor_limite_max, severidade, leituras_consecutivas, ativa)
SELECT 5, 1, id, 'rssi', 'abaixo', -67.0, NULL, 'atencao', 3, 1 FROM sensores WHERE device_id = 'ESP32-T26-G05' AND grandeza = 'rssi';

INSERT OR IGNORE INTO regras_alerta (id, ativo_id, sensor_pk, grandeza, condicao, valor_limite, valor_limite_max, severidade, leituras_consecutivas, ativa)
SELECT 6, 1, id, 'rssi', 'abaixo', -85.0, NULL, 'critico', 1, 1 FROM sensores WHERE device_id = 'ESP32-T26-G05' AND grandeza = 'rssi';

-- Personas oficiais (Seção 3.2.1) + Administrador (hashes substituídos por scrypt+sal no bootstrap de connection.js)
INSERT OR IGNORE INTO usuarios (user_id, nome, email, senha_hash, perfil, ativo) VALUES
    ('hank.almeida',     'Hank Almeida',     'hank.almeida@jll.local',     'placeholder-definir-hash-scrypt', 'tecnico',                   1),
    ('beatriz.nogueira', 'Beatriz Nogueira', 'beatriz.nogueira@jll.local', 'placeholder-definir-hash-scrypt', 'gestor',                    1),
    ('alice.fritz',      'Alice Fritz',      'alice.fritz@jll.local',      'placeholder-definir-hash-scrypt', 'analista_sustentabilidade', 1),
    ('admin.g05',        'Administrador G5', 'admin.g05@jll.local',        'placeholder-definir-hash-scrypt', 'administrador',             1);

INSERT OR IGNORE INTO usuario_escopos (id, user_id, propriedade_id, ativo_id) VALUES
    (1, 'hank.almeida',     1, 1),
    (2, 'beatriz.nogueira', 1, NULL),
    (3, 'alice.fritz',      1, NULL),
    (4, 'admin.g05',        1, NULL);
