# Guia da API REST, Segurança/RBAC, Controle de Fluxo e Integração Front ↔ Back (Grupo 05)

**Cards de referência:** `#161` (`SP04-A12-04`), `#165` (`SP04-A12-08`) e `#227` (`SP05-N06`)  
**Responsável:** Guilherme Beltrame Munhoz (`@guilherme.munhoz`)  
**Revisores:** Pedro Lucas Lopes Cavalcante Melo (`@pedro.melo`) e Enzo Bezerra (`@enzo.bezerra`)  
**Consumidores diretos:** `@arthur.ventura`, `@enzo.bezerra`, `@lucas.cunha` e integração do perfil/sustentabilidade (`#209`).  
**Rastreabilidade:** `RF008`, `RF009`, `RF012`, `RF013`, `RF014`, `RF015`, `RF020`, `RF021`, `RF022`, `RF023`, `RF029`, `RF030`, `RF031` · `RN01`–`RN19`, `RN22`, `RN24` · `RNF11`, `RNF12`, `RNF13`, `RNF15`, `RNF16`, `RNF17`, `RNF20`.

---

## 1. Pré-requisitos e Passo a Passo para Subir e Validar 100% do Backend + Banco

Requisito único: **Node.js `>= 22.5`** (sem dependências externas obrigatórias — utiliza `node:http`, `node:sqlite`, `node:crypto` e `node:test` nativos).

### Passo 1 — Configurar variáveis de ambiente (`RNF12`)
```bash
cd src/backend
cp .env.example .env
```
> No `.env`, defina localmente `SEED_DEFAULT_PASSWORD` (usada no bootstrap para gerar hashes `scrypt` + sal dos usuários de seed) e `INGEST_API_KEY` (chave técnica exclusiva da ingestão HTTP, separada de logins de usuário — `RN19`). **Nunca commite o `.env`.**

### Passo 2 — Inicializar o banco SQLite WAL (14 tabelas + seed com senhas em `scrypt` + sal)
```bash
npm run db:init
```
Saída esperada:
```text
Dispositivos cadastrados: 1 | Sensores: 10 | Regras padrão: 6 | Usuários: 4
```

### Passo 3 — Validar 100% da integridade física e referencial do banco SQLite WAL
```bash
npm run db:verify
```
Confirma `Modo de journal: wal`, `Foreign Keys ativas: true`, `Busy timeout (ms): 5000`, `PRAGMA integrity_check: ok`, `Violações de FK: 0` e contagem das **14 tabelas** (incluindo `propriedade_perfis`).

