import { getConfig } from "../config/env.js";
import { openDatabase } from "./connection.js";

const config = getConfig();
const db = openDatabase(config.sqlitePath, {
  seed: true,
  seedDefaultPassword: config.security.seedDefaultPassword,
});

const devicesCount = db.prepare("SELECT COUNT(*) AS total FROM dispositivos").get().total;
const sensorsCount = db.prepare("SELECT COUNT(*) AS total FROM sensores").get().total;
const rulesCount = db.prepare("SELECT COUNT(*) AS total FROM regras_alerta").get().total;
const usersCount = db.prepare("SELECT COUNT(*) AS total FROM usuarios").get().total;

console.log(`Banco inicializado em: ${config.sqlitePath}`);
console.log(
  `Dispositivos cadastrados: ${devicesCount} | Sensores: ${sensorsCount} | Regras padrão: ${rulesCount} | Usuários: ${usersCount}`
);

db.close();
