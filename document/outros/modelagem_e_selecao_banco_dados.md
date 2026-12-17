# Planejamento, Seleção e Modelagem de Banco de Dados — Plataforma IoT JLL (Grupo 05)

**Card de referência:** `#160` (`SP04-A12-03`)  
**Responsável:** Guilherme Beltrame Munhoz (`@guilherme.munhoz`)  
**Revisor:** Pedro Lucas Lopes Cavalcante Melo (`@pedro.melo`)  
**Sprint:** Sprint 04  
**Rastreabilidade:** `RF007`, `RF008`, `RF009`, `RF010`, `RF011`, `RF012`, `RF013`, `RF014`, `RF015`, `RF019`, `RF020`, `RF021`, `RF023`, `RF024`, `RF030`, `RF031`, `RF043` · `RN01` a `RN27` · `RNF09`, `RNF11`, `RNF12`, `RNF13`, `RNF15`, `RNF18`, `RNF19`, `RNF20`.

---

## 1. Desacoplamento entre Backend/Banco e Atualização do Firmware/MQTT (`#158`, `#159`, `#164`)

O desenvolvimento da estrutura do backend e da modelagem do banco de dados **não depende da finalização física do firmware nem da atualização do MQTT** pelo responsável de hardware (`#158`, `#159`, `#164`). Esse desacoplamento é garantido por duas decisões arquiteturais consolidadas desde a Sprint 3 (Seção `3.3.5` de `document/documentacao.md`):

1. **Contrato de mensagens estável e extensível por `grandeza` (`RN04`):** toda leitura chega no tópico `jll/{propriedade}/{device_id}/{grandeza}` contendo `device_id`, `sensor_id`, `grandeza`, `valor` (`number` ou `null`), `unidade`, `timestamp` (ISO-8601 UTC ou `null`), `ts_confiavel`, `qualidade` (`valida`, `invalida`, `indisponivel`), `origem` (`automatica`, `manual`, `importada`, `simulada`, `bancada_fisica`) e `reenviada`.
2. **Modelagem relacional orientada a sensores/grandezas (sem colunas fixas por sensor):** cada medição é gravada como linha na tabela `leituras` vinculada ao catálogo `sensores(device_id, sensor_id, grandeza, unidade)`. Assim, os sensores físicos da Sprint 4 — **BMP280/BME280 (`S1`)** e **HW-072 (`S4`)** — integrados via MQTT (`#164`/`#165`) são absorvidos pelo banco e pelo backend **sem alterar o schema** (`RNF14`).

O Quadro 1 resume o contrato de `sensor_id`, `grandeza` e `unidade` cadastrado no `seed.sql` em consonância com a montagem física da Sprint 4 (`#158`, `#159`, `#164`) e a `RN03`.

<div align="center">
<sup>Quadro 1 — Contrato de sensores e grandezas suportados pelo backend na Sprint 04</sup>
</div>

| `sensor_id` | Componente na bancada física | `grandeza` (último nível do tópico) | `unidade` (`RN03`) | Situação |
| :---: | :--- | :--- | :---: | :--- |
| `S1` | `GY-BME/BMP280` (chip físico `BMP280`, I²C `0x76`) | `temperatura` | `°C` | Ativo na Sprint 4 (`#158`/`#159`/`#164`/`#165`) |
| `S1` | `GY-BME/BMP280` *(suporte pronto se trocar para `BME280`)* | `umidade` | `%` | Cadastrado no catálogo (`indisponivel` no `BMP280` — `RN12`) |
| `S4` | `HW-072` (vibração digital, `GPIO 27`, `3,3 V`) | `vibracao` | `pulsos/s` | Ativo na Sprint 4 (`#158`/`#159`/`#164`/`#165`) |
| `S3` | `YF-S201` | `vazao` / `volume_acumulado` | `L/min` / `L` | Ativo desde a Sprint 3 |
| `S2` | `SCT-013-030` | `corrente` | `A` | Ativo desde a Sprint 3 |
| `S5` | `ZMPT101B` / `LM358` | `tensao` | `V` | Ativo desde a Sprint 3 (`null` sem AC) |
| `S2+S5` | Cálculo composto (`RF036`) | `potencia_aparente` / `consumo_acumulado` | `VA` / `kWh` | Ativo desde a Sprint 3 |
| `U1` | `ESP32-WROOM-32U` | `rssi` | `dBm` | Ativo desde a Sprint 3 (`RN24`) |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

