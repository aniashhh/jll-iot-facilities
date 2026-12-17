import test from "node:test";
import assert from "node:assert/strict";
import { execFileSync, spawnSync } from "node:child_process";
import fs from "node:fs";
import https from "node:https";
import os from "node:os";
import path from "node:path";
import { BACKEND_ROOT, getConfig } from "../src/config/env.js";
import { openDatabase } from "../src/db/connection.js";
import { verifyPassword } from "../src/security/password.js";
import { createAppServer } from "../src/server.js";

const TEST_PASS = "ConfigTest@2026";
const FRONTEND_ORIGIN = "http://localhost:5173";

function makeTempDir() {
  return fs.mkdtempSync(path.join(os.tmpdir(), "g05-config-"));
}

/**
 * Executa fn com variáveis de ambiente temporárias. O valor "" equivale a variável não preenchida
 * e impede que um .env local do desenvolvedor interfira no teste.
 */
function withEnv(vars, fn) {
  const previous = Object.fromEntries(Object.keys(vars).map((key) => [key, process.env[key]]));
  Object.assign(process.env, vars);
  try {
    return fn();
  } finally {
    for (const [key, value] of Object.entries(previous)) {
      if (value === undefined) delete process.env[key];
      else process.env[key] = value;
    }
  }
}

function buildConfig(overrides = {}) {
  return {
    port: 0,
    host: "127.0.0.1",
    corsOrigin: FRONTEND_ORIGIN,
    sqlitePath: ":memory:",
    security: { sessionIdleTimeoutMin: 30, ingestApiKey: "", seedDefaultPassword: TEST_PASS },
    sse: { maxClients: 5, heartbeatMs: 0 },
    mqtt: { brokerUrl: "" },
    ...overrides,
  };
}

async function listen(app) {
  await new Promise((resolve) => app.server.listen(0, "127.0.0.1", resolve));
  return app.server.address().port;
}

test("configuração padrão não traz senha de seed e restringe o CORS ao frontend local", () => {
  const config = withEnv({ SEED_DEFAULT_PASSWORD: "", CORS_ORIGIN: "" }, () => getConfig());

  assert.equal(config.security.seedDefaultPassword, "");
  assert.equal(config.corsOrigin, FRONTEND_ORIGIN);
});

