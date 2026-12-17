import test from "node:test";
import assert from "node:assert/strict";
import { openDatabase } from "../src/db/connection.js";
import { createRequestHandler } from "../src/http/router.js";
import { buildDailyConsumptionSeries } from "../src/repositories/propertyRepository.js";
import { createAppServer } from "../src/server.js";

const PASS = "PerfisTest@2026";
const INGEST_KEY = "ingest-key-perfis";

async function startMultiBuildingServer() {
  const db = openDatabase(":memory:", { seed: true, seedDefaultPassword: PASS });

  // Adiciona um 2º prédio (prop-02) gerenciado por Beatriz (gerente) e Alice (analista),
  // enquanto Hank (técnico) atua somente no prédio 1 (prop-01).
  db.exec(`
    INSERT INTO propriedades (
      id, codigo, nome, cliente, localizacao, ocupantes, area_m2,
      horario_ocupacao_inicio, horario_ocupacao_fim, meta_agua_mensal_l, meta_energia_mensal_kwh, certificacao_alvo
    ) VALUES (
      2, 'prop-02', 'Torre Paulista Sul', 'JLL', 'São Paulo - SP', 250, 5000.0,
      '08:00', '19:00', 300000.0, 40000.0, 'LEED Platinum'
    );
    INSERT INTO ativos (id, propriedade_id, nome, categoria, localizacao_interna, ativo)
    VALUES (2, 2, 'Chiller Principal Torre Sul', 'hvac', 'Cobertura', 1);
    INSERT INTO dispositivos (
      device_id, propriedade_id, ativo_id, nome, local_instalacao, versao_firmware, url_manual
    ) VALUES (
      'ESP32-PROP02-01', 2, 2, 'Nó Chiller Torre Sul', 'Cobertura — Quadro HVAC', 'v0.4.0', 'document/TemplateManual.md'
    );
    INSERT INTO sensores (id, device_id, sensor_id, grandeza, unidade, valor_min_valido, valor_max_valido)
    VALUES (11, 'ESP32-PROP02-01', 'S3', 'vazao', 'L/min', 0.0, 30.0);
    INSERT INTO regras_alerta (ativo_id, sensor_pk, grandeza, condicao, valor_limite, valor_limite_max, severidade, leituras_consecutivas, ativa)
    VALUES (2, 11, 'vazao', 'acima', 18.0, NULL, 'critico', 1, 1);
    INSERT INTO usuario_escopos (user_id, propriedade_id, ativo_id) VALUES
      ('beatriz.nogueira', 2, NULL),
      ('alice.fritz', 2, NULL);
  `);

  const app = createAppServer({
    db,
    config: {
      port: 0,
      host: "127.0.0.1",
      corsOrigin: "*",
      sqlitePath: ":memory:",
      security: {
        sessionIdleTimeoutMin: 30,
        ingestApiKey: INGEST_KEY,
        seedDefaultPassword: PASS,
      },
      rateLimit: { windowMs: 60_000, readMax: 500, writeMax: 500, authMax: 100 },
      sse: { maxClients: 50, heartbeatMs: 0 },
      mqtt: { brokerUrl: "", username: "", password: "", topicFilter: "jll/#" },
    },
  });

  await new Promise((resolve) => app.server.listen(0, "127.0.0.1", resolve));
  const { port } = app.server.address();
  const baseUrl = `http://127.0.0.1:${port}`;

  async function loginAs(userId) {
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ user_id: userId, senha: PASS }),
    });
    assert.equal(res.status, 200);
    return (await res.json()).access_token;
  }

  async function stop() {
    app.realtimeHub.closeAll();
    await new Promise((resolve) => app.server.close(resolve));
    db.close();
  }

  return { baseUrl, loginAs, stop };
}