> A substituição do sensor de vibração originalmente planejado (`GY-521` em `m/s²`) pelo módulo físico da bancada (`HW-072` em `pulsos/s`) comprovou na prática a extensibilidade da `RNF14`: bastou atualizar o cadastro do sensor `S4` em `src/backend/db/seed.sql` (com migração idempotente para bancos locais já existentes), sem nenhuma alteração no schema SQL ou no código de ingestão.

---

## 2. Seleção e Justificativa do Banco de Dados

O domínio da plataforma IoT para a JLL combina duas exigências técnicas:

- **Integridade relacional e transacional forte:** hierarquia obrigatória `propriedade → ativo → dispositivo → sensor` (`RN01`, `RN05`), imutabilidade de `device_id` após vinculação (`RF011`), perfis e escopos de usuário (`RF012`, `RF013`, `RN18`, `RN19`), regras configuráveis (`RF019`, `RN06`), ciclo de vida de alertas (`RN15`, `RN16`) e auditoria (`RF023`).
- **Ingestão contínua e consultas temporais:** armazenamento fiel de leituras datadas em UTC, inclusive `valor = NULL` para leituras indisponíveis/inválidas (`RF009`, `RN12`), deduplicação de reenvios (`RF024`, `RN17`) e gráficos de 24 h em `p95 < 5 s` (`RNF11`).

O Quadro 2 apresenta a avaliação comparativa entre os cinco SGBDs considerados para a plataforma.

<div align="center">
<sup>Quadro 2 — Matriz comparativa dos bancos de dados avaliados para a Sprint 04 e evolução</sup>
</div>

| Critério | **SQLite 3 (modo WAL)** *(Escolhido — Protótipo Sprint 04)* | **PostgreSQL / Supabase (+ TimescaleDB)** *(Evolução alvo de produção)* | **InfluxDB** | **MongoDB** | **MySQL / MariaDB** |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Integridade referencial (`RN01`, `RN05`)** | Nativa (`PRAGMA foreign_keys = ON`), ACID completo e `CHECK` constraints | Nativa, ACID completo, tipos fortes (`TIMESTAMPTZ`, `JSONB`) | Fraca para cadastros relacionais e RBAC | Manual na aplicação (sem FKs nativas) | Nativa, ACID completo |
| **Agilidade e viabilidade na Sprint 04** | **Máxima:** embutido no Node.js (`node:sqlite`), zero Docker/cloud, bootstrap em < 1 s e custo R$ 0 | Média: exige provisionar conta/instância na nuvem, string TLS e dependência de rede | Baixa: exige **2 bancos** (InfluxDB + relacional) | Média: exige instância Atlas/Docker e validação manual de vínculos | Média: exige servidor/container dedicado |
| **Concorrência de leitura e escrita (`RNF11`, `RNF18`, `RNF20`)** | Modo **WAL** permite múltiplos leitores simultâneos enquanto 1 escritor grava (atende com folga o nó de bancada e até ~20 msg/s em 1 instância) | Multi-escritor concorrente real em nuvem (escala horizontal e 10+ usuários remotos simultâneos) | Alta taxa de escrita em série temporal | Boa concorrência, porém maior overhead em séries densas | Boa concorrência relacional |
| **Retenção 6 meses em escala (`RNF19`)** | Adequado ao protótipo/bancada; em 20 nós × 6 meses (~311M linhas) exige migração | Excelente com hypertables, compressão (~85–90%) e `retention_policy` | Excelente com retenção nativa | Moderada (maior consumo de disco) | Requer particionamento manual |
| **Veredito** | **Escolhido para o protótipo da Sprint 04** | **Caminho natural de migração em produção** | Descartado | Descartado | Descartado |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

### 2.1. Justificativa da escolha do SQLite 3 (modo WAL) e estratégia de evolução

Optou-se pelo **SQLite 3 em modo WAL (*Write-Ahead Logging*)** com integridade referencial obrigatória (`PRAGMA foreign_keys = ON`) como banco de dados oficial do protótipo da Sprint 04 pelos seguintes motivos técnicos:

