import crypto from "node:crypto";

const SCRYPT_KEY_LENGTH = 64;
const SALT_BYTES = 16;
const HASH_PREFIX = "scrypt";

/**
 * Gera um hash seguro de senha com algoritmo scrypt e sal aleatório único (RNF16).
 * Formato armazenado: "scrypt$<saltHex>$<derivedKeyHex>".
 *
 * @param {string} plainPassword Senha em texto plano.
 * @returns {string} Hash serializado com sal.
 */
export function hashPassword(plainPassword) {
  if (typeof plainPassword !== "string" || plainPassword.length < 6) {
    throw new Error("A senha deve ter pelo menos 6 caracteres.");
  }

  const salt = crypto.randomBytes(SALT_BYTES).toString("hex");
  const derivedKey = crypto.scryptSync(plainPassword, salt, SCRYPT_KEY_LENGTH).toString("hex");
  return `${HASH_PREFIX}$${salt}$${derivedKey}`;
}

/**
 * Compara uma senha em texto plano com o hash scrypt armazenado em tempo constante (RNF16).
 *
 * @param {string} plainPassword Senha informada no login.
 * @param {string} storedHash Hash armazenado no banco.
 * @returns {boolean}
 */
export function verifyPassword(plainPassword, storedHash) {
  if (typeof plainPassword !== "string" || typeof storedHash !== "string") {
    return false;
  }

  const parts = storedHash.split("$");
  if (parts.length !== 3 || parts[0] !== HASH_PREFIX) {
    return false;
  }

  const [, salt, expectedHex] = parts;
  const expectedBuf = Buffer.from(expectedHex, "hex");
  const actualBuf = crypto.scryptSync(plainPassword, salt, expectedBuf.length);

  if (actualBuf.length !== expectedBuf.length) {
    return false;
  }
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
}

/**
 * Gera um token opaco criptograficamente aleatório (256 bits) e seu hash SHA-256 para persistência.
 *
 * @returns {{ token: string, tokenHash: string }}
 */
export function generateSessionToken() {
  const token = crypto.randomBytes(32).toString("base64url");
  return { token, tokenHash: hashToken(token) };
}

/**
 * Calcula o SHA-256 de um token Bearer para consulta segura na tabela sessoes.
 *
 * @param {string} token Token Bearer recebido no header Authorization.
 * @returns {string}
 */
export function hashToken(token) {
  return crypto.createHash("sha256").update(token).digest("hex");
}

/**
 * Compara duas strings sensíveis (ex.: chave de ingestão) em tempo constante.
 *
 * @param {string} a
 * @param {string} b
 * @returns {boolean}
 */
export function safeEqual(a, b) {
  if (typeof a !== "string" || typeof b !== "string") {
    return false;
  }
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) {
    return false;
  }
  return crypto.timingSafeEqual(bufA, bufB);
}
