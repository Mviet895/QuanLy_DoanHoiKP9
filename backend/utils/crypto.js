'use strict';

const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');

const ENC_PREFIX = 'GCM_V1:';
const SCRYPT_PREFIX = 'scrypt$';
const LEGACY_SHA256_PREFIX = 'sha256$';

function resolveMasterKey(databaseDir) {
  const envHex = String(process.env.MASTER_ENCRYPTION_KEY || '').trim();
  if (/^[0-9a-fA-F]{64}$/.test(envHex)) {
    return Buffer.from(envHex, 'hex');
  }
  if (process.env.NODE_ENV === 'production') {
    throw new Error('MASTER_ENCRYPTION_KEY (64 hex chars / 32 bytes) is required in production.');
  }

  fs.mkdirSync(databaseDir, { recursive: true });
  const keyFilePath = path.join(databaseDir, '.dev_master.key');
  if (fs.existsSync(keyFilePath)) {
    const fileHex = fs.readFileSync(keyFilePath, 'utf8').trim();
    if (/^[0-9a-fA-F]{64}$/.test(fileHex)) {
      return Buffer.from(fileHex, 'hex');
    }
  }

  const generatedHex = crypto.randomBytes(32).toString('hex');
  fs.writeFileSync(keyFilePath, `${generatedHex}\n`, { encoding: 'utf8', mode: 0o600 });
  return Buffer.from(generatedHex, 'hex');
}

function hashPasswordScrypt(password) {
  const raw = String(password || '');
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(raw, salt, 64).toString('hex');
  return `${SCRYPT_PREFIX}${salt}$${derived}`;
}

function verifyPasswordHash(password, storedHash) {
  const raw = String(password || '');
  const stored = String(storedHash || '');
  if (!raw || !stored) return { valid: false, needsRehash: false };

  if (stored.startsWith(SCRYPT_PREFIX)) {
    const parts = stored.split('$');
    if (parts.length !== 3) return { valid: false, needsRehash: false };
    const [, salt, hexDigest] = parts;
    if (!salt || !hexDigest) return { valid: false, needsRehash: false };
    const actual = crypto.scryptSync(raw, salt, 64);
    const expected = Buffer.from(hexDigest, 'hex');
    if (actual.length !== expected.length) return { valid: false, needsRehash: false };
    return {
      valid: crypto.timingSafeEqual(actual, expected),
      needsRehash: false
    };
  }

  if (stored.startsWith(LEGACY_SHA256_PREFIX) || /^[0-9a-f]{64}$/i.test(stored)) {
    const expectedHex = stored.startsWith(LEGACY_SHA256_PREFIX)
      ? stored.slice(LEGACY_SHA256_PREFIX.length)
      : stored;
    const actual = crypto.createHash('sha256').update(raw, 'utf8').digest();
    const expected = Buffer.from(expectedHex, 'hex');
    if (actual.length !== expected.length) return { valid: false, needsRehash: false };
    return {
      valid: crypto.timingSafeEqual(actual, expected),
      needsRehash: true
    };
  }

  return { valid: false, needsRehash: false };
}

function encryptSensitiveField(value, masterKey) {
  const plain = String(value === undefined || value === null ? '' : value);
  if (!plain) return '';
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', masterKey, iv);
  const encrypted = Buffer.concat([cipher.update(plain, 'utf8'), cipher.final()]);
  const authTag = cipher.getAuthTag();
  const packed = Buffer.concat([iv, authTag, encrypted]).toString('base64');
  return `${ENC_PREFIX}${packed}`;
}

function decryptSensitiveField(payload, masterKey) {
  const raw = String(payload || '');
  if (!raw) return '';
  if (!raw.startsWith(ENC_PREFIX)) return raw;
  const buf = Buffer.from(raw.slice(ENC_PREFIX.length), 'base64');
  if (buf.length <= 28) return '';
  const iv = buf.subarray(0, 12);
  const authTag = buf.subarray(12, 28);
  const cipherText = buf.subarray(28);
  const decipher = crypto.createDecipheriv('aes-256-gcm', masterKey, iv);
  decipher.setAuthTag(authTag);
  return Buffer.concat([decipher.update(cipherText), decipher.final()]).toString('utf8');
}

function generateSessionId() {
  return crypto.randomBytes(32).toString('hex');
}

function generateStrongTemporaryPassword() {
  const num = crypto.randomInt(1000, 9999);
  return `Kp9@${num}`;
}

module.exports = {
  ENC_PREFIX,
  SCRYPT_PREFIX,
  LEGACY_SHA256_PREFIX,
  resolveMasterKey,
  hashPasswordScrypt,
  verifyPasswordHash,
  encryptSensitiveField,
  decryptSensitiveField,
  generateSessionId,
  generateStrongTemporaryPassword
};