### Passo 4 — Rodar toda a suíte de testes automatizados (38 testes)
```bash
npm test
```
A suíte valida 7 camadas:
1. `tests/persistence.test.js` — contrato JSON (`RN02`–`RN04`, `RN12`), deduplicação (`RF024`), auditoria de rejeições (`RF008`), ciclo de alertas (`RN15`/`RN16`) e `/health`.
2. `tests/database_validation.test.js` — validação física do SQLite WAL em disco: modo `wal`, `busy_timeout = 5000`, 13 tabelas, 9 índices, hashes `scrypt` com sal no seed, constraints SQL (`FOREIGN KEY`, `CHECK`, `UNIQUE`), leitura concorrente em WAL e durabilidade após fechar/reabrir.
3. `tests/api.test.js` — testes HTTP ponta a ponta autenticados cobrindo endpoints REST, filtros históricos, motor de regras de alerta (incluindo faixa fechada `entre` de vazamento lento `0,2..3,0 L/min` sem disparar na faixa normal `3,0..18,0 L/min`), comandos remotos e stream SSE (`GET /api/stream`).
4. `tests/profiles_and_properties.test.js` — gestão multi-prédio, edição modular de propriedades e regras (incluindo `condicao: 'entre'` + `valor_limite_max`), relatório ESG/LEED + exportação CSV fiel (`RN21`) e modelo de acesso do técnico (escopo fixo `∪` chamados abertos).
5. `tests/security_and_flow.test.js` — `scrypt` com sal aleatório (`RNF16`), expiração de sessão após 30 min sem uso (`RNF16`), revogação imediata ao desativar usuário (`RF029`/`RNF17`), RBAC + isolamento por escopo de propriedade/ativo (`RF013`/`RN18`), validação de formato de `user_id` compatível com o firmware (`/^[a-z0-9._-]{1,32}$/`), filtro por prédio/perfil no SSE, separação de credenciais `X-Ingest-Key` vs. usuário (`RN19`), auditoria `acesso_negado` (`RF023`/`RNF16`), Rate Limiting (`429 Too Many Requests` + `Retry-After`) e limite/heartbeat do SSE (`503` + `: ping`).
6. `tests/mqtt_integration.test.js` — cliente OASIS MQTT 3.1.1 nativo sobre TCP e **TLS 1.2+ (`mqtts://`)** com validação estrita de CA (`RNF15`), autenticação dedicada (`RN19`), assinatura `jll/#` (QoS 1), ingestão real de `BMP280` (`°C`), `HW-072` (`pulsos/s`) e LWT `online`/`offline`, despacho de comandos (`intervalo_publicacao` e `ciencia_alerta` inclusive via `POST /api/alerts/:id/ack`) em `.../cmd` com QoS 1, auditoria de mensagens inválidas, anti-flood por `device_id`, reconexão automática e watchdog ativo de `sem_comunicacao` (`RF043`/`RN11`).
7. `tests/security_config.test.js` — senha de seed obrigatória no `.env` (`RNF12`), lista de origens do CORS (preflight, respostas e SSE) e HTTPS nativo com TLS 1.2+ (`RNF15`).

### Passo 5 — Subir o servidor localmente
```bash
npm start
```
Servidor disponível em **`http://127.0.0.1:3001`**.

---

## 2. Segurança, Autenticação (RBAC + Escopo) e Controle de Fluxo

