import test from "node:test";
import assert from "node:assert/strict";
import { openDatabase } from "../src/db/connection.js";
import { hashPassword, verifyPassword } from "../src/security/password.js";
import { createAppServer } from "../src/server.js";

const TEST_PASS = "SecTest@2026";
const TEST_INGEST_KEY = "chave-ingestao-exclusiva-rn19";

async function bootServer(overrides = {}) {
  let fakeNow = overrides.startNow ?? Date.parse("2026-11-26T10:00:00Z");
  const db = openDatabase(":memory:", {
    seed: true,
    seedDefaultPassword: TEST_PASS,
  });

  const app = createAppServer({
    db,
    nowFn: () => fakeNow,
    config: {
      port: 0,
      host: "127.0.0.1",
      corsOrigin: "*",
      sqlitePath: ":memory:",
      security: {
        sessionIdleTimeoutMin: 30,
        ingestApiKey: TEST_INGEST_KEY,
        seedDefaultPassword: TEST_PASS,
      },
      rateLimit: {
        windowMs: 60_000,
        readMax: overrides.readMax ?? 120,
        writeMax: overrides.writeMax ?? 30,
        authMax: overrides.authMax ?? 10,
      },
      sse: {
        maxClients: overrides.maxClients ?? 50,
        heartbeatMs: overrides.heartbeatMs ?? 0,
      },
      mqtt: { brokerUrl: "", username: "", password: "", topicFilter: "jll/#" },
    },
  });

  await new Promise((resolve) => app.server.listen(0, "127.0.0.1", resolve));
  const { port } = app.server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  return {
    baseUrl,
    db,
    app,
    advanceMinutes(min) {
      fakeNow += min * 60_000;
    },
    async login(userId, senha = TEST_PASS) {
      const res = await fetch(`${baseUrl}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ user_id: userId, senha }),
      });
      return { status: res.status, body: await res.json() };
    },
    async stop() {
      app.realtimeHub.closeAll();
      await new Promise((resolve) => app.server.close(resolve));
      db.close();
    },
  };
}

test("hashPassword usa scrypt com sal aleatório distinto por chamada e verifica em tempo constante (RNF16)", () => {
  const h1 = hashPassword("MinhaSenhaForte#1");
  const h2 = hashPassword("MinhaSenhaForte#1");
  assert.notEqual(h1, h2, "Sais aleatórios devem gerar hashes distintos para a mesma senha");
  assert.equal(verifyPassword("MinhaSenhaForte#1", h1), true);
  assert.equal(verifyPassword("SenhaErrada#1", h1), false);
});

test("exige autenticação Bearer, expira sessão após 30 min sem uso (RNF16) e revoga acesso imediatamente ao desativar usuário (RF029/RNF17)", async () => {
  const ctx = await bootServer();
  try {
    // Sem token -> 401 + registra acesso_negado
    const unauth = await fetch(`${ctx.baseUrl}/api/devices`);
    assert.equal(unauth.status, 401);
    assert.equal(unauth.headers.get("x-content-type-options"), "nosniff");
    assert.equal(unauth.headers.get("x-frame-options"), "DENY");

    // Login técnico válido
    const { status, body } = await ctx.login("hank.almeida");
    assert.equal(status, 200);
    const techToken = body.access_token;

    // 20 min depois: ainda válida e renova janela deslizante
    ctx.advanceMinutes(20);
    const meOk = await fetch(`${ctx.baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${techToken}` },
    });
    assert.equal(meOk.status, 200);

    // +31 min sem uso: expira por inatividade (RNF16)
    ctx.advanceMinutes(31);
    const meExpired = await fetch(`${ctx.baseUrl}/api/auth/me`, {
      headers: { Authorization: `Bearer ${techToken}` },
    });
    assert.equal(meExpired.status, 401);

    // Novo login do técnico + desativação imediata pelo admin (RF029 / RNF17)
    const { body: techLogin2 } = await ctx.login("hank.almeida");
    const { body: adminLogin } = await ctx.login("admin.g05");

    const deactivate = await fetch(`${ctx.baseUrl}/api/users/hank.almeida`, {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${adminLogin.access_token}`,
      },
      body: JSON.stringify({ ativo: false }),
    });
    assert.equal(deactivate.status, 200);

    // Próxima chamada do técnico já é bloqueada imediatamente (< 1 min)
    const afterRevoke = await fetch(`${ctx.baseUrl}/api/devices`, {
      headers: { Authorization: `Bearer ${techLogin2.access_token}` },
    });
    assert.equal(afterRevoke.status, 401);
  } finally {
    await ctx.stop();
  }
});