test("Gerente (beatriz.nogueira) seleciona múltiplos prédios e edita configurações e regras de forma modular", async () => {
  const { baseUrl, loginAs, stop } = await startMultiBuildingServer();
  try {
    const token = await loginAs("beatriz.nogueira");
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${token}` };

    // 1. Vê os 2 prédios sob sua gestão (prop-01 e prop-02)
    const propsBody = await (await fetch(`${baseUrl}/api/properties`, { headers })).json();
    assert.equal(propsBody.count, 2);

    // 2. Seleciona o prédio 1 e edita ocupantes, horário de ocupação e meta de energia
    const patchProp = await fetch(`${baseUrl}/api/properties/1`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({
        ocupantes: 150,
        horario_ocupacao_inicio: "06:30",
        horario_ocupacao_fim: "21:00",
        meta_energia_mensal_kwh: 16500,
        certificacao_alvo: "LEED Gold",
      }),
    });
    assert.equal(patchProp.status, 200);
    const updatedProp = (await patchProp.json()).property;
    assert.equal(updatedProp.ocupantes, 150);
    assert.equal(updatedProp.certificacao_alvo, "LEED Gold");

    // 3. Cria uma regra nova de temperatura para o prédio 1 e depois ajusta o limite
    const createRule = await fetch(`${baseUrl}/api/properties/1/rules`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        ativo_id: 1,
        grandeza: "temperatura",
        condicao: "acima",
        valor_limite: 32.0,
        severidade: "atencao",
        leituras_consecutivas: 3,
      }),
    });
    assert.equal(createRule.status, 201);
    const createdRule = (await createRule.json()).rule;
    assert.equal(createdRule.valor_limite, 32.0);

    const patchRule = await fetch(`${baseUrl}/api/rules/${createdRule.id}`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ valor_limite: 35.0, severidade: "critico", leituras_consecutivas: 1 }),
    });
    assert.equal(patchRule.status, 200);
    assert.equal((await patchRule.json()).rule.valor_limite, 35.0);

    // 4. Cria regra com condição 'entre' (faixa fechada) e rejeita quando valor_limite_max <= valor_limite
    const badBetween = await fetch(`${baseUrl}/api/properties/1/rules`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        ativo_id: 1,
        grandeza: "temperatura",
        condicao: "entre",
        valor_limite: 30.0,
        valor_limite_max: 25.0,
        severidade: "atencao",
      }),
    });
    assert.equal(badBetween.status, 422);

    const goodBetween = await fetch(`${baseUrl}/api/properties/1/rules`, {
      method: "POST",
      headers,
      body: JSON.stringify({
        ativo_id: 1,
        grandeza: "temperatura",
        condicao: "entre",
        valor_limite: 28.0,
        valor_limite_max: 31.0,
        severidade: "atencao",
        leituras_consecutivas: 3,
      }),
    });
    assert.equal(goodBetween.status, 201);
    const createdBetween = (await goodBetween.json()).rule;
    assert.equal(createdBetween.condicao, "entre");
    assert.equal(createdBetween.valor_limite_max, 31.0);
  } finally {
    await stop();
  }
});

test("Analista de Sustentabilidade (alice.fritz) gera relatório LEED/ESG e CSV fiel, mas é bloqueada de editar prédio/regras/comandos", async () => {
  const { baseUrl, loginAs, stop } = await startMultiBuildingServer();
  try {
    const ingestHeaders = { "Content-Type": "application/json", "X-Ingest-Key": INGEST_KEY };

    // Publica 2 pontos de volume acumulado (delta = 500 L), 2 de energia (delta = 100 kWh) e 1 indisponível (null)
    const readings = [
      {
        device_id: "ESP32-T26-G05",
        sensor_id: "S3",
        grandeza: "volume_acumulado",
        valor: 1000.0,
        unidade: "L",
        timestamp: "2026-11-26T08:00:00Z",
        ts_confiavel: true,
        qualidade: "valida",
        origem: "bancada_fisica",
      },
      {
        device_id: "ESP32-T26-G05",
        sensor_id: "S3",
        grandeza: "volume_acumulado",
        valor: 1500.0,
        unidade: "L",
        timestamp: "2026-11-26T09:00:00Z",
        ts_confiavel: true,
        qualidade: "valida",
        origem: "bancada_fisica",
      },
      {
        device_id: "ESP32-T26-G05",
        sensor_id: "S2+S5",
        grandeza: "consumo_acumulado",
        valor: 200.0,
        unidade: "kWh",
        timestamp: "2026-11-26T08:00:00Z",
        ts_confiavel: true,
        qualidade: "valida",
        origem: "automatica",
      },
      {
        device_id: "ESP32-T26-G05",
        sensor_id: "S2+S5",
        grandeza: "consumo_acumulado",
        valor: 300.0,
        unidade: "kWh",
        timestamp: "2026-11-26T09:00:00Z",
        ts_confiavel: true,
        qualidade: "valida",
        origem: "automatica",
      },
      {
        device_id: "ESP32-T26-G05",
        sensor_id: "S5",
        grandeza: "tensao",
        valor: null,
        unidade: "V",
        timestamp: "2026-11-26T09:00:00Z",
        ts_confiavel: true,
        qualidade: "indisponivel",
        origem: "bancada_fisica",
      },
    ];
    for (const r of readings) {
      const res = await fetch(`${baseUrl}/api/telemetry`, {
        method: "POST",
        headers: ingestHeaders,
        body: JSON.stringify(r),
      });
      assert.equal(res.status, 201);
    }

    const aliceToken = await loginAs("alice.fritz");
    const headers = { "Content-Type": "application/json", Authorization: `Bearer ${aliceToken}` };

    // 1. Alice seleciona os 2 prédios que acompanha
    const props = await (await fetch(`${baseUrl}/api/properties`, { headers })).json();
    assert.equal(props.count, 2);

    // 2. Gera relatório LEED/ESG do prédio 1
    const esgRes = await fetch(
      `${baseUrl}/api/properties/1/sustainability?from=2026-11-26T08:00:00Z&to=2026-11-26T09:00:00Z`,
      { headers }
    );
    assert.equal(esgRes.status, 200);
    const esg = await esgRes.json();
    assert.equal(esg.propriedade.certificacao_alvo, "LEED O+M");
    assert.equal(esg.indicadores_esg.consumo_agua_l, 500);
    assert.equal(esg.indicadores_esg.consumo_energia_kwh, 100);
    assert.equal(esg.indicadores_esg.eui_kwh_por_m2, 0.04); // 100 / 2500 m²
    assert.equal(esg.indicadores_esg.wui_l_por_m2, 0.2); // 500 / 2500 m²
    assert.equal(esg.indicadores_esg.percentual_captura_automatica, 100);
    assert.equal(esg.qualidade_dados.consumo_parcial, true);

    // 3. Exporta CSV fiel (RN21: valor nulo da tensão sai vazio, nunca 0)
    const csvRes = await fetch(`${baseUrl}/api/properties/1/export.csv`, { headers });
    assert.equal(csvRes.status, 200);
    const csvText = await csvRes.text();
    assert.match(csvText, /S5,tensao,,V,indisponivel/);

    // 4. Alice NÃO pode editar prédio, criar regra nem enviar comando ao nó (403)
    const editProp = await fetch(`${baseUrl}/api/properties/1`, {
      method: "PATCH",
      headers,
      body: JSON.stringify({ ocupantes: 999 }),
    });
    assert.equal(editProp.status, 403);

    const addRule = await fetch(`${baseUrl}/api/properties/1/rules`, {
      method: "POST",
      headers,
      body: JSON.stringify({ ativo_id: 1, grandeza: "vazao", condicao: "acima", valor_limite: 5, severidade: "atencao" }),
    });
    assert.equal(addRule.status, 403);

    const sendCmd = await fetch(`${baseUrl}/api/devices/ESP32-T26-G05/commands`, {
      method: "POST",
      headers,
      body: JSON.stringify({ comando: "intervalo_publicacao", valor: 10 }),
    });
    assert.equal(sendCmd.status, 403);
  } finally {
    await stop();
  }
});

test("Técnico (hank.almeida) mantém acesso ao seu escopo fixo (prop-01) mesmo sem alertas, ganha acesso temporário a prop-02 ao receber chamado aberto e perde apenas prop-02 ao encerrar", async () => {
  const { baseUrl, loginAs, stop } = await startMultiBuildingServer();
  try {
    const hankToken = await loginAs("hank.almeida");
    const beatrizToken = await loginAs("beatriz.nogueira");
    const hankHeaders = { Authorization: `Bearer ${hankToken}` };
    const ingestHeaders = { "Content-Type": "application/json", "X-Ingest-Key": INGEST_KEY };

    // 1. Mesmo SEM alertas abertos: técnico continua vendo seu escopo fixo (prop-01) e equipamentos dele,
    //    mas continua bloqueado no prédio 2 (prop-02, fora do escopo e sem chamado).
    const propsBefore = await (await fetch(`${baseUrl}/api/properties`, { headers: hankHeaders })).json();
    assert.equal(propsBefore.count, 1);
    assert.equal(propsBefore.properties[0].codigo, "prop-01");

    const prop1Fixed = await fetch(`${baseUrl}/api/properties/1`, { headers: hankHeaders });
    assert.equal(prop1Fixed.status, 200);
    const prop1Detail = (await prop1Fixed.json()).property;
    assert.equal(prop1Detail.dispositivos.length, 1);
    assert.equal(prop1Detail.dispositivos[0].url_manual, "document/TemplateManual.md");
    assert.equal(prop1Detail.dispositivos[0].sensores.length, 10);

    const dev1Fixed = await fetch(`${baseUrl}/api/devices/ESP32-T26-G05`, { headers: hankHeaders });
    assert.equal(dev1Fixed.status, 200);

    const prop2Blocked = await fetch(`${baseUrl}/api/properties/2`, { headers: hankHeaders });
    assert.equal(prop2Blocked.status, 403);

    // 2. Estoura alerta crítico no prédio 2 (fora do escopo fixo de Hank) -> gerente atribui chamado a hank.almeida
    const alertRes = await fetch(`${baseUrl}/api/telemetry`, {
      method: "POST",
      headers: ingestHeaders,
      body: JSON.stringify({
        device_id: "ESP32-PROP02-01",
        sensor_id: "S3",
        grandeza: "vazao",
        valor: 23.5,
        unidade: "L/min",
        timestamp: "2026-11-26T10:00:00Z",
        ts_confiavel: true,
        qualidade: "valida",
        origem: "bancada_fisica",
      }),
    });
    assert.equal(alertRes.status, 201);
    const triggeredAlert = (await alertRes.json()).alerts_triggered[0];

    const assignRes = await fetch(`${baseUrl}/api/alerts/${triggeredAlert.id}/assign`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${beatrizToken}` },
      body: JSON.stringify({ tecnico_atribuido_id: "hank.almeida", codigo_chamado_jll: "OS-JLL-2026-0412" }),
    });
    assert.equal(assignRes.status, 200);

    // 3. Técnico agora vê tanto o prédio do escopo fixo (prop-01) quanto o prédio do chamado aberto (prop-02)
    const propsDuringTicket = await (await fetch(`${baseUrl}/api/properties`, { headers: hankHeaders })).json();
    assert.equal(propsDuringTicket.count, 2);

    const myAlerts = await (await fetch(`${baseUrl}/api/alerts?status=ativo`, { headers: hankHeaders })).json();
    assert.equal(myAlerts.count, 1);
    assert.equal(myAlerts.alerts[0].codigo_chamado_jll, "OS-JLL-2026-0412");

    const prop2Open = await fetch(`${baseUrl}/api/properties/${myAlerts.alerts[0].propriedade_id}`, {
      headers: hankHeaders,
    });
    assert.equal(prop2Open.status, 200);
    const prop2Detail = (await prop2Open.json()).property;
    assert.equal(prop2Detail.codigo, "prop-02");
    assert.equal(prop2Detail.dispositivos.length, 1);
    assert.equal(prop2Detail.dispositivos[0].url_manual, "document/TemplateManual.md");
    assert.equal(prop2Detail.dispositivos[0].ultimas_leituras.length, 1);

    // Continua bloqueado no relatório ESG (403) em ambos os prédios
    assert.equal((await fetch(`${baseUrl}/api/properties/1/sustainability`, { headers: hankHeaders })).status, 403);
    assert.equal((await fetch(`${baseUrl}/api/properties/2/sustainability`, { headers: hankHeaders })).status, 403);

    // 4. Problema resolvido em prop-02: 3 leituras normais encerram o alerta ->
    //    acesso temporário a prop-02 é revogado (403), mas prop-01 (escopo fixo) permanece acessível (200)!
    for (const ts of ["2026-11-26T10:01:00Z", "2026-11-26T10:01:05Z", "2026-11-26T10:01:10Z"]) {
      await fetch(`${baseUrl}/api/telemetry`, {
        method: "POST",
        headers: ingestHeaders,
        body: JSON.stringify({
          device_id: "ESP32-PROP02-01",
          sensor_id: "S3",
          grandeza: "vazao",
          valor: 0.0,
          unidade: "L/min",
          timestamp: ts,
          ts_confiavel: true,
          qualidade: "valida",
          origem: "bancada_fisica",
        }),
      });
    }

    assert.equal((await fetch(`${baseUrl}/api/properties/2`, { headers: hankHeaders })).status, 403);
    assert.equal((await fetch(`${baseUrl}/api/properties/1`, { headers: hankHeaders })).status, 200);
    assert.equal((await fetch(`${baseUrl}/api/devices/ESP32-T26-G05`, { headers: hankHeaders })).status, 200);
  } finally {
    await stop();
  }
});