### 2.1. Autenticação e Sessões (`RF012`, `RF013`, `RF029`, `RN18`, `RN19`, `RNF16`, `RNF17`)
- **Senhas seguras (`RNF16`):** armazenadas exclusivamente em hash **`scrypt`** com sal aleatório de 16 bytes por usuário (`scrypt$<salt>$<hash>`) e verificadas com `crypto.timingSafeEqual`.
- **Sessão Bearer com expiração por inatividade (30 min — `RNF16`):** `POST /api/auth/login` retorna `access_token` (256 bits aleatórios). No banco (`tabela sessoes`), persiste-se apenas o **SHA-256** do token. Cada chamada válida renova a janela deslizante de 30 min; após 30 min sem uso, a sessão expira automaticamente (`401`).
- **Revogação imediata (`RF029`, `RNF17`):** desativar um usuário (`PATCH /api/users/:userId` com `{"ativo": false}`) revoga todas as sessões ativas em milissegundos (muito abaixo da meta de 1 min).
- **Separação de credenciais (`RN19`):** a ingestão técnica HTTP usa `X-Ingest-Key` (que **não** dá acesso às rotas de usuário), enquanto usuários autenticam por `Authorization: Bearer <token>` (e no `EventSource` SSE via `?token=<token>`).
- **Auditoria total (`RF023`, `RNF16`):** 100% das tentativas sem autenticação (`401`) ou fora do perfil/escopo (`403`) são bloqueadas e gravadas em `eventos_sistema` (`tipo = 'acesso_negado'`).
- **Identificador `user_id` compatível com o firmware ESP32:** tanto no cadastro (`POST /api/users`) quanto na ciência de alerta (`POST /api/devices/:id/commands` / `POST /api/alerts/:id/ack`), o `user_id` aceita exclusivamente letras minúsculas, números, ponto (`.`), underline (`_`) e traço (`-`), com no máximo 32 caracteres (`/^[a-z0-9._-]{1,32}$/`), evitando rejeição de comandos pela placa física.
- **Cabeçalhos de segurança HTTP:** todas as respostas incluem `X-Content-Type-Options: nosniff`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer` e `Cache-Control: no-store`.

#### Usuários padrão do seed (bancada local)
Todos iniciam com a senha configurada em `SEED_DEFAULT_PASSWORD` no `.env` (obrigatória; o código não tem senha padrão):

| `user_id` | E-mail | Perfil (`RF013`) | Escopo inicial (`RN18`) | Visão / Permissões |
| :--- | :--- | :---: | :--- | :--- |
| `hank.almeida` | `hank.almeida@jll.local` | `tecnico` | Escopo fixo em `prop-01` (`ativo_id = 1`) **+** prédios com chamado/alerta aberto para ele | Acessa continuamente seus equipamentos/prédios de escopo fixo (inclusive após encerramento de alertas) e recebe acesso temporário a outros prédios enquanto tiver chamado aberto (`GET /api/alerts` → **"Ver dados do prédio"** em `GET /api/properties/:id`, com ativos, nós, sensores, leituras e manual) |
| `beatriz.nogueira` | `beatriz.nogueira@jll.local` | `gestor` | Toda a `prop-01` *(suporta N prédios)* | Seleciona prédios, analisa gráficos/relatórios e **edita** prédio, metas, regras de limite e intervalo MQTT |
| `alice.fritz` | `alice.fritz@jll.local` | `analista_sustentabilidade` | Toda a `prop-01` *(suporta N prédios)* | Seleciona prédios, consulta relatórios ESG/LEED (EUI, WUI, cobertura) e exporta CSV (somente leitura) |
| `admin.g05` | `admin.g05@jll.local` | `administrador` | Acesso global | Tudo acima + gestão de usuários (`RF029`) |

### 2.2. Controle de Fluxo HTTP e SSE (Rate Limiting + Heartbeat)

O Quadro 1 define os limites padrão (todos ajustáveis via `.env`) aplicados para evitar saturação do servidor por loops no frontend, abusos ou conexões zumbis.

<div align="center">
<sup>Quadro 1 — Limites de controle de fluxo HTTP e SSE configurados na PoC</sup>
</div>

| Camada / Categoria | Limite padrão | Comportamento ao exceder | Cabeçalhos retornados |
| :--- | :--- | :--- | :--- |
| **Leitura (`GET`)** | `120 req/min` por IP | `429 Too Many Requests` | `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`, `Retry-After` |
| **Escrita / Comandos (`POST`, `PUT`, `PATCH`)** | `30 req/min` por IP | `429 Too Many Requests` | `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`, `Retry-After` |
| **Login (`POST /api/auth/login`)** | `10 req/min` por IP | `429 Too Many Requests` (proteção contra força bruta) | `X-RateLimit-Limit`, `X-RateLimit-Remaining`, `X-RateLimit-Reset`, `Retry-After` |
| **Tamanho de payload JSON** | `64 KB` por requisição | `413 Payload Too Large` | — |
| **Limite de linhas por consulta** | `1.000` (`/readings`) · `500` (`/events`, `/rejected-messages`) | `400 Bad Request` (se `limit > 1000` em `/readings`) | — |
| **Conexões SSE simultâneas (`/api/stream`)** | `50` clientes (5× acima da `RNF20`) | `503 Service Unavailable` | — |
| **Heartbeat SSE** | `: ping <ISO-UTC>` a cada `25 s` | Mantém conexão viva e descarta sockets mortos automaticamente | `Cache-Control: no-cache, no-transform` |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

---

## 3. Mapa Completo de Endpoints e Matriz RBAC

O Quadro 2 lista todas as rotas da API (módulos por recurso em `src/backend/src/http/routes/`), perfis autorizados e códigos HTTP. As rotas `/api/properties/:id/...` aceitam tanto o ID numérico (ex.: `1`) quanto o código/slug da propriedade (ex.: `prop-01`).

<div align="center">
<sup>Quadro 2 — Endpoints disponíveis na API do Backend e permissões por perfil (Cards #161 e #227)</sup>
</div>

| Método | Rota | Acesso / Perfis (`RN18`/`RN19`) | Finalidade | Códigos HTTP |
| :---: | :--- | :--- | :--- | :--- |
| `GET` | `/health` | Público | Saúde do serviço, SQLite WAL, dispositivos, alertas ativos e métricas SSE | `200`, `429` |
| `POST` | `/api/auth/login` | Público (rate limit `10/min`) | Autentica usuário (`user_id`/`email` + `senha`) e emite token Bearer (30 min) | `200`, `400`, `401`, `429` |
| `POST` | `/api/auth/logout` | Autenticado | Revoga imediatamente a sessão atual | `200`, `401` |
| `GET` | `/api/auth/me` | Autenticado | Retorna usuário logado, perfil, escopos e nova expiração da sessão | `200`, `401` |
| `GET` | `/api/users` | `administrador` | Lista usuários cadastrados e escopos (nunca retorna `senha_hash`) | `200`, `401`, `403` |
| `POST` | `/api/users` | `administrador` | Cadastra usuário com senha em `scrypt` + sal (`RF029`) | `201`, `401`, `403`, `409`, `422` |
| `PATCH` | `/api/users/:userId` | `administrador` | Altera perfil/escopos ou desativa usuário revogando sessões (`RF029`/`RNF17`) | `200`, `401`, `403`, `404`, `422` |
| `GET` | `/api/properties` | Todos os perfis (filtrado por escopo) | Seletor de prédios do usuário (1 ou N prédios) com contadores | `200`, `401` |
| `GET` | `/api/properties/:id` | Todos no escopo do prédio | Detalhes do prédio + ativos, nós (instalação/manual) e regras | `200`, `401`, `403`, `404` |
| `PATCH` | `/api/properties/:id` | `gestor`, `administrador` (no escopo) | Edição modular do prédio (ocupantes, área, horários, metas, certificação alvo — sincroniza com `/profile`) | `200`, `400`, `401`, `403`, `404`, `422` |
| `GET` | `/api/properties/:id/profile` | Todos no escopo do prédio | Retorna perfil/planta persistida (`propriedade`, `andares`, `sensores`) sempre sincronizada com a tabela `propriedades` (`RF010`/`RF011`) | `200`, `401`, `403`, `404` |
| `PUT` | `/api/properties/:id/profile` | `gestor`, `administrador` (no escopo) | Valida e persiste perfil/planta de andares, ambientes e sensores em `propriedade_perfis`, sincronizando `nome`, `cliente`, `localizacao` e `ocupantes` em `propriedades` | `200`, `400`, `401`, `403`, `404`, `422` |
| `GET` | `/api/properties/:id/rules` | Todos no escopo do prédio | Lista regras/limitações configuradas nos ativos do prédio | `200`, `401`, `403`, `404` |
| `POST` | `/api/properties/:id/rules` | `gestor`, `administrador` (no escopo) | Cria nova regra de limite/alerta (`acima`, `abaixo`, `entre` com `valor_limite_max`, `fora_horario` — `RF019`/`RN06`) | `201`, `401`, `403`, `404`, `422` |
| `PATCH` | `/api/rules/:ruleId` | `gestor`, `administrador` (no escopo) | Edita limite, `valor_limite_max`, severidade ou ativa/desativa regra (`RF019`/`RN06`) | `200`, `401`, `403`, `404`, `422` |
| `GET` | `/api/properties/:id/sustainability` | `analista_sustentabilidade`, `gestor`, `administrador` | Relatório ESG/LEED por período (`?from=&to=`): consumo, EUI, WUI, cobertura, % automático e `serie_diaria` (`RN12`: dia com `< 2` leituras retorna `null`) | `200`, `400`, `401`, `403`, `404` |
| `GET` | `/api/properties/:id/export.csv` | `analista_sustentabilidade`, `gestor`, `administrador` | Exportação CSV fiel (`RF027`/`RN21`: nulo vira vazio, nunca 0) | `200`, `401`, `403`, `404` |
| `GET` | `/api/db/status` | `gestor`, `administrador` | Diagnóstico completo do SQLite WAL (`PRAGMAs` + contagem das 14 tabelas) | `200`, `401`, `403` |
| `GET` | `/api/stream` | Autenticado (Header ou `?token=`) | Stream SSE filtrado por prédio e perfil (`telemetry`, `alert`, `device_status`, `command`, `: ping`) | `200`, `401`, `503` |
| `GET` | `/api/devices` | Autenticado (filtrado por escopo) | Lista nós do escopo do usuário com situação efetiva (`RN11`) | `200`, `401` |
| `GET` | `/api/devices/:deviceId` | Autenticado (escopo verificado) | Detalhe do nó + sensores cadastrados (`RF011`) | `200`, `401`, `403`, `404` |
| `GET` | `/api/devices/:deviceId/latest` | Autenticado (escopo verificado) | Última leitura por grandeza (`RF014`, `RN12`) | `200`, `401`, `403`, `404` |
| `GET` | `/api/devices/:deviceId/readings` | Autenticado (escopo verificado) | Série temporal filtrável (`grandeza`, `from`, `to`, `qualidade`, `origem`, `limit`) | `200`, `400`, `401`, `403`, `404` |
| `POST` | `/api/telemetry` | `X-Ingest-Key` ou `administrador` | Ingestão HTTP de leitura JSON (testes de bancada/simulação — `RN19`) | `201`, `200`, `401`, `403`, `422` |
| `PATCH` | `/api/devices/:deviceId/status` | `X-Ingest-Key` ou `administrador` | Atualiza status (`online`, `offline`, `sem_comunicacao`) | `200`, `401`, `403`, `404`, `422` |
| `GET` | `/api/alerts` | Autenticado (técnico vê os atribuídos a ele; demais por escopo) | Lista alertas ativos e histórico (`?status=ativo\|ciente\|encerrado&deviceId=&propriedadeId=`) | `200`, `400`, `401` |
| `PATCH` | `/api/alerts/:alertId/assign` | `gestor`, `administrador` (no escopo) | Atribui técnico (`tecnico_atribuido_id`) e código de OS externo (`codigo_chamado_jll`) liberando o prédio ao técnico | `200`, `401`, `403`, `404`, `422` |
| `POST` | `/api/alerts/:alertId/ack` | `tecnico` (atribuído) ou `administrador` | Registra ciência usando a identidade do token autenticado (`RF031`/`RN16`) | `200`, `401`, `403`, `404` |
| `GET` | `/api/devices/:deviceId/commands` | Autenticado (escopo verificado) | Histórico de comandos enviados ao nó | `200`, `401`, `403`, `404` |
| `POST` | `/api/devices/:deviceId/commands` | `intervalo_publicacao`: `gestor`/`admin`; `ciencia_alerta`: `tecnico`/`admin` | Envia comando remoto validado (`RF030`: 1..60 s; `RF031`: ciência) | `201`, `401`, `403`, `404`, `422` |
| `GET` | `/api/events` | `gestor`, `administrador` | Log de eventos (`alerta_gerado`, `acesso_negado`, `mensagem_rejeitada`, etc.) | `200`, `401`, `403` |
| `GET` | `/api/rejected-messages` | `gestor`, `administrador` | Auditoria de mensagens rejeitadas na ingestão (`RF008`) | `200`, `401`, `403` |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>

---

## 4. Passo a Passo para Conectar o Frontend ao Backend (`@enzo.bezerra` e `@arthur.ventura`)

### 4.1. Fluxo de login e chamadas autenticadas (JavaScript pronto)
```js
const API_BASE_URL = "http://127.0.0.1:3001";
const DEVICE_ID = "ESP32-T26-G05";

