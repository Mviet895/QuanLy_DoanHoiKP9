(function (global) {
  'use strict';

  const ENC_PREFIX = 'ENC_V1:';
  const VAULT_SALT_STORAGE_KEY = 'KP9_VAULT_SALT_V1';
  const PBKDF2_ITERATIONS = 100000;

  let activeCryptoKey = null;

  function isAvailable() {
    return Boolean(
      typeof global !== 'undefined' &&
      global.crypto &&
      global.crypto.subtle &&
      typeof global.TextEncoder === 'function' &&
      typeof global.TextDecoder === 'function'
    );
  }

  function isUnlocked() {
    return Boolean(activeCryptoKey);
  }

  function isEncryptedPayload(raw) {
    return typeof raw === 'string' && raw.startsWith(ENC_PREFIX);
  }

  function bytesToBase64(bytes) {
    let binary = '';
    const chunkSize = 0x8000;
    for (let i = 0; i < bytes.length; i += chunkSize) {
      const slice = bytes.subarray(i, i + chunkSize);
      binary += String.fromCharCode.apply(null, slice);
    }
    return global.btoa(binary);
  }

  function base64ToBytes(b64) {
    const binary = global.atob(String(b64 || ''));
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return bytes;
  }

  function getOrCreateSaltBytes(forceNew) {
    try {
      if (!forceNew) {
        const existing = global.localStorage.getItem(VAULT_SALT_STORAGE_KEY);
        if (existing) {
          const decoded = base64ToBytes(existing);
          if (decoded.length >= 16) return decoded;
        }
      }
      const salt = new Uint8Array(16);
      global.crypto.getRandomValues(salt);
      global.localStorage.setItem(VAULT_SALT_STORAGE_KEY, bytesToBase64(salt));
      return salt;
    } catch (e) {
      const fallbackSalt = new Uint8Array(16);
      global.crypto.getRandomValues(fallbackSalt);
      return fallbackSalt;
    }
  }

  async function deriveAesKeyFromPassword(password, saltBytes) {
    if (!isAvailable()) return null;
    const rawPass = String(password || '');
    if (!rawPass) return null;

    const encoder = new global.TextEncoder();
    const baseKey = await global.crypto.subtle.importKey(
      'raw',
      encoder.encode(rawPass),
      { name: 'PBKDF2' },
      false,
      ['deriveKey']
    );

    return global.crypto.subtle.deriveKey(
      {
        name: 'PBKDF2',
        salt: saltBytes,
        iterations: PBKDF2_ITERATIONS,
        hash: 'SHA-256'
      },
      baseKey,
      { name: 'AES-GCM', length: 256 },
      false,
      ['encrypt', 'decrypt']
    );
  }

  async function unlockWithPassword(password) {
    if (!isAvailable() || !password) {
      activeCryptoKey = null;
      return false;
    }
    try {
      const salt = getOrCreateSaltBytes(false);
      activeCryptoKey = await deriveAesKeyFromPassword(password, salt);
      return Boolean(activeCryptoKey);
    } catch (e) {
      activeCryptoKey = null;
      return false;
    }
  }

  function lock() {
    activeCryptoKey = null;
  }

  async function encryptStringWithKey(cryptoKey, plaintext) {
    if (!isAvailable() || !cryptoKey) return null;
    const encoder = new global.TextEncoder();
    const iv = new Uint8Array(12);
    global.crypto.getRandomValues(iv);

    const encryptedBuffer = await global.crypto.subtle.encrypt(
      { name: 'AES-GCM', iv },
      cryptoKey,
      encoder.encode(String(plaintext || ''))
    );

    const cipherBytes = new Uint8Array(encryptedBuffer);
    const combined = new Uint8Array(iv.length + cipherBytes.length);
    combined.set(iv, 0);
    combined.set(cipherBytes, iv.length);
    return ENC_PREFIX + bytesToBase64(combined);
  }

  async function decryptStringWithKey(cryptoKey, payload) {
    if (!isAvailable() || !cryptoKey || !isEncryptedPayload(payload)) {
      throw new Error('VAULT_UNAVAILABLE_OR_INVALID_PAYLOAD');
    }
    const rawBytes = base64ToBytes(payload.slice(ENC_PREFIX.length));
    if (rawBytes.length <= 12) {
      throw new Error('INVALID_CIPHER_LENGTH');
    }
    const iv = rawBytes.subarray(0, 12);
    const cipherBytes = rawBytes.subarray(12);
    const plainBuffer = await global.crypto.subtle.decrypt(
      { name: 'AES-GCM', iv },
      cryptoKey,
      cipherBytes
    );
    const decoder = new global.TextDecoder();
    return decoder.decode(plainBuffer);
  }

  async function encryptJson(value) {
    if (!isUnlocked()) return null;
    return encryptStringWithKey(activeCryptoKey, JSON.stringify(value));
  }

  async function tryDecryptStorageValue(rawValue) {
    if (rawValue === null || rawValue === undefined || rawValue === '') {
      return { ok: true, empty: true, data: null, locked: false, wasPlaintext: false };
    }
    if (isEncryptedPayload(rawValue)) {
      if (!isUnlocked()) {
        return { ok: false, empty: false, data: null, locked: true, wasPlaintext: false };
      }
      try {
        const plainJson = await decryptStringWithKey(activeCryptoKey, rawValue);
        return {
          ok: true,
          empty: false,
          data: JSON.parse(plainJson),
          locked: false,
          wasPlaintext: false
        };
      } catch (e) {
        return { ok: false, empty: false, data: null, locked: false, error: e, wasPlaintext: false };
      }
    }
    try {
      return {
        ok: true,
        empty: false,
        data: JSON.parse(rawValue),
        locked: false,
        wasPlaintext: true
      };
    } catch (e) {
      return { ok: false, empty: false, data: null, locked: false, error: e, wasPlaintext: false };
    }
  }

  async function rekeyVault(oldPassword, newPassword, storageKeys = []) {
    if (!isAvailable() || !newPassword) return false;
    try {
      let oldKey = activeCryptoKey;
      if (!oldKey && oldPassword) {
        const currentSalt = getOrCreateSaltBytes(false);
        oldKey = await deriveAesKeyFromPassword(oldPassword, currentSalt);
      }

      const decryptedEntries = {};
      for (const key of storageKeys) {
        const raw = global.localStorage.getItem(key);
        if (!raw) continue;
        if (isEncryptedPayload(raw)) {
          if (!oldKey) return false;
          const plainText = await decryptStringWithKey(oldKey, raw);
          decryptedEntries[key] = plainText;
        } else {
          decryptedEntries[key] = raw;
        }
      }

      const newSalt = getOrCreateSaltBytes(true);
      const newKey = await deriveAesKeyFromPassword(newPassword, newSalt);
      if (!newKey) return false;

      for (const key of Object.keys(decryptedEntries)) {
        const encrypted = await encryptStringWithKey(newKey, decryptedEntries[key]);
        if (encrypted) {
          global.localStorage.setItem(key, encrypted);
        }
      }

      activeCryptoKey = newKey;
      return true;
    } catch (e) {
      return false;
    }
  }

  async function encryptJsonWithPassword(password, value) {
    if (!isAvailable() || !password) return null;
    try {
      const salt = new Uint8Array(16);
      global.crypto.getRandomValues(salt);
      const key = await deriveAesKeyFromPassword(password, salt);
      if (!key) return null;
      const encPayload = await encryptStringWithKey(key, JSON.stringify(value));
      if (!encPayload) return null;
      return `ENC_U1:${bytesToBase64(salt)}:${encPayload}`;
    } catch (e) {
      return null;
    }
  }

  async function decryptJsonWithPassword(password, payload) {
    if (!isAvailable() || !password || typeof payload !== 'string' || !payload.startsWith('ENC_U1:')) {
      return null;
    }
    try {
      const parts = payload.split(':');
      if (parts.length < 3) return null;
      const salt = base64ToBytes(parts[1]);
      const innerPayload = parts.slice(2).join(':');
      const key = await deriveAesKeyFromPassword(password, salt);
      if (!key) return null;
      const plainJson = await decryptStringWithKey(key, innerPayload);
      return JSON.parse(plainJson);
    } catch (e) {
      return null;
    }
  }

  global.KP9_VAULT = Object.freeze({
    ENC_PREFIX,
    VAULT_SALT_STORAGE_KEY,
    isAvailable,
    isUnlocked,
    isEncryptedPayload,
    unlockWithPassword,
    lock,
    encryptJson,
    tryDecryptStorageValue,
    rekeyVault,
    encryptJsonWithPassword,
    decryptJsonWithPassword
  });
})(window);