test("GET/PUT /api/properties/:id/profile persiste planta de andares no SQLite, aceita codigo slug e aplica RBAC (#227)", async () => {
  const { baseUrl, loginAs, stop } = await startMultiBuildingServer();
  try {
    const gestorToken = await loginAs("beatriz.nogueira");
    const tecnicoToken = await loginAs("hank.almeida");
    const analistaToken = await loginAs("alice.fritz");

    const gestorHeaders = { "Content-Type": "application/json", Authorization: `Bearer ${gestorToken}` };
    const tecnicoHeaders = { "Content-Type": "application/json", Authorization: `Bearer ${tecnicoToken}` };
    const analistaHeaders = { "Content-Type": "application/json", Authorization: `Bearer ${analistaToken}` };

    // 1. Consulta inicial via slug ('prop-01') retorna perfil padrão hidratado da tabela propriedades
    const initialRes = await fetch(`${baseUrl}/api/properties/prop-01/profile`, { headers: gestorHeaders });
    assert.equal(initialRes.status, 200);
    const initialData = await initialRes.json();
    assert.equal(initialData.codigo, "prop-01");
    assert.equal(initialData.persisted, false);
    assert.equal(initialData.profile.propriedade.ocupantes, 120);
    assert.equal(initialData.profile.andares.length, 4);

    // 2. Técnico e analista podem ler perfil do prédio no escopo, mas recebem 403 ao tentar salvar
    assert.equal((await fetch(`${baseUrl}/api/properties/prop-01/profile`, { headers: tecnicoHeaders })).status, 200);
    assert.equal((await fetch(`${baseUrl}/api/properties/prop-01/profile`, { headers: analistaHeaders })).status, 200);
    assert.equal(
      (
        await fetch(`${baseUrl}/api/properties/prop-01/profile`, {
          method: "PUT",
          headers: tecnicoHeaders,
          body: JSON.stringify(initialData.profile),
        })
      ).status,
      403
    );
    assert.equal(
      (
        await fetch(`${baseUrl}/api/properties/prop-01/profile`, {
          method: "PUT",
          headers: analistaHeaders,
          body: JSON.stringify(initialData.profile),
        })
      ).status,
      403
    );

    // 3. Payload inválido (sensor apontando para ambiente inexistente) é recusado com 422
    const invalidProfile = {
      ...initialData.profile,
      sensores: [{ id: "vazao", tipo: "vazao", ambienteId: "inexistente", bancada: true }],
    };
    const invalidRes = await fetch(`${baseUrl}/api/properties/prop-01/profile`, {
      method: "PUT",
      headers: gestorHeaders,
      body: JSON.stringify(invalidProfile),
    });
    assert.equal(invalidRes.status, 422);

    // 3b. Id duplicado de andar ou de ambiente também é recusado com 422 (#227)
    const andarDuplicado = {
      ...initialData.profile,
      andares: [...initialData.profile.andares, { ...initialData.profile.andares[0], ambientes: [] }],
    };
    const ambienteDuplicado = {
      ...initialData.profile,
      andares: [
        { id: "andar-x", nome: "Andar X", subsolo: false, ambientes: [{ id: "banheiro", nome: "Outro banheiro" }] },
        ...initialData.profile.andares,
      ],
    };
    for (const [rotulo, perfil, trecho] of [
      ["andar", andarDuplicado, "Andar duplicado"],
      ["ambiente", ambienteDuplicado, "Ambiente duplicado"],
    ]) {
      const res = await fetch(`${baseUrl}/api/properties/prop-01/profile`, {
        method: "PUT",
        headers: gestorHeaders,
        body: JSON.stringify(perfil),
      });
      assert.equal(res.status, 422, `id de ${rotulo} duplicado deve retornar 422`);
      assert.match((await res.json()).error, new RegExp(trecho));
    }

    // 4. Gestor salva novo andar e novos ocupantes; consulta seguinte retorna persisted=true e sincroniza propriedades
    const updatedProfile = {
      ...initialData.profile,
      propriedade: {
        ...initialData.profile.propriedade,
        nome: "Torre Piloto G05 Atualizada",
        ocupantes: 185,
      },
      andares: [
        { id: "andar-3", nome: "3º andar", subsolo: false, ambientes: [{ id: "copa", nome: "Copa" }] },
        ...initialData.profile.andares,
      ],
    };

    const putRes = await fetch(`${baseUrl}/api/properties/prop-01/profile`, {
      method: "PUT",
      headers: gestorHeaders,
      body: JSON.stringify(updatedProfile),
    });
    assert.equal(putRes.status, 200);
    const putData = await putRes.json();
    assert.equal(putData.persisted, true);
    assert.equal(putData.profile.andares.length, 5);
    assert.equal(putData.updated_by_user_id, "beatriz.nogueira");

    const reloadedRes = await fetch(`${baseUrl}/api/properties/1/profile`, { headers: gestorHeaders });
    assert.equal(reloadedRes.status, 200);
    const reloaded = await reloadedRes.json();
    assert.equal(reloaded.persisted, true);
    assert.equal(reloaded.profile.andares[0].id, "andar-3");
    assert.equal(reloaded.profile.propriedade.ocupantes, 185);

    const propDetail = await (await fetch(`${baseUrl}/api/properties/prop-01`, { headers: gestorHeaders })).json();
    assert.equal(propDetail.property.nome, "Torre Piloto G05 Atualizada");
    assert.equal(propDetail.property.ocupantes, 185);

    // 4b. Caminho inverso: alterar nome/localização/ocupantes via PATCH /api/properties/1 reflete em GET /profile
    const patchPropRes = await fetch(`${baseUrl}/api/properties/1`, {
      method: "PATCH",
      headers: gestorHeaders,
      body: JSON.stringify({
        nome: "Torre Piloto Sincronizada",
        localizacao: "Av. Paulista, 1500 - SP",
        ocupantes: 200,
      }),
    });
    assert.equal(patchPropRes.status, 200);

    const syncedProfileRes = await fetch(`${baseUrl}/api/properties/prop-01/profile`, { headers: gestorHeaders });
    assert.equal(syncedProfileRes.status, 200);
    const syncedProfile = await syncedProfileRes.json();
    assert.equal(syncedProfile.persisted, true);
    assert.equal(syncedProfile.profile.propriedade.nome, "Torre Piloto Sincronizada");
    assert.equal(syncedProfile.profile.propriedade.endereco, "Av. Paulista, 1500 - SP");
    assert.equal(syncedProfile.profile.propriedade.ocupantes, 200);
    assert.equal(syncedProfile.profile.andares.length, 5); // planta salva permanece intacta

    // 5. Rota de sustentabilidade aceita slug 'prop-01' e retorna serie_diaria
    const esgSlugRes = await fetch(`${baseUrl}/api/properties/prop-01/sustainability`, { headers: analistaHeaders });
    assert.equal(esgSlugRes.status, 200);
    const esgSlug = await esgSlugRes.json();
    assert.ok(Array.isArray(esgSlug.serie_diaria));
    assert.equal(esgSlug.propriedade.codigo, "prop-01");
  } finally {
    await stop();
  }
});

