import { getConfig } from "../config/env.js";
import { openDatabase } from "./connection.js";
import { TelemetryRepository } from "../repositories/telemetryRepository.js";

const config = getConfig();
const db = openDatabase(config.sqlitePath, {
  seed: true,
  seedDefaultPassword: config.security.seedDefaultPassword,
});
const repo = new TelemetryRepository(db);
const summary = repo.getDatabaseIntegritySummary();

console.log("=== Verificação de Integridade do Banco SQLite (G05) ===");
console.log(`Arquivo:                ${config.sqlitePath}`);
console.log(`Modo de journal:        ${summary.journal_mode}`);
console.log(`Foreign Keys ativas:    ${summary.foreign_keys_enabled}`);
console.log(`Busy timeout (ms):      ${summary.busy_timeout_ms}`);
console.log(`PRAGMA integrity_check: ${summary.integrity_check}`);
console.log(`Violações de FK:        ${summary.foreign_key_violations}`);
console.log(`Status geral:           ${summary.healthy ? "SAUDÁVEL (OK)" : "FALHA"}`);
console.log("\nContagem por tabela:");
for (const [table, count] of Object.entries(summary.tables)) {
  console.log(`  - ${table.padEnd(22, " ")}: ${count}`);
}

db.close();

if (!summary.healthy) {
  process.exit(1);
}
