'use strict';

const fs = require('node:fs');
const path = require('node:path');
const { DatabaseSync } = require('node:sqlite');
const {
  resolveMasterKey,
  hashPasswordScrypt,
  encryptSensitiveField,
  decryptSensitiveField
} = require('./utils/crypto');

const DATABASE_DIR = path.resolve(__dirname, '..', 'database');
const DB_PATH = path.join(DATABASE_DIR, 'kp9.sqlite');

fs.mkdirSync(DATABASE_DIR, { recursive: true });
const masterKey = resolveMasterKey(DATABASE_DIR);
const db = new DatabaseSync(DB_PATH);

db.exec(`
  PRAGMA journal_mode = WAL;
  PRAGMA foreign_keys = ON;

  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    username TEXT NOT NULL COLLATE NOCASE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('ADMIN', 'USER')),
    person_key TEXT DEFAULT '',
    cccd_enc TEXT DEFAULT '',
    member_codes TEXT DEFAULT '',
    full_name TEXT DEFAULT '',
    role_summary TEXT DEFAULT '',
    org_scope TEXT DEFAULT 'MANUAL',
    is_cadre INTEGER NOT NULL DEFAULT 0,
    default_username TEXT DEFAULT '',
    status TEXT NOT NULL DEFAULT 'ACTIVE' CHECK(status IN ('ACTIVE', 'LOCKED')),
    source TEXT DEFAULT 'MANUAL',
    last_recovered_at TEXT DEFAULT '',
    updated_at TEXT NOT NULL
  );

  CREATE INDEX IF NOT EXISTS idx_users_username_role ON users(username COLLATE NOCASE, role);

  CREATE TABLE IF NOT EXISTS sessions (
    sid TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    username TEXT NOT NULL,
    role TEXT NOT NULL CHECK(role IN ('ADMIN', 'USER')),
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL,
    FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS members (
    id TEXT PRIMARY KEY,
    org_type TEXT NOT NULL CHECK(org_type IN ('doan', 'hoi')),
    person_key TEXT DEFAULT '',
    code TEXT DEFAULT '',
    card_number TEXT DEFAULT '',
    name TEXT NOT NULL,
    role TEXT DEFAULT '',
    activity_status TEXT DEFAULT 'Đang sinh hoạt',
    is_hoi_member INTEGER NOT NULL DEFAULT 0,
    data_consent INTEGER NOT NULL DEFAULT 0,
    data_consent_at TEXT DEFAULT '',
    doan_join_date TEXT DEFAULT '',
    avatar TEXT DEFAULT '',
    education TEXT DEFAULT '',
    occupation TEXT DEFAULT '',
    unit_config_json TEXT NOT NULL DEFAULT '{}',
    extra_json TEXT NOT NULL DEFAULT '{}',
    cccd_enc TEXT DEFAULT '',
    phone_enc TEXT DEFAULT '',
    dob_enc TEXT DEFAULT '',
    birth_place_enc TEXT DEFAULT '',
    hometown_enc TEXT DEFAULT '',
    political_theory_enc TEXT DEFAULT '',
    sort_order INTEGER NOT NULL DEFAULT 0,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS collections (
    key TEXT PRIMARY KEY,
    value_json TEXT NOT NULL,
    updated_at TEXT NOT NULL
  );

  CREATE TABLE IF NOT EXISTS audit_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    created_at TEXT NOT NULL,
    actor_username TEXT NOT NULL,
    actor_role TEXT NOT NULL,
    action TEXT NOT NULL,
    details TEXT NOT NULL,
    ip_address TEXT DEFAULT ''
  );

  CREATE TABLE IF NOT EXISTS media_files (
    category TEXT NOT NULL,
    id TEXT NOT NULL,
    file_name TEXT DEFAULT '',
    mime_type TEXT NOT NULL DEFAULT 'application/octet-stream',
    size INTEGER NOT NULL DEFAULT 0,
    data_blob BLOB NOT NULL,
    updated_at TEXT NOT NULL,
    PRIMARY KEY (category, id)
  );

  CREATE INDEX IF NOT EXISTS idx_sessions_expires ON sessions(expires_at);
  CREATE INDEX IF NOT EXISTS idx_members_org_sort ON members(org_type, sort_order);
  CREATE INDEX IF NOT EXISTS idx_members_person_key ON members(person_key);
`);