1. **Conformidade integral com os requisitos funcionais e regras de negócio:** suporta transações ACID, chaves estrangeiras rígidas (`RN01`, `RN05`), `CHECK` constraints garantindo `RN12` (dado indisponível/inválido sempre `NULL`, nunca `0`), índice único parcial para deduplicação de reenvios (`RF024`, `RN17`) e SQL padrão completo para séries temporais, médias, cobertura (`RN13`) e alertas (`RF015`–`RF023`).
2. **Desempenho em bancada com modo WAL:** diferente do modo *rollback journal* padrão, o modo **WAL** permite que o serviço de ingestão MQTT grave continuamente enquanto múltiplos clientes do dashboard consultam séries temporais sem bloqueio mútuo, mantendo respostas em milissegundos (`RNF11`).
3. **Agilidade operacional e reprodutibilidade (`RNF12`, `RNF13`):** roda nativamente via `node:sqlite` (Node.js `>= 22.5`), sem exigir instalação de containers Docker, contas de nuvem adicionais ou credenciais externas na bancada de avaliação, reduzindo risco de falha de demonstração por bloqueio de rede e mantendo custo zero de banco no protótipo.
4. **Limitações reconhecidas e caminho limpo de migração (`RNF18`, `RNF19`, `RNF20`):** o SQLite opera em arquivo único local com um escritor por vez, não sendo indicado para armazenamento distribuído de 6 meses com 20 nós em produção (~311 milhões de registros). Para preservar a evolução arquitetural sem retrabalho, toda a camada de acesso foi isolada em repositórios (`src/backend/src/repositories/`) utilizando SQL ANSI padrão, permitindo migrar diretamente para **PostgreSQL + TimescaleDB (ex.: Supabase ou Cloud SQL)** em ambiente produtivo.

---

## 3. Projeção de Volumetria e Retenção (`RNF18` e `RNF19`)

O Quadro 3 projeta o volume de linhas e espaço em disco para três cenários operacionais, considerando aproximadamente 100 bytes úteis por leitura (~150 bytes com índices em SQLite/PostgreSQL padrão e ~20 bytes com compressão colunar em TimescaleDB na evolução produtiva).

<div align="center">
<sup>Quadro 3 — Projeção de volumetria de leituras e armazenamento</sup>
</div>

| Cenário | Nós | Leituras / nó a cada 5 s | Taxa agregada | Leituras / dia | Leituras / 30 dias | Leituras / 6 meses (180 dias) | Disco estimado (SQLite WAL) | Evolução (Postgres + TimescaleDB) |
| :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **Bancada / Protótipo Sprint 04** | 1 | 10 grandezas | 2 msg/s | 172.800 | ~5,18 milhões | ~31,1 milhões | ~25 MB/dia (~780 MB/mês) | ~0,6 GB (6 meses) |
| **MVP Piloto (`RNF18`)** | 20 | 5 sensores | 20 msg/s | 1.728.000 | ~51,8 milhões | ~311 milhões | ~45–55 GB *(recomenda migrar)* | ~5–8 GB (6 meses) |
| **Piloto Expandido** | 20 | 10 grandezas | 40 msg/s | 3.456.000 | ~103,7 milhões | ~622 milhões | ~90–110 GB *(migração obrigatória)* | ~10–16 GB (6 meses) |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

Para o escopo do protótipo da Sprint 04 (1 nó físico em bancada durante ensaios e demonstrações), o SQLite WAL opera com ampla folga de espaço (alguns megabytes por dia de teste) e latência de escrita inferior a 1 ms.

---

## 4. Diagrama Entidade-Relacionamento (DER)

A Figura 1 apresenta o modelo entidade-relacionamento implementado em `src/backend/db/schema.sql`, contemplando as 13 tabelas relacionais do sistema.

<div align="center">
<sup>Figura 1 — Diagrama Entidade-Relacionamento (DER) do banco de dados SQLite da Plataforma IoT G05</sup>
</div>