test("carga inicial sem SEED_DEFAULT_PASSWORD falha com instrução e funciona depois de configurada", () => {
  const dir = makeTempDir();
  const dbPath = path.join(dir, "iot_jll.sqlite");
  try {
    assert.throws(
      () => openDatabase(dbPath, { seed: true, seedDefaultPassword: "" }),
      /SEED_DEFAULT_PASSWORD.*\.env/s
    );

    const db = openDatabase(dbPath, { seed: true, seedDefaultPassword: TEST_PASS });
    const { senha_hash: hash } = db
      .prepare("SELECT senha_hash FROM usuarios WHERE user_id = 'hank.almeida'")
      .get();
    assert.equal(verifyPassword(TEST_PASS, hash), true);
    db.close();

    // Com os usuários já criados, a senha inicial deixa de ser necessária para reabrir o banco
    openDatabase(dbPath, { seed: true, seedDefaultPassword: "" }).close();
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("db:init sem SEED_DEFAULT_PASSWORD encerra com erro que orienta o preenchimento do .env", () => {
  const dir = makeTempDir();
  try {
    const result = spawnSync(process.execPath, [path.join(BACKEND_ROOT, "src", "db", "init.js")], {
      encoding: "utf-8",
      env: { ...process.env, SEED_DEFAULT_PASSWORD: "", SQLITE_PATH: path.join(dir, "iot_jll.sqlite") },
    });
    assert.notEqual(result.status, 0);
    assert.match(result.stderr, /SEED_DEFAULT_PASSWORD.*\.env/s);
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("CORS libera apenas as origens da lista configurada, inclusive no preflight e no SSE", async () => {
  const app = createAppServer({
    config: buildConfig({ corsOrigin: `${FRONTEND_ORIGIN}, https://painel.exemplo.com/` }),
  });
  const baseUrl = `http://127.0.0.1:${await listen(app)}`;
  const allowedOrigin = async (origin, url = "/health", options = {}) => {
    const res = await fetch(`${baseUrl}${url}`, { ...options, headers: { ...options.headers, Origin: origin } });
    await res.body?.cancel();
    assert.equal(res.headers.get("vary"), "Origin");
    return res.headers.get("access-control-allow-origin");
  };

  try {
    assert.equal(await allowedOrigin(FRONTEND_ORIGIN), FRONTEND_ORIGIN);
    assert.equal(await allowedOrigin("https://painel.exemplo.com"), "https://painel.exemplo.com");
    assert.equal(await allowedOrigin("https://outro-site.com"), null);
    assert.equal(await allowedOrigin(FRONTEND_ORIGIN, "/health", { method: "OPTIONS" }), FRONTEND_ORIGIN);
    assert.equal(await allowedOrigin("https://outro-site.com", "/health", { method: "OPTIONS" }), null);

    const login = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: "beatriz.nogueira", senha: TEST_PASS }),
    });
    const { access_token: token } = await login.json();
    assert.ok(token);
    const headers = { Authorization: `Bearer ${token}` };
    assert.equal(await allowedOrigin("https://painel.exemplo.com", "/api/stream", { headers }), "https://painel.exemplo.com");
    assert.equal(await allowedOrigin("https://outro-site.com", "/api/stream", { headers }), null);
  } finally {
    await app.shutdown();
  }
});

test("servidor atende HTTPS quando HTTPS_KEY_PATH e HTTPS_CERT_PATH estão configurados (RNF15)", async (t) => {
  const dir = makeTempDir();
  const keyPath = path.join(dir, "localhost.key");
  const certPath = path.join(dir, "localhost.crt");
  try {
    try {
      execFileSync("openssl", [
        "req", "-x509", "-newkey", "rsa:2048", "-nodes", "-days", "1",
        "-keyout", keyPath, "-out", certPath,
        "-subj", "/CN=localhost", "-addext", "subjectAltName=DNS:localhost,IP:127.0.0.1",
      ], { stdio: "ignore" });
    } catch {
      t.skip("openssl não disponível no ambiente para gerar o certificado temporário.");
      return;
    }

    const { https: httpsConfig } = withEnv({ HTTPS_KEY_PATH: keyPath, HTTPS_CERT_PATH: certPath }, () => getConfig());
    const app = createAppServer({ config: buildConfig({ https: httpsConfig }) });
    const port = await listen(app);
    try {
      // rejectUnauthorized: false porque o certificado é autoassinado e vale só para este teste
      const { status, body, protocol } = await new Promise((resolve, reject) => {
        https
          .get({ host: "127.0.0.1", port, path: "/health", rejectUnauthorized: false, agent: false }, (res) => {
            const tlsProtocol = res.socket.getProtocol();
            let raw = "";
            res.on("data", (chunk) => (raw += chunk));
            res.on("end", () => resolve({ status: res.statusCode, body: JSON.parse(raw), protocol: tlsProtocol }));
          })
          .on("error", reject);
      });
      assert.equal(status, 200);
      assert.equal(body.status, "ok");
      assert.match(protocol, /^TLSv1\.[23]$/);
    } finally {
      await app.shutdown();
    }
  } finally {
    fs.rmSync(dir, { recursive: true, force: true });
  }
});

test("HTTPS configurado pela metade ou com arquivo inexistente impede a subida, sem cair para HTTP", () => {
  const missing = path.join(os.tmpdir(), "g05-certificado-inexistente.pem");
  assert.throws(
    () => createAppServer({ config: buildConfig({ https: { keyPath: missing, certPath: "" } }) }),
    /HTTPS_KEY_PATH.*HTTPS_CERT_PATH/s
  );
  assert.throws(
    () => createAppServer({ config: buildConfig({ https: { keyPath: missing, certPath: missing } }) }),
    /g05-certificado-inexistente\.pem/
  );
});