test("impõe RBAC por perfil, escopo por propriedade/ativo e separação de credenciais (RF013, RN18, RN19, RNF16)", async () => {
  const ctx = await bootServer();
  try {
    // Cadastra uma 2ª propriedade e 2º dispositivo fora do escopo de hank.almeida
    ctx.db.exec(`
      INSERT INTO propriedades (id, codigo, nome, cliente, localizacao, ocupantes)
      VALUES (2, 'prop-02', 'Torre Sul', 'JLL', 'São Paulo', 80);
      INSERT INTO ativos (id, propriedade_id, nome, categoria)
      VALUES (2, 2, 'Chiller 02', 'hvac');
      INSERT INTO dispositivos (device_id, propriedade_id, ativo_id, nome)
      VALUES ('ESP32-TORRE-SUL', 2, 2, 'Nó Torre Sul');
    `);

    const { body: techLogin } = await ctx.login("hank.almeida");
    const { body: adminLogin } = await ctx.login("admin.g05");

    // Abre um alerta atribuído a hank.almeida no prédio 1 (libera prédio 1, mas continua bloqueado no prédio 2)
    ctx.app.alertRepository.createAlert({
      propriedadeId: 1,
      ativoId: 1,
      deviceId: "ESP32-T26-G05",
      tipo: "limite",
      severidade: "critico",
      valorLido: 22.0,
      valorLimite: 18.0,
      mensagem: "Vazão crítica no prédio 1.",
      tecnicoAtribuidoId: "hank.almeida",
    });

    // 1. Técnico vê apenas o prédio com chamado aberto (prop-01) e recebe 403 ao tentar acessar prop-02
    const techList = await (
      await fetch(`${ctx.baseUrl}/api/devices`, {
        headers: { Authorization: `Bearer ${techLogin.access_token}` },
      })
    ).json();
    assert.equal(techList.count, 1);
    assert.equal(techList.devices[0].device_id, "ESP32-T26-G05");

    const outOfScope = await fetch(`${ctx.baseUrl}/api/devices/ESP32-TORRE-SUL`, {
      headers: { Authorization: `Bearer ${techLogin.access_token}` },
    });
    assert.equal(outOfScope.status, 403);

    // 2. Técnico NÃO pode gerenciar usuários (403) nem configurar intervalo_publicacao (403)
    const techUsers = await fetch(`${ctx.baseUrl}/api/users`, {
      headers: { Authorization: `Bearer ${techLogin.access_token}` },
    });
    assert.equal(techUsers.status, 403);

    const techInterval = await fetch(`${ctx.baseUrl}/api/devices/ESP32-T26-G05/commands`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${techLogin.access_token}`,
      },
      body: JSON.stringify({ comando: "intervalo_publicacao", valor: 10 }),
    });
    assert.equal(techInterval.status, 403);

    // 3. Separação de credenciais (RN19): X-Ingest-Key NÃO dá acesso à interface de usuário
    const ingestAsUser = await fetch(`${ctx.baseUrl}/api/devices`, {
      headers: { "X-Ingest-Key": TEST_INGEST_KEY },
    });
    assert.equal(ingestAsUser.status, 401);

    // 4. Todas as tentativas negadas ficam auditadas em /api/events?tipo=acesso_negado (RNF16)
    const deniedEvents = await (
      await fetch(`${ctx.baseUrl}/api/events?tipo=acesso_negado`, {
        headers: { Authorization: `Bearer ${adminLogin.access_token}` },
      })
    ).json();
    assert.ok(deniedEvents.count >= 4, `Esperado >= 4 acessos negados auditados, obtido ${deniedEvents.count}`);
  } finally {
    await ctx.stop();
  }
});

test("aplica Rate Limiting por categoria (429 + Retry-After + X-RateLimit-*) protegendo contra excesso de requisições", async () => {
  const ctx = await bootServer({ readMax: 3, authMax: 2 });
  try {
    // 3 leituras permitidas no /health
    for (let i = 0; i < 3; i += 1) {
      const res = await fetch(`${ctx.baseUrl}/health`);
      assert.equal(res.status, 200);
      assert.equal(res.headers.get("x-ratelimit-limit"), "3");
    }

    // 4ª leitura na mesma janela -> 429 Too Many Requests
    const blocked = await fetch(`${ctx.baseUrl}/health`);
    assert.equal(blocked.status, 429);
    assert.ok(Number(blocked.headers.get("retry-after")) >= 1);

    // Bucket 'auth' é independente do bucket 'read': bloqueia na 3ª tentativa de login
    await ctx.login("hank.almeida", "errada");
    await ctx.login("hank.almeida", "errada");
    const loginBlocked = await ctx.login("hank.almeida", "errada");
    assert.equal(loginBlocked.status, 429);
  } finally {
    await ctx.stop();
  }
});

test("SSE respeita teto máximo de conexões (503) e envia heartbeat periódico (: ping)", async () => {
  const ctx = await bootServer({ maxClients: 1, heartbeatMs: 40 });
  const controller1 = new AbortController();

  try {
    const { body: loginBody } = await ctx.login("hank.almeida");
    const token = loginBody.access_token;

    // 1ª conexão SSE aceita
    const res1 = await fetch(`${ctx.baseUrl}/api/stream?token=${encodeURIComponent(token)}`, {
      signal: controller1.signal,
    });
    assert.equal(res1.status, 200);

    const reader = res1.body.getReader();
    const decoder = new TextDecoder();

    const chunk1 = decoder.decode((await reader.read()).value);
    assert.match(chunk1, /event: connected/);

    // 2ª conexão simultânea ultrapassa maxClients=1 -> 503 Service Unavailable
    const res2 = await fetch(`${ctx.baseUrl}/api/stream?token=${encodeURIComponent(token)}`);
    assert.equal(res2.status, 503);

    // Aguarda próximo frame e confirma recebimento do heartbeat ': ping'
    const chunk2 = decoder.decode((await reader.read()).value);
    assert.match(chunk2, /^: ping /);
  } finally {
    controller1.abort();
    await ctx.stop();
  }
});

test("SSE filtra eventos em tempo real por prédio e perfil (RN18/RNF16), isolando prédios fora do escopo e comandos do analista ESG", async () => {
  const ctx = await bootServer({ maxClients: 10, heartbeatMs: 0 });
  const cHank = new AbortController();
  const cBeatriz = new AbortController();
  const cAlice = new AbortController();

  try {
    // Adiciona prop-02 sob gestão de Beatriz e Alice (fora do escopo de Hank)
    ctx.db.exec(`
      INSERT INTO propriedades (id, codigo, nome, cliente, localizacao, ocupantes)
      VALUES (2, 'prop-02', 'Torre Sul', 'JLL', 'São Paulo', 80);
      INSERT INTO ativos (id, propriedade_id, nome, categoria)
      VALUES (2, 2, 'Chiller 02', 'hvac');
      INSERT INTO dispositivos (device_id, propriedade_id, ativo_id, nome)
      VALUES ('ESP32-TORRE-SUL', 2, 2, 'Nó Torre Sul');
      INSERT INTO sensores (id, device_id, sensor_id, grandeza, unidade, valor_min_valido, valor_max_valido)
      VALUES (11, 'ESP32-TORRE-SUL', 'S1', 'temperatura', '°C', -10.0, 85.0);
      INSERT INTO usuario_escopos (user_id, propriedade_id, ativo_id) VALUES
        ('beatriz.nogueira', 2, NULL),
        ('alice.fritz', 2, NULL);
    `);

    const { body: hankLogin } = await ctx.login("hank.almeida");
    const { body: beatrizLogin } = await ctx.login("beatriz.nogueira");
    const { body: aliceLogin } = await ctx.login("alice.fritz");

    const openStream = async (token, controller) => {
      const res = await fetch(`${ctx.baseUrl}/api/stream?token=${encodeURIComponent(token)}`, {
        signal: controller.signal,
      });
      assert.equal(res.status, 200);
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      const first = decoder.decode((await reader.read()).value);
      assert.match(first, /event: connected/);
      return { reader, decoder };
    };

    const hankStream = await openStream(hankLogin.access_token, cHank);
    const beatrizStream = await openStream(beatrizLogin.access_token, cBeatriz);
    const aliceStream = await openStream(aliceLogin.access_token, cAlice);

    const ingestHeaders = { "Content-Type": "application/json", "X-Ingest-Key": TEST_INGEST_KEY };

    // 1. Telemetria no prédio 2 (ESP32-TORRE-SUL) -> Beatriz e Alice recebem; Hank NÃO recebe
    const rProp2 = await fetch(`${ctx.baseUrl}/api/telemetry`, {
      method: "POST",
      headers: ingestHeaders,
      body: JSON.stringify({
        device_id: "ESP32-TORRE-SUL",
        sensor_id: "S1",
        grandeza: "temperatura",
        valor: 26.4,
        unidade: "°C",
        timestamp: "2026-11-26T15:00:00Z",
        ts_confiavel: true,
        qualidade: "valida",
        origem: "bancada_fisica",
      }),
    });
    assert.equal(rProp2.status, 201);

    const beatrizEv1 = beatrizStream.decoder.decode((await beatrizStream.reader.read()).value);
    const aliceEv1 = aliceStream.decoder.decode((await aliceStream.reader.read()).value);
    assert.match(beatrizEv1, /ESP32-TORRE-SUL/);
    assert.match(aliceEv1, /ESP32-TORRE-SUL/);

    // 2. Comando no prédio 1 -> Beatriz e Hank recebem; Alice (analista ESG) NÃO recebe eventos 'command'
    const cmdRes = await fetch(`${ctx.baseUrl}/api/devices/ESP32-T26-G05/commands`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${beatrizLogin.access_token}`,
      },
      body: JSON.stringify({ comando: "intervalo_publicacao", valor: 20 }),
    });
    assert.equal(cmdRes.status, 201);

    // Próximo evento de Hank TEM que ser o comando do prédio 1 (provando que ele NÃO recebeu telemetria do prédio 2)
    const hankEv1 = hankStream.decoder.decode((await hankStream.reader.read()).value);
    assert.match(hankEv1, /event: command/);
    assert.match(hankEv1, /ESP32-T26-G05/);
    assert.doesNotMatch(hankEv1, /ESP32-TORRE-SUL/);

    const beatrizEv2 = beatrizStream.decoder.decode((await beatrizStream.reader.read()).value);
    assert.match(beatrizEv2, /event: command/);

    // 3. Telemetria no prédio 1 -> todos recebem; o próximo evento de Alice TEM que ser telemetry (pulou o command!)
    const rProp1 = await fetch(`${ctx.baseUrl}/api/telemetry`, {
      method: "POST",
      headers: ingestHeaders,
      body: JSON.stringify({
        device_id: "ESP32-T26-G05",
        sensor_id: "S1",
        grandeza: "temperatura",
        valor: 22.1,
        unidade: "°C",
        timestamp: "2026-11-26T15:01:00Z",
        ts_confiavel: true,
        qualidade: "valida",
        origem: "bancada_fisica",
      }),
    });
    assert.equal(rProp1.status, 201);

    const hankEv2 = hankStream.decoder.decode((await hankStream.reader.read()).value);
    const aliceEv2 = aliceStream.decoder.decode((await aliceStream.reader.read()).value);
    assert.match(hankEv2, /event: telemetry/);
    assert.match(hankEv2, /ESP32-T26-G05/);
    assert.match(aliceEv2, /event: telemetry/);
    assert.match(aliceEv2, /ESP32-T26-G05/);
    assert.doesNotMatch(aliceEv2, /event: command/);
  } finally {
    cHank.abort();
    cBeatriz.abort();
    cAlice.abort();
    await ctx.stop();
  }
});