```mermaid
erDiagram
    PROPRIEDADES ||--o{ ATIVOS : "possui"
    PROPRIEDADES ||--o{ DISPOSITIVOS : "abriga"
    ATIVOS ||--o{ DISPOSITIVOS : "monitorado_por"
    DISPOSITIVOS ||--o{ SENSORES : "contem"
    DISPOSITIVOS ||--o{ LEITURAS : "emite"
    SENSORES ||--o{ LEITURAS : "origina"
    ATIVOS ||--o{ REGRAS_ALERTA : "possui"
    SENSORES ||--o{ REGRAS_ALERTA : "avaliado_por"
    REGRAS_ALERTA ||--o{ ALERTAS : "dispara"
    PROPRIEDADES ||--o{ ALERTAS : "contexto"
    ATIVOS ||--o{ ALERTAS : "afetado"
    DISPOSITIVOS ||--o{ ALERTAS : "origem"
    SENSORES ||--o{ ALERTAS : "sensor_origem"
    USUARIOS ||--o{ USUARIO_ESCOPOS : "tem_acesso"
    USUARIOS ||--o{ SESSOES : "autentica_com"
    PROPRIEDADES ||--o{ USUARIO_ESCOPOS : "escopo_propriedade"
    ATIVOS ||--o{ USUARIO_ESCOPOS : "escopo_ativo"
    USUARIOS ||--o{ ALERTAS : "atendido_por_ou_ciencia"
    DISPOSITIVOS ||--o{ COMANDOS_DISPOSITIVO : "recebe"
    USUARIOS ||--o{ COMANDOS_DISPOSITIVO : "envia"

    PROPRIEDADES {
        integer id PK
        text codigo UK
        text nome
        text cliente
        text localizacao
        integer ocupantes
        real area_m2
        text horario_ocupacao_inicio
        text horario_ocupacao_fim
        text fuso_horario
        real meta_agua_mensal_l
        real meta_energia_mensal_kwh
        text certificacao_alvo
    }

    ATIVOS {
        integer id PK
        integer propriedade_id FK
        text nome
        text categoria
        text localizacao_interna
        integer ativo
    }

    DISPOSITIVOS {
        text device_id PK
        integer propriedade_id FK
        integer ativo_id FK
        text nome
        text tipo
        text local_instalacao
        text instalado_em
        text versao_firmware
        text url_manual
        text status_comunicacao
        integer intervalo_publicacao_s
        text ultimo_contato_em
        text ultima_leitura_valida_em
    }

    SENSORES {
        integer id PK
        text device_id FK
        text sensor_id
        text grandeza
        text unidade
        real valor_min_valido
        real valor_max_valido
        integer ativo
    }

    LEITURAS {
        integer id PK
        text device_id FK
        integer sensor_pk FK
        text sensor_id
        text grandeza
        real valor "NULL se indisponivel/invalida (RN12)"
        text unidade
        text timestamp_coleta "UTC ISO-8601 ou NULL"
        text recebido_em
        integer ts_confiavel
        text qualidade "valida|invalida|indisponivel"
        text origem "automatica|manual|importada|simulada|bancada_fisica"
        integer reenviada
    }

    MENSAGENS_REJEITADAS {
        integer id PK
        text topico
        text device_id_informado
        text payload_bruto
        text motivo_rejeicao
        text recebido_em
    }

    REGRAS_ALERTA {
        integer id PK
        integer ativo_id FK
        integer sensor_pk FK
        text grandeza
        text condicao "acima|abaixo|entre|fora_horario"
        real valor_limite
        real valor_limite_max "obrigatorio para condicao entre"
        text severidade "atencao|critico"
        integer leituras_consecutivas
        integer ativa
    }

    ALERTAS {
        integer id PK
        integer regra_id FK
        integer propriedade_id FK
        integer ativo_id FK
        text device_id FK
        integer sensor_pk FK
        text tipo "limite|sem_comunicacao"
        text severidade "atencao|critico"
        text status "ativo|ciente|encerrado"
        real valor_lido
        real valor_limite
        text mensagem
        text tecnico_atribuido_id FK
        text codigo_chamado_jll
        text aberto_em
        text ciente_por_user_id FK
        text ciente_em
        text encerrado_em
    }

    USUARIOS {
        text user_id PK
        text nome
        text email UK
        text senha_hash
        text perfil "tecnico|gestor|analista_sustentabilidade|administrador"
        integer ativo
    }

    USUARIO_ESCOPOS {
        integer id PK
        text user_id FK
        integer propriedade_id FK
        integer ativo_id FK
    }

    SESSOES {
        text token_hash PK
        text user_id FK
        text criada_em
        text ultimo_uso_em
        text expira_em
        integer revogada
    }

    COMANDOS_DISPOSITIVO {
        integer id PK
        text device_id FK
        text user_id FK
        text comando "intervalo_publicacao|ciencia_alerta"
        text payload_json
        text status "pendente|publicado|confirmado|erro"
        text criado_em
        text publicado_em
    }

    EVENTOS_SISTEMA {
        integer id PK
        text tipo
        text origem
        text referencia_id
        text detalhes_json
        text ocorrido_em
    }
```

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

---

## 5. Estrutura de Dados, Índices e Rastreabilidade

O Quadro 4 detalha o papel de cada tabela implementada em `src/backend/db/schema.sql` e sua rastreabilidade direta com os requisitos funcionais, regras de negócio e requisitos não funcionais da documentação principal.

<div align="center">
<sup>Quadro 4 — Dicionário resumido das tabelas e rastreabilidade com RFs, RNs e RNFs</sup>
</div>