function seedInitialAccounts() {
  const nowIso = new Date().toISOString();
  const adminCount = db.prepare("SELECT COUNT(*) AS cnt FROM users WHERE role = 'ADMIN'").get().cnt;
  if (adminCount === 0) {
    const adminUser = String(process.env.INIT_ADMIN_USERNAME || 'kp9@phutho').trim();
    const adminPass = String(process.env.INIT_ADMIN_PASSWORD || 'Kp9@123');
    db.prepare(`
      INSERT INTO users (
        id, username, password_hash, role, person_key, cccd_enc, member_codes,
        full_name, role_summary, org_scope, is_cadre, default_username, status,
        source, last_recovered_at, updated_at
      ) VALUES (?, ?, ?, 'ADMIN', '', '', 'ADMIN-KP9', ?, ?, 'ADMIN', 1, ?, 'ACTIVE', 'SYSTEM_ADMIN', '', ?)
    `).run(
      'admin-kp9-root',
      adminUser,
      hashPasswordScrypt(adminPass),
      'Quản trị viên Chi đoàn & Chi hội KP9',
      'Thường trực Quản trị hệ thống',
      adminUser,
      nowIso
    );
  }

  const userCount = db.prepare("SELECT COUNT(*) AS cnt FROM users WHERE role = 'USER'").get().cnt;
  if (userCount === 0) {
    db.prepare(`
      INSERT INTO users (
        id, username, password_hash, role, person_key, cccd_enc, member_codes,
        full_name, role_summary, org_scope, is_cadre, default_username, status,
        source, last_recovered_at, updated_at
      ) VALUES (?, ?, ?, 'USER', '', '', 'USER-TEST', ?, ?, 'MANUAL', 0, ?, 'ACTIVE', 'SYSTEM_TEST', '', ?)
    `).run(
      'uacc-default-test',
      'doanvien@kp9',
      hashPasswordScrypt('Kp9@2026'),
      'Tài khoản Test Đoàn viên – Hội viên KP9',
      'Tài khoản dùng thử cổng USER',
      'doanvien@kp9',
      nowIso
    );
  }
}

seedInitialAccounts();