test("valida formato de user_id compatível com a placa (a-z0-9._-, máx 32 chars) e lista analista_sustentabilidade no erro de perfil inválido", async () => {
  const ctx = await bootServer();
  try {
    const { body: adminLogin } = await ctx.login("admin.g05");
    const adminHeaders = {
      "Content-Type": "application/json",
      Authorization: `Bearer ${adminLogin.access_token}`,
    };

    // 1. Rejeita user_id com maiúscula, arroba, espaço ou > 32 caracteres no cadastro
    const invalidUserIds = ["Joao.Silva", "joao@jll.com", "joao silva", "a".repeat(33)];
    for (const badId of invalidUserIds) {
      const res = await fetch(`${ctx.baseUrl}/api/users`, {
        method: "POST",
        headers: adminHeaders,
        body: JSON.stringify({
          user_id: badId,
          nome: "Teste Formato",
          email: "teste.formato@jll.com",
          perfil: "tecnico",
          senha: "SenhaValida@2026",
        }),
      });
      assert.equal(res.status, 422, `Esperado 422 para user_id '${badId}'`);
      const errBody = await res.json();
      assert.match(errBody.error, /user_id/i);
    }

    // 2. Mensagem de erro de perfil inválido deve listar todos os 4 perfis, incluindo 'analista_sustentabilidade'
    const badProfileRes = await fetch(`${ctx.baseUrl}/api/users`, {
      method: "POST",
      headers: adminHeaders,
      body: JSON.stringify({
        user_id: "joao.silva_01-sp",
        nome: "João Silva",
        email: "joao.silva@jll.com",
        perfil: "visitante",
        senha: "SenhaValida@2026",
      }),
    });
    assert.equal(badProfileRes.status, 422);
    const badProfileBody = await badProfileRes.json();
    assert.match(badProfileBody.error, /analista_sustentabilidade/);
    assert.match(badProfileBody.error, /tecnico/);
    assert.match(badProfileBody.error, /gestor/);
    assert.match(badProfileBody.error, /administrador/);

    // 3. Aceita user_id válido com minúsculas, dígitos, ponto, underline e traço (<= 32 chars)
    const okUserRes = await fetch(`${ctx.baseUrl}/api/users`, {
      method: "POST",
      headers: adminHeaders,
      body: JSON.stringify({
        user_id: "joao.silva_01-sp",
        nome: "João Silva",
        email: "joao.silva@jll.com",
        perfil: "tecnico",
        senha: "SenhaValida@2026",
      }),
    });
    assert.equal(okUserRes.status, 201);

    // 4. Rejeita user_id fora do padrão da placa no comando ciencia_alerta
    const badAckCmd = await fetch(`${ctx.baseUrl}/api/devices/ESP32-T26-G05/commands`, {
      method: "POST",
      headers: adminHeaders,
      body: JSON.stringify({ comando: "ciencia_alerta", user_id: "Hank@JLL" }),
    });
    assert.equal(badAckCmd.status, 422);
  } finally {
    await ctx.stop();
  }
});
