# Backend — Plataforma IoT para Gestão de Facilities (Grupo 05 / JLL)

Backend modular em Node.js com persistência em **SQLite 3 (modo WAL + `busy_timeout`)**, **cliente MQTT 3.1.1 nativo sobre TLS 1.2+ (`EMQX Cloud`)**, **watchdog ativo de `sem_comunicacao` (`RF043`/`RN11`)**, **autenticação `scrypt` + sessões com expiração de 30 min e RBAC por escopo**, **Rate Limiting HTTP + SSE filtrado com heartbeat**, motor de regras de alerta e API REST completa — entregue nos **Cards `#160`, `#161` e `#165`**.

- **Seleção e modelagem do banco (DER + volumetria + rastreabilidade):** [`document/outros/modelagem_e_selecao_banco_dados.md`](../../document/outros/modelagem_e_selecao_banco_dados.md)
- **Guia completo da API, MQTT TLS, segurança/RBAC, rate limiting e integração Front ↔ Back:** [`document/outros/guia_api_integracao_front_back.md`](../../document/outros/guia_api_integracao_front_back.md)

## Estrutura de pastas

```text
src/backend/
├── .env.example                       # Variáveis de ambiente sem credenciais (RNF12)
├── package.json                       # Scripts npm (start, db:init, db:verify, test)
├── README.md                          # Este guia
├── db/
│   ├── schema.sql                     # DDL completo SQLite 3 (13 tabelas, WAL + FKs)
│   └── seed.sql                       # Seed idempotente do nó ESP32-T26-G05 (10 sensores: BMP280/HW-072, 6 regras, 4 usuários)
├── src/
│   ├── config/env.js                  # Carregamento seguro de configuração (.env)
│   ├── db/
│   │   ├── connection.js              # Conexão SQLite WAL (busy_timeout=5s) + hashes scrypt no seed
│   │   ├── init.js                    # Script CLI de inicialização do banco local
│   │   └── verify.js                  # Script CLI de verificação de integridade (PRAGMAs + 13 tabelas)
│   ├── security/
│   │   ├── password.js                # Hash scrypt + sal aleatório, timingSafeEqual e SHA-256 de tokens (RNF16)
│   │   └── rateLimiter.js             # Rate limiting HTTP por IP e categoria (read / write / auth -> 429)
│   ├── validators/
│   │   ├── telemetryValidator.js      # Validação de payload JSON de telemetria (RF008, RN02-RN04, RN12)
│   │   └── commandValidator.js        # Validação de comandos (RF030, RF031), user_id da placa e query params (RF015)
│   ├── repositories/
│   │   ├── telemetryRepository.js     # Ingestão, histórico, status RN11, auditoria e integridade do banco
│   │   ├── alertRepository.js         # Ciclo de vida de alertas (ativo -> ciente -> encerrado)
│   │   ├── commandRepository.js       # Persistência e histórico de comandos remotos
│   │   ├── propertyRepository.js      # Seletor de prédios, edição modular, regras e relatórios ESG/LEED + CSV
│   │   └── authRepository.js          # Login, sessões 30 min, revogação imediata, RBAC/escopo e gestão de usuários
│   ├── services/
│   │   ├── alertRuleEngine.js         # Avaliação automática de regras (RF020, RN07-RN09, RN15)
│   │   ├── realtimeHub.js             # Broadcast SSE filtrado por prédio/perfil (teto 50 clientes, : ping 25 s)
│   │   ├── mqttClient.js              # Cliente OASIS MQTT 3.1.1 nativo sobre TLS 1.2+ (SNI, QoS 1, reconexão)
│   │   ├── mqttBridge.js              # Ponte jll/# (telemetria + LWT status + anti-flood + envio .../cmd QoS 1)
│   │   └── communicationWatchdog.js   # Watchdog ativo RN11/RF043 (> 3x intervalo -> sem_comunicacao + alerta)
│   ├── http/
│   │   └── router.js                  # 29 endpoints REST/SSE + auth/RBAC + rate limiting + headers de segurança
│   └── server.js                      # Entrypoint HTTP + SSE + MQTT TLS + Watchdog com DI (RNF13)
└── tests/
    ├── persistence.test.js            # Testes unitários de validação, repositórios e /health
    ├── database_validation.test.js    # Validação física do SQLite WAL (PRAGMAs, FKs, CHECKs, scrypt, durabilidade)
    ├── security_config.test.js        # Testes de senha de seed obrigatória, lista de origens CORS e HTTPS nativo
    ├── api.test.js                    # Testes de integração HTTP ponta a ponta autenticados (REST + SSE)
    ├── security_and_flow.test.js      # Testes de scrypt, timeout 30 min, revogação, RBAC/SSE, user_id, 429 e 503/ping
    ├── profiles_and_properties.test.js # Testes multi-prédio dos perfis Gerente, Analista ESG/LEED e Técnico
    └── mqtt_integration.test.js       # Testes wire-level MQTT 3.1.1 + TLS 1.2+, LWT, comandos QoS 1, throttle e watchdog
```