function writeAuditLog({ actorUsername, actorRole, action, details, ipAddress = '' }) {
  try {
    db.prepare(`
      INSERT INTO audit_logs (created_at, actor_username, actor_role, action, details, ip_address)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      new Date().toISOString(),
      String(actorUsername || 'anonymous'),
      String(actorRole || 'ANON'),
      String(action || 'EVENT'),
      String(details || ''),
      String(ipAddress || '')
    );
  } catch (err) {
    console.warn('Failed to write audit log:', err.message);
  }
}

function safeJsonParse(raw, fallback) {
  try {
    return raw ? JSON.parse(raw) : fallback;
  } catch (e) {
    return fallback;
  }
}

function memberToDbParams(member, orgType, sortOrder) {
  const m = member && typeof member === 'object' ? member : {};
  let unitConfigJson = '{}';
  try {
    unitConfigJson = JSON.stringify(m.unitConfig || {});
  } catch (e) {}

  const knownKeys = new Set([
    'id', 'personKey', 'code', 'cardNumber', 'name', 'role', 'activityStatus',
    'isHoiMember', 'dataConsent', 'dataConsentAt', 'doanJoinDate', 'avatar',
    'education', 'occupation', 'unitConfig', 'cccd', 'phone', 'dob',
    'birthPlace', 'hometown', 'politicalTheory'
  ]);
  const extra = {};
  for (const [k, v] of Object.entries(m)) {
    if (!knownKeys.has(k) && v !== undefined) extra[k] = v;
  }

  return {
    id: String(m.id || `${orgType}-${Date.now()}-${sortOrder}`),
    org_type: orgType,
    person_key: String(m.personKey || ''),
    code: String(m.code || ''),
    card_number: String(m.cardNumber || ''),
    name: String(m.name || ''),
    role: String(m.role || ''),
    activity_status: String(m.activityStatus || 'Đang sinh hoạt'),
    is_hoi_member: m.isHoiMember ? 1 : 0,
    data_consent: m.dataConsent ? 1 : 0,
    data_consent_at: String(m.dataConsentAt || ''),
    doan_join_date: String(m.doanJoinDate || ''),
    avatar: String(m.avatar || ''),
    education: String(m.education || ''),
    occupation: String(m.occupation || ''),
    unit_config_json: unitConfigJson,
    extra_json: JSON.stringify(extra),
    cccd_enc: encryptSensitiveField(m.cccd || '', masterKey),
    phone_enc: encryptSensitiveField(m.phone || '', masterKey),
    dob_enc: encryptSensitiveField(m.dob || '', masterKey),
    birth_place_enc: encryptSensitiveField(m.birthPlace || '', masterKey),
    hometown_enc: encryptSensitiveField(m.hometown || '', masterKey),
    political_theory_enc: encryptSensitiveField(m.politicalTheory || '', masterKey),
    sort_order: sortOrder,
    updated_at: new Date().toISOString()
  };
}

function dbRowToMember(row, includeSensitive = false) {
  if (!row) return null;
  const extra = safeJsonParse(row.extra_json, {});
  const unitConfig = safeJsonParse(row.unit_config_json, {});
  const base = {
    ...(extra && typeof extra === 'object' ? extra : {}),
    id: row.id,
    personKey: row.person_key || '',
    code: row.code || '',
    cardNumber: row.card_number || '',
    name: row.name || '',
    role: row.role || '',
    activityStatus: row.activity_status || 'Đang sinh hoạt',
    isHoiMember: Boolean(row.is_hoi_member),
    dataConsent: Boolean(row.data_consent),
    dataConsentAt: row.data_consent_at || '',
    doanJoinDate: row.doan_join_date || '',
    avatar: row.avatar || (row.org_type === 'hoi' ? 'assets/images/HoiVien.png' : 'assets/images/DoanVien.png'),
    education: row.education || '',
    occupation: row.occupation || '',
    unitConfig
  };

  if (includeSensitive) {
    base.cccd = decryptSensitiveField(row.cccd_enc, masterKey);
    base.phone = decryptSensitiveField(row.phone_enc, masterKey);
    base.dob = decryptSensitiveField(row.dob_enc, masterKey);
    base.birthPlace = decryptSensitiveField(row.birth_place_enc, masterKey);
    base.hometown = decryptSensitiveField(row.hometown_enc, masterKey);
    base.politicalTheory = decryptSensitiveField(row.political_theory_enc, masterKey);
  }
  return base;
}

function dbRowToPublicCadre(row) {
  if (!row) return null;
  return {
    id: row.id,
    personKey: row.person_key || '',
    code: row.code || '',
    name: row.name || '',
    role: row.role || '',
    activityStatus: row.activity_status || 'Đang sinh hoạt',
    avatar: row.avatar || (row.org_type === 'hoi' ? 'assets/images/HoiVien.png' : 'assets/images/DoanVien.png')
  };
}

function dbRowToUserAccountView(row) {
  if (!row) return null;
  return {
    id: row.id,
    personKey: row.person_key || '',
    cccd: decryptSensitiveField(row.cccd_enc, masterKey),
    memberCodes: row.member_codes || '',
    fullName: row.full_name || '',
    roleSummary: row.role_summary || '',
    orgScope: row.org_scope || 'MANUAL',
    isCadre: Boolean(row.is_cadre),
    username: row.username,
    passwordHash: row.password_hash,
    defaultUsername: row.default_username || row.username,
    status: row.status || 'ACTIVE',
    source: row.source || 'MANUAL',
    updatedAt: row.updated_at,
    lastRecoveredAt: row.last_recovered_at || ''
  };
}

function getCollectionValue(key, fallback = null) {
  const row = db.prepare('SELECT value_json FROM collections WHERE key = ?').get(key);
  if (!row) return fallback;
  return safeJsonParse(row.value_json, fallback);
}

function setCollectionValue(key, value) {
  const json = JSON.stringify(value);
  db.prepare(`
    INSERT INTO collections (key, value_json, updated_at)
    VALUES (?, ?, ?)
    ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json, updated_at = excluded.updated_at
  `).run(key, json, new Date().toISOString());
}

module.exports = {
  db,
  DB_PATH,
  DATABASE_DIR,
  masterKey,
  writeAuditLog,
  memberToDbParams,
  dbRowToMember,
  dbRowToPublicCadre,
  dbRowToUserAccountView,
  getCollectionValue,
  setCollectionValue
};