test("serie_diaria devolve null quando o dia tem menos de 2 leituras válidas do contador acumulado (RN12, #227)", () => {
  const leitura = (grandeza, valor, timestamp_coleta, extra = {}) => ({
    grandeza, valor, timestamp_coleta, qualidade: "valida", origem: "bancada_fisica", ...extra,
  });
  const serie = buildDailyConsumptionSeries([
    // 2026-05-01: 1 leitura de água e 1 de energia -> contador bruto NÃO é consumo -> null
    leitura("volume_acumulado", 1200, "2026-05-01T10:00:00Z"),
    leitura("consumo_acumulado", 55, "2026-05-01T10:00:00Z"),
    // 2026-05-02: 2+ leituras -> delta entre a 1ª e a última leitura do dia
    leitura("volume_acumulado", 1200, "2026-05-02T08:00:00Z"),
    leitura("volume_acumulado", 1260.5, "2026-05-02T18:00:00Z"),
    leitura("consumo_acumulado", 55, "2026-05-02T08:00:00Z"),
    leitura("consumo_acumulado", 55.4, "2026-05-02T18:00:00Z"),
    // 2026-05-03: só leitura inválida -> o dia nem entra na série
    leitura("volume_acumulado", 9999, "2026-05-03T08:00:00Z", { qualidade: "invalida" }),
  ]);

  assert.deepEqual(serie.map((d) => d.data), ["2026-05-01", "2026-05-02"]);
  assert.deepEqual(serie[0], { data: "2026-05-01", agua_l: null, energia_kwh: null, origem: null });
  assert.equal(serie[1].agua_l, 60.5);
  assert.equal(serie[1].energia_kwh, 0.4);
  assert.equal(serie[1].origem, "sensor");
});