## Execução e validação local

Requisito: **Node.js `>= 22.13`** (zero dependências externas obrigatórias).

```bash
cd src/backend
cp .env.example .env
# Troque SEED_DEFAULT_PASSWORD por uma senha própria (obrigatória para criar o banco)
# Preencha MQTT_BROKER_URL, MQTT_USERNAME e MQTT_PASSWORD com as credenciais do backend no EMQX Cloud (RN19)
npm run db:init
npm run db:verify
npm test
npm start
```

> **Conexão MQTT TLS (`RNF15`):** o cliente conecta automaticamente em `mqtts://<host>:8883` com TLS 1.2+, SNI e reconexão exponencial assim que `MQTT_BROKER_URL` real está preenchida no `.env`. Caso o firewall da rede local bloqueie a porta `8883`, utilize hotspot 4G/5G ou um broker local (`mqtt://127.0.0.1:1883`) como plano B.

## Segurança: senha inicial, CORS e HTTPS

**Senha inicial (`SEED_DEFAULT_PASSWORD`).** O código não tem senha padrão. Se a variável estiver vazia na criação do banco, `npm run db:init`, `npm run db:verify` e `npm start` param com a mensagem `SEED_DEFAULT_PASSWORD não configurada`. Preencha o `.env` e execute de novo. Depois que os usuários são criados, trocar a variável não muda as senhas já gravadas.

**CORS (`CORS_ORIGIN`).** Por padrão, só o frontend local (`http://localhost:5173`) pode chamar a API pelo navegador. Para liberar outros endereços, separe-os por vírgula:

```env
CORS_ORIGIN=http://localhost:5173,https://painel.exemplo.com.br
```

O endereço precisa ser igual ao da barra do navegador: `http://127.0.0.1:5173` e `http://localhost:5173` são origens diferentes.

### HTTPS com certificado local (`RNF15`)

O servidor usa HTTPS (TLS 1.2 ou superior) quando `HTTPS_KEY_PATH` e `HTTPS_CERT_PATH` estão preenchidos. Com os dois vazios, usa HTTP. Se só um estiver preenchido, ou se o arquivo não existir, o servidor não inicia.

1. Em `src/backend`, gere a chave e o certificado. No Windows, use o Git Bash, que já traz o `openssl`:

   ```bash
   mkdir -p certs
   MSYS_NO_PATHCONV=1 openssl req -x509 -newkey rsa:2048 -nodes -days 365 \
     -keyout certs/localhost.key -out certs/localhost.crt \
     -subj "/CN=localhost" -addext "subjectAltName=DNS:localhost,IP:127.0.0.1"
   ```

   A pasta `certs/` está no `.gitignore`. Nunca versione a chave privada.
2. No `.env` do backend, preencha os caminhos, que são relativos a `src/backend`:

   ```env
   HTTPS_KEY_PATH=./certs/localhost.key
   HTTPS_CERT_PATH=./certs/localhost.crt
   ```

3. Execute `npm start`. O terminal deve mostrar `Backend G05 ativo em https://127.0.0.1:3001`.
4. Abra `https://127.0.0.1:3001/health` no navegador e aceite o aviso de segurança. O aviso aparece porque o certificado é autoassinado; sem esse passo, o navegador bloqueia as chamadas do painel.
5. No `.env` do frontend, use `VITE_API_URL=https://127.0.0.1:3001` e reinicie o `npm run dev`.

O certificado autoassinado serve só para desenvolvimento. Na implantação, use um certificado emitido por uma autoridade certificadora.
