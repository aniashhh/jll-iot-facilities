import fs from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";
import { BACKEND_ROOT } from "../config/env.js";
import { hashPassword } from "../security/password.js";

const SCHEMA_FILE = path.join(BACKEND_ROOT, "db", "schema.sql");
const SEED_FILE = path.join(BACKEND_ROOT, "db", "seed.sql");
const SQLITE_BUSY_TIMEOUT_MS = 5000;
const SEED_PLACEHOLDER_HASH = "placeholder-definir-hash-scrypt";

/**
 * Substitui hashes placeholder do seed por hashes scrypt com sal aleatório por usuário (RNF16).
 * Nunca grava senhas em texto plano no banco nem assume senha padrão: sem a senha de bootstrap, a carga falha.
 *
 * @param {DatabaseSync} db Conexão SQLite.
 * @param {string} defaultPassword Senha de bootstrap local vinda do .env.
 */
function initializeSeedPasswordHashes(db, defaultPassword) {
  const placeholderUsers = db
    .prepare("SELECT user_id FROM usuarios WHERE senha_hash = ?")
    .all(SEED_PLACEHOLDER_HASH);

  if (placeholderUsers.length === 0) {
    return;
  }

  if (!defaultPassword?.trim()) {
    throw new Error(
      "SEED_DEFAULT_PASSWORD não configurada: defina a senha inicial dos usuários no arquivo src/backend/.env " +
        "(copie de .env.example) e execute novamente."
    );
  }

  const updateStmt = db.prepare("UPDATE usuarios SET senha_hash = ? WHERE user_id = ?");
  for (const row of placeholderUsers) {
    updateStmt.run(hashPassword(defaultPassword), row.user_id);
  }
}

/**
 * Abre a conexão SQLite (modo WAL + integridade referencial + busy_timeout) e aplica o schema SQL.
 *
 * @param {string} sqlitePath Caminho do arquivo SQLite ou ":memory:" para testes.
 * @param {{ seed?: boolean, seedDefaultPassword?: string }} [options]
 * @returns {DatabaseSync} Instância pronta do banco de dados.
 */
export function openDatabase(sqlitePath, options = {}) {
  const {
    seed = true,
    seedDefaultPassword = process.env.SEED_DEFAULT_PASSWORD,
  } = options;

  if (sqlitePath !== ":memory:") {
    fs.mkdirSync(path.dirname(sqlitePath), { recursive: true });
  }

  const db = new DatabaseSync(sqlitePath);
  db.exec("PRAGMA foreign_keys = ON;");
  db.exec(`PRAGMA busy_timeout = ${SQLITE_BUSY_TIMEOUT_MS};`);
  if (sqlitePath !== ":memory:") {
    db.exec("PRAGMA journal_mode = WAL;");
    db.exec("PRAGMA synchronous = NORMAL;");
  }

  const schemaSql = fs.readFileSync(SCHEMA_FILE, "utf-8");
  db.exec(schemaSql);

  if (seed) {
    const seedSql = fs.readFileSync(SEED_FILE, "utf-8");
    db.exec(seedSql);
    try {
      initializeSeedPasswordHashes(db, seedDefaultPassword);
    } catch (err) {
      db.close();
      throw err;
    }
  }

  return db;
}