| Tabela | Papel na Plataforma | Requisitos / Regras Atendidas |
| :--- | :--- | :--- |
| `propriedades` | Cadastro de edifícios/clientes da JLL, ocupantes, área (EUI/WUI), janela de ocupação, metas mensais de água/energia e certificação alvo (`LEED`) | `RF010`, `RF017`, `RF028`, `RN05`, `RN08`, `RN14`, `RN27` |
| `ativos` | Equipamentos ou sistemas monitorados em cada propriedade (bombas, quadros, HVAC) | `RF010`, `RN05` |
| `dispositivos` | Nós IoT físicos (`device_id` único e imutável), vínculo com propriedade/ativo, dados de instalação/manual (`local_instalacao`, `versao_firmware`, `url_manual`), status e intervalo (`1–60 s`) | `RF011`, `RF014`, `RF030`, `RF043`, `RN01`, `RN11`, `RN19` |
| `sensores` | Catálogo de grandezas por dispositivo (`sensor_id`, `grandeza`, `unidade` e faixa válida), permitindo novos sensores sem alterar o schema | `RF001`, `RF011`, `RN01`, `RN03`, `RN06`, `RNF14` |
| `leituras` | Série temporal imutável com `CHECK` garantindo `valor IS NULL` para `invalida`/`indisponivel` (`RN12`), `ts_confiavel`, `origem` e `reenviada` | `RF002`, `RF003`, `RF009`, `RF015`, `RF016`, `RF024`, `RF027`, `RF032`, `RF033`, `RN02`, `RN04`, `RN10`, `RN12`, `RN17`, `RN20`, `RN21`, `RN22`, `RNF19` |
| `mensagens_rejeitadas` | Auditoria de mensagens malformadas, fora de contrato ou de dispositivos não cadastrados, preservando payload bruto e motivo | `RF008`, `RF023`, `RN01`, `RN04` |
| `regras_alerta` | Limites configuráveis por ativo/sensor e severidade (`atencao`/`critico`), nunca fixados no código | `RF019`, `RN06`, `RN07`, `RN08`, `RN09` |
| `alertas` | Ciclo de vida completo (`ativo → ciente → encerrado`) com `ciente_por_user_id`, `ciente_em` e preservação histórica | `RF020`, `RF021`, `RF022`, `RF031`, `RF034`, `RF043`, `RN07`, `RN11`, `RN15`, `RN16` |
| `usuarios` e `usuario_escopos` | Autenticação (`senha_hash` em `scrypt` + sal), perfis (`tecnico`, `gestor`, `analista_sustentabilidade`, `administrador`), desativação imediata (`ativo = 0`) e escopo N:N por prédio/ativo (LGPD) | `RF012`, `RF013`, `RF029`, `RN18`, `RN19`, `RNF16`, `RNF17` |
| `sessoes` | Sessões Bearer persistidas apenas pelo SHA-256 do token, com expiração deslizante de 30 min sem uso e revogação imediata | `RF012`, `RF029`, `RN19`, `RNF16`, `RNF17` |
| `comandos_dispositivo` | Histórico/fila de comandos remotos (`intervalo_publicacao` e `ciencia_alerta`) publicados em `.../cmd` | `RF030`, `RF031`, `RN16` |
| `eventos_sistema` | Registro consultável transversal de eventos relevantes (alertas, rejeições, quedas, comandos e acessos negados) | `RF023`, `RN11`, `RN18` |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

### Índices estratégicos aplicados (`RNF11`, `RNF18`, `RNF20`)

1. **`idx_leituras_dedup` (UNIQUE parcial):** `(device_id, sensor_id, grandeza, timestamp_coleta) WHERE timestamp_coleta IS NOT NULL` — garante idempotência no reenvio de QoS 1 e do buffer do cartão SD (`RF024`, `RN17`).
2. **`idx_leituras_serie_temporal`:** `(device_id, grandeza, timestamp_coleta DESC)` — acelera a consulta de último valor (`RF014`) e gráficos de série temporal de 24 h (`RF015`, `RNF11 < 5 s`).
3. **`idx_leituras_sensor_tempo`:** `(sensor_pk, timestamp_coleta DESC)` — acelera consolidação por sensor e cálculo de cobertura (`RN13`).
4. **`idx_alertas_status_tempo`:** `(status, propriedade_id, aberto_em DESC)` — acelera listagem de alertas ativos por escopo (`RF021`, `RF022`).
5. **`idx_eventos_tipo_tempo`:** `(tipo, ocorrido_em DESC)` — acelera a auditoria operacional (`RF023`).