test("erro interno responde 500 genérico, sem vazar err.message, e mantém os cabeçalhos de rate limit (#227)", async () => {
  const handler = createRequestHandler({
    config: { corsOrigin: "http://localhost:5173" },
    telemetryRepository: {},
    alertRepository: {},
    commandRepository: {},
    propertyRepository: {
      listPropertiesForUser() {
        throw new Error("SQLITE_CORRUPT em /var/data/segredo.db");
      },
    },
    authRepository: {
      validateSession: () => ({ ok: true, user: { user_id: "beatriz.nogueira", perfil: "gestor" }, expiresAt: 0 }),
      recordAccessDenied() {},
    },
    alertRuleEngine: {},
    realtimeHub: {},
    rateLimiter: { consume: () => ({ allowed: true, limit: 60, remaining: 59, resetAtSec: 1 }) },
    broadcastScoped: () => {},
  });

  let status = 0;
  let headers = {};
  let body = "";
  const req = {
    url: "/api/properties", method: "GET", headers: { host: "x", authorization: "Bearer t" }, socket: {},
  };
  const res = { writeHead(code, h) { status = code; headers = h; }, end(b) { body = String(b); } };

  const originalConsoleError = console.error;
  console.error = () => {}; // o log do servidor é esperado neste cenário
  try {
    await handler(req, res);
  } finally {
    console.error = originalConsoleError;
  }

  assert.equal(status, 500);
  assert.deepEqual(JSON.parse(body), { error: "Erro interno no servidor." });
  assert.ok(!body.includes("SQLITE_CORRUPT") && !body.includes("segredo"));
  assert.equal(headers["X-RateLimit-Limit"], 60);
});