// 1) Login (ex.: 'hank.almeida', 'beatriz.nogueira' ou 'admin.g05')
async function login(userId, senha) {
  const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user_id: userId, senha }),
  });
  if (!res.ok) throw new Error((await res.json()).error);
  const data = await res.json();
  sessionStorage.setItem("g05_token", data.access_token);
  return data;
}

function authHeaders() {
  const token = sessionStorage.getItem("g05_token");
  return {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`,
  };
}

// 2) Últimas leituras + status do nó (RF014)
const latestRes = await fetch(`${API_BASE_URL}/api/devices/${DEVICE_ID}/latest`, {
  headers: authHeaders(),
});
const { device, readings } = await latestRes.json();

// 3) Série temporal para gráfico (RF015 — RN12: null vira lacuna, nunca 0!)
const histRes = await fetch(
  `${API_BASE_URL}/api/devices/${DEVICE_ID}/readings?grandeza=vazao&limit=40`,
  { headers: authHeaders() }
);
const { readings: series } = await histRes.json();

// 4) Alertas ativos + ciência pelo técnico (RF021 / RF031)
const alertsRes = await fetch(`${API_BASE_URL}/api/alerts?status=ativo`, {
  headers: authHeaders(),
});
const { alerts } = await alertsRes.json();

async function acknowledgeAlert(alertId) {
  const res = await fetch(`${API_BASE_URL}/api/alerts/${alertId}/ack`, {
    method: "POST",
    headers: authHeaders(),
  });
  if (!res.ok) throw new Error((await res.json()).error);
  return res.json();
}

// 5) Alterar intervalo de publicação (gestor/administrador — RF030)
async function setPublishInterval(seconds) {
  const res = await fetch(`${API_BASE_URL}/api/devices/${DEVICE_ID}/commands`, {
    method: "POST",
    headers: authHeaders(),
    body: JSON.stringify({ comando: "intervalo_publicacao", valor: Number(seconds) }),
  });
  if (!res.ok) throw new Error((await res.json()).error);
  return res.json();
}
```

### 4.2. Tempo real via SSE autenticado (`EventSource`)
Como `EventSource` no navegador não aceita cabeçalho `Authorization` customizado, o backend aceita `?token=<access_token>` exclusivamente na rota `/api/stream`. Cada evento publicado é filtrado em tempo real pelo escopo de prédio/ativo e perfil do usuário conectado (`RN18`), encerrando o stream imediatamente caso o usuário seja desativado (`RNF17`) e omitindo eventos `command` para `analista_sustentabilidade`:

```js
const token = sessionStorage.getItem("g05_token");
const stream = new EventSource(`${API_BASE_URL}/api/stream?token=${encodeURIComponent(token)}`);

stream.addEventListener("telemetry", (event) => {
  const reading = JSON.parse(event.data);
  // Atualiza card e gráfico sem recarregar a página (RF014)
});

stream.addEventListener("alert", (event) => {
  const payload = JSON.parse(event.data);
  // Atualiza painel de alertas (action: 'created' | 'acknowledged' | 'closed')
});

stream.addEventListener("device_status", (event) => {
  const { device_id, status } = JSON.parse(event.data);
  // Atualiza badge online / offline / sem_comunicacao
});
```

> **Tratamento de `401` e `429` no Frontend:** ao receber `401` (sessão expirada após 30 min sem uso ou revogada), limpar `sessionStorage` e redirecionar para a tela de login; ao receber `429`, respeitar o cabeçalho `Retry-After` sem entrar em loop de tentativas.

### 4.3. Como simular dados agora mesmo via `curl` (sem depender do ESP32/MQTT)
Com `npm start` rodando e usando a `INGEST_API_KEY` configurada no seu `.env`:

```bash
INGEST_KEY="trocar-chave-ingestao-bancada-g05"

# 1) Temperatura (S1 - BMP280/BME280)
curl -X POST http://127.0.0.1:3001/api/telemetry \
  -H "Content-Type: application/json" \
  -H "X-Ingest-Key: $INGEST_KEY" \
  -d '{"device_id":"ESP32-T26-G05","sensor_id":"S1","grandeza":"temperatura","valor":27.6,"unidade":"°C","timestamp":"2026-12-01T10:00:00Z","ts_confiavel":true,"qualidade":"valida","origem":"bancada_fisica"}'

# 2) Vibração (S4 - HW-072 em pulsos/s)
curl -X POST http://127.0.0.1:3001/api/telemetry \
  -H "Content-Type: application/json" \
  -H "X-Ingest-Key: $INGEST_KEY" \
  -d '{"device_id":"ESP32-T26-G05","sensor_id":"S4","grandeza":"vibracao","valor":3.2,"unidade":"pulsos/s","timestamp":"2026-12-01T10:00:00Z","ts_confiavel":true,"qualidade":"valida","origem":"bancada_fisica"}'

# 3) Disparar alerta CRÍTICO de vazão (> 18 L/min — RN08)
curl -X POST http://127.0.0.1:3001/api/telemetry \
  -H "Content-Type: application/json" \
  -H "X-Ingest-Key: $INGEST_KEY" \
  -d '{"device_id":"ESP32-T26-G05","sensor_id":"S3","grandeza":"vazao","valor":22.5,"unidade":"L/min","timestamp":"2026-11-26T10:00:05Z","ts_confiavel":true,"qualidade":"valida","origem":"bancada_fisica"}'

# 4) Fazer login como técnico e consultar os alertas ativos
TOKEN=$(curl -s -X POST http://127.0.0.1:3001/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"user_id":"hank.almeida","senha":"trocar-senha-local-g05"}' | node -e "console.log(JSON.parse(require('fs').readFileSync(0,'utf8')).access_token)")

curl -H "Authorization: Bearer $TOKEN" http://127.0.0.1:3001/api/alerts?status=ativo
```

### 4.4. Integração MQTT TLS com o EMQX Cloud (`#165`)
Com `MQTT_BROKER_URL`, `MQTT_USERNAME` e `MQTT_PASSWORD` preenchidos no `src/backend/.env` (credenciais próprias do backend — `RN19`):
1. Ao rodar `npm start`, o [`MqttClient`](../../src/backend/src/services/mqttClient.js) abre sessão OASIS MQTT 3.1.1 sobre **TLS 1.2+ (`mqtts://<host>:8883`)** com SNI e validação estrita de CA (`RNF15`), reconectando automaticamente com backoff exponencial em caso de queda.
2. A [`MqttBridge`](../../src/backend/src/services/mqttBridge.js) assina `jll/#` (QoS 1) e processa automaticamente:
   - `jll/{prop}/{device_id}/status` (`online` / `offline` via Last Will) → atualiza `dispositivos.status_comunicacao` e emite `device_status` no SSE;
   - `jll/{prop}/{device_id}/{grandeza}` (JSON `RN04`, incluindo `temperatura` em `°C` do `BMP280` e `vibracao` em `pulsos/s` do `HW-072`) → valida, persiste no SQLite WAL, avalia regras de alerta e emite `telemetry`/`alert` filtrados por prédio/perfil no SSE;
   - Comandos enviados via `POST /api/devices/:id/commands` (e ciência via `POST /api/alerts/:id/ack`) → publicados em `jll/{prop}/{device_id}/cmd` com **QoS 1** (`retain = false`), chegando diretamente ao ESP32.
3. O status operacional da conexão MQTT (sem expor usuário/senha) fica visível em `GET /health` (`campo mqtt`).
4. **Contingência de rede (firewall Inteli):** caso a porta `8883` seja bloqueada pela rede Wi-Fi local, utilize hotspot 4G/5G no ESP32 e na máquina do backend ou configure um broker Mosquitto local (`mqtt://127.0.0.1:1883`) como plano B.

### 4.5. Perfil/Planta do Prédio e Sustentabilidade Real (`#227` e `#209`)
As rotas de propriedade aceitam tanto o ID numérico (`1`) quanto o código/slug (`prop-01`):

```js
// 1) Consultar perfil/planta do prédio (qualquer perfil no escopo; retorna bloco `propriedade` sincronizado)
const perfilRes = await fetch(`${API_BASE_URL}/api/properties/prop-01/profile`, {
  headers: authHeaders(),
});
const { persisted, profile } = await perfilRes.json();

// 2) Salvar alterações na planta de andares, ambientes e sensores (somente gestor ou administrador)
const salvarRes = await fetch(`${API_BASE_URL}/api/properties/prop-01/profile`, {
  method: "PUT",
  headers: authHeaders(),
  body: JSON.stringify(profile), // também aceita { profile }
});
const { profile: salvo } = await salvarRes.json();

// 3) Consultar relatório de sustentabilidade com série diária real (analista, gestor ou administrador)
const esgRes = await fetch(
  `${API_BASE_URL}/api/properties/prop-01/sustainability?from=2026-12-01T00:00:00Z&to=2026-12-15T23:59:59Z`,
  { headers: authHeaders() }
);
const { propriedade, indicadores_esg, qualidade_dados, serie_diaria } = await esgRes.json();
```

> **Consistência bidirecional:** `PUT /api/properties/:id/profile` atualiza `nome`, `cliente`, `localizacao` e `ocupantes` na tabela `propriedades`, e `GET /api/properties/:id/profile` sempre hidrata o bloco `propriedade` a partir da tabela `propriedades`, garantindo que alterações feitas via `PATCH /api/properties/:id` reflitam imediatamente tanto na planta quanto nos relatórios ESG.

---

## 5. Cobertura Atual na PoC vs. Itens Planejados para Próximas Etapas

O Quadro 3 registra de forma transparente o que já está implementado e validado nos cards do backend (`#160`, `#161` e `#165`) e o que permanece mapeado para evolução em produção.

<div align="center">
<sup>Quadro 3 — Escopo coberto na PoC (#160/#161/#165) versus evoluções planejadas para Produção</sup>
</div>

| Item de Arquitetura / Segurança | Status Atual (`#160` + `#161` + `#165`) | Etapa de Conclusão / Observação |
| :--- | :--- | :--- |
| **Autenticação `scrypt` + sal, sessão 30 min, revogação imediata e RBAC/escopo** | **Implementado e validado** (`tests/security_and_flow.test.js`) | Integrado ao Frontend (`#168`) |
| **Rate Limiting HTTP (`read`/`write`/`auth`) + cabeçalhos de segurança** | **Implementado e validado** (`429`, `Retry-After`, `X-RateLimit-*`) | Em produção com múltiplas instâncias, migrar store em memória para Redis |
| **SSE filtrado por prédio/perfil com limite de conexões (`50`) e heartbeat (`: ping` 25 s)** | **Implementado e validado** (`503`, `: ping` e isolamento RBAC) | Integrado ao Frontend (`#168` / `RF014`) |
| **SQLite WAL com `busy_timeout = 5000 ms` e `synchronous = NORMAL`** | **Implementado e validado** (`tests/database_validation.test.js`) | Em produção (`RNF18`/`RNF19`: 20+ nós, 6 meses), migrar repositórios para PostgreSQL + TimescaleDB |
| **Cliente MQTT 3.1.1 TLS 1.2+ (`EMQX Cloud 8883`), LWT, comandos QoS 1 e anti-flood por `device_id`** | **Implementado e validado (`#165`)** (`tests/mqtt_integration.test.js`) | Pronto para demonstração ponta a ponta (`#169` / `#167`) |
| **Watchdog ativo de `sem_comunicacao` (`RF043`/`RN11`)** | **Implementado e validado (`#165`)** (`communicationWatchdog.js`) | Detecta silêncio `> 3× intervalo`, abre alerta único (`RN15`) e encerra ao retomar leitura |
| **Benchmark de carga (`RNF11`, `RNF18`, `RNF20`: 20 msg/s + 10 clientes)** | **Previsto** | **Sprint 5** (teste de estresse com múltiplos nós simulados) |
| **HTTPS / TLS 1.2+ na borda HTTP (`RNF15`)** | **Implementado e validado** (`tests/security_config.test.js`): HTTPS nativo com `HTTPS_KEY_PATH` e `HTTPS_CERT_PATH`; sem eles, HTTP local em `127.0.0.1:3001` | **Deploy/Produção:** certificado emitido por autoridade certificadora, no próprio servidor ou em reverse proxy (Nginx/Caddy/Cloud) |

<div align="center">
<sup>Fonte: Material produzido pelos autores (2026).</sup>
</div>
