'use strict';

const express = require('express');
const {
  db,
  masterKey,
  writeAuditLog,
  memberToDbParams,
  dbRowToMember,
  dbRowToUserAccountView,
  getCollectionValue,
  setCollectionValue
} = require('../db');
const {
  hashPasswordScrypt,
  encryptSensitiveField,
  generateStrongTemporaryPassword
} = require('../utils/crypto');
const { noStoreHeaders, requireAdmin } = require('../middleware/auth');

const router = express.Router();

const ALLOWED_MEDIA_CATEGORIES = new Set([
  'avatars',
  'songs',
  'ward_docs',
  'calendar_images',
  'calendar_trailers',
  'social_media'
]);

const ALLOWED_COLLECTION_KEYS = new Set([
  'ward_docs',
  'calendar_events',
  'songs',
  'cadre_term',
  'social_posts',
  'social_profile',
  'export_header_doan',
  'export_header_hoi'
]);

router.use(noStoreHeaders);
router.use(requireAdmin);

function insertMemberRows(orgType, list) {
  db.prepare('DELETE FROM members WHERE org_type = ?').run(orgType);
  const stmt = db.prepare(`
    INSERT INTO members (
      id, org_type, person_key, code, card_number, name, role,
      activity_status, is_hoi_member, data_consent, data_consent_at,
      doan_join_date, avatar, education, occupation, unit_config_json, extra_json,
      cccd_enc, phone_enc, dob_enc, birth_place_enc, hometown_enc,
      political_theory_enc, sort_order, updated_at
    ) VALUES (
      ?, ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?,
      ?, ?, ?, ?, ?, ?,
      ?, ?, ?, ?, ?,
      ?, ?, ?
    )
  `);

  list.forEach((member, idx) => {
    const p = memberToDbParams(member, orgType, idx);
    stmt.run(
      p.id, p.org_type, p.person_key, p.code, p.card_number, p.name, p.role,
      p.activity_status, p.is_hoi_member, p.data_consent, p.data_consent_at,
      p.doan_join_date, p.avatar, p.education, p.occupation, p.unit_config_json, p.extra_json,
      p.cccd_enc, p.phone_enc, p.dob_enc, p.birth_place_enc, p.hometown_enc,
      p.political_theory_enc, p.sort_order, p.updated_at
    );
  });
}

router.get('/bootstrap', (req, res) => {
  const doanRows = db.prepare("SELECT * FROM members WHERE org_type = 'doan' ORDER BY sort_order ASC").all();
  const hoiRows = db.prepare("SELECT * FROM members WHERE org_type = 'hoi' ORDER BY sort_order ASC").all();
  const userRows = db.prepare("SELECT * FROM users WHERE role = 'USER' ORDER BY updated_at DESC").all();
  const auditCount = db.prepare('SELECT COUNT(*) AS cnt FROM audit_logs').get().cnt;

  res.json({
    ok: true,
    doanMembers: doanRows.map((r) => dbRowToMember(r, true)),
    hoiMembers: hoiRows.map((r) => dbRowToMember(r, true)),
    userAccounts: userRows.map(dbRowToUserAccountView),
    collections: {
      wardDocs: getCollectionValue('ward_docs', null),
      calendarEvents: getCollectionValue('calendar_events', null),
      songs: getCollectionValue('songs', null),
      cadreTerm: getCollectionValue('cadre_term', null),
      socialPosts: getCollectionValue('social_posts', null),
      socialProfile: getCollectionValue('social_profile', null),
      exportHeaderDoan: getCollectionValue('export_header_doan', null),
      exportHeaderHoi: getCollectionValue('export_header_hoi', null)
    },
    auditLogsCount: auditCount
  });
});

router.put('/roster', (req, res) => {
  const hasDoan = Array.isArray(req.body?.doanMembers);
  const hasHoi = Array.isArray(req.body?.hoiMembers);
  if (!hasDoan && !hasHoi) {
    return res.status(400).json({ ok: false, error: 'Thiếu danh sách doanMembers hoặc hoiMembers.' });
  }

  try {
    db.exec('BEGIN');
    if (hasDoan) insertMemberRows('doan', req.body.doanMembers);
    if (hasHoi) insertMemberRows('hoi', req.body.hoiMembers);
    db.exec('COMMIT');
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch (e) {}
    return res.status(500).json({ ok: false, error: 'Lỗi ghi danh sách vào CSDL SQLite.' });
  }

  writeAuditLog({
    actorUsername: req.auth.user.username,
    actorRole: 'ADMIN',
    action: 'SAVE_ROSTER',
    details: `Lưu hồ sơ mã hóa AES-256-GCM (Đoàn: ${hasDoan ? req.body.doanMembers.length : '-'}, Hội: ${hasHoi ? req.body.hoiMembers.length : '-'})`,
    ipAddress: req.ip || ''
  });

  return res.json({ ok: true });
});

router.get('/accounts', (req, res) => {
  const rows = db.prepare("SELECT * FROM users WHERE role = 'USER' ORDER BY updated_at DESC").all();
  res.json({ ok: true, accounts: rows.map(dbRowToUserAccountView) });
});

router.post('/accounts', (req, res) => {
  const body = req.body || {};
  const username = String(body.username || '').trim();
  const password = String(body.password || '');
  const fullName = String(body.fullName || '').trim();
  if (!username || username.length < 4 || /\s/.test(username)) {
    return res.status(400).json({ ok: false, error: 'Username phải từ 4 ký tự trở lên và không chứa khoảng trắng.' });
  }
  if (!password || password.length < 6) {
    return res.status(400).json({ ok: false, error: 'Mật khẩu khởi tạo phải tối thiểu 6 ký tự.' });
  }

  const dup = db.prepare('SELECT id FROM users WHERE username = ? COLLATE NOCASE').get(username);
  if (dup) {
    return res.status(409).json({ ok: false, error: `Username "${username}" đã tồn tại.` });
  }

  const id = String(body.id || `uacc-${Date.now()}-${Math.floor(Math.random() * 10000)}`);
  const nowIso = new Date().toISOString();
  const passwordHash = hashPasswordScrypt(password);

  db.prepare(`
    INSERT INTO users (
      id, username, password_hash, role, person_key, cccd_enc, member_codes,
      full_name, role_summary, org_scope, is_cadre, default_username, status,
      source, last_recovered_at, updated_at
    ) VALUES (?, ?, ?, 'USER', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, '', ?)
  `).run(
    id,
    username,
    passwordHash,
    String(body.personKey || ''),
    encryptSensitiveField(body.cccd || '', masterKey),
    String(body.memberCodes || ''),
    fullName,
    String(body.roleSummary || 'Đoàn viên – Hội viên'),
    String(body.orgScope || 'MANUAL'),
    body.isCadre ? 1 : 0,
    username,
    body.status === 'LOCKED' ? 'LOCKED' : 'ACTIVE',
    String(body.source || 'MANUAL'),
    nowIso
  );

  writeAuditLog({
    actorUsername: req.auth.user.username,
    actorRole: 'ADMIN',
    action: 'CREATE_USER_ACCOUNT',
    details: `Tạo tài khoản USER "${username}" (${fullName})`,
    ipAddress: req.ip || ''
  });

  const row = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  res.status(201).json({
    ok: true,
    account: dbRowToUserAccountView(row),
    oneTimePassword: password
  });
});

router.put('/accounts/:id', (req, res) => {
  const { id } = req.params;
  const existing = db.prepare("SELECT * FROM users WHERE id = ? AND role = 'USER'").get(id);
  if (!existing) {
    return res.status(404).json({ ok: false, error: 'Không tìm thấy tài khoản USER.' });
  }

  const body = req.body || {};
  const nextUsername = body.username !== undefined ? String(body.username).trim() : existing.username;
  if (!nextUsername || nextUsername.length < 4 || /\s/.test(nextUsername)) {
    return res.status(400).json({ ok: false, error: 'Username không hợp lệ.' });
  }
  const dup = db.prepare('SELECT id FROM users WHERE username = ? COLLATE NOCASE AND id != ?').get(nextUsername, id);
  if (dup) {
    return res.status(409).json({ ok: false, error: `Username "${nextUsername}" đã được dùng.` });
  }

  const newPw = body.password ? String(body.password) : '';
  if (newPw && newPw.length < 6) {
    return res.status(400).json({ ok: false, error: 'Mật khẩu mới phải từ 6 ký tự trở lên.' });
  }
  const nextHash = newPw ? hashPasswordScrypt(newPw) : existing.password_hash;
  const nextStatus = body.status === 'LOCKED' ? 'LOCKED' : (body.status === 'ACTIVE' ? 'ACTIVE' : existing.status);
  const nowIso = new Date().toISOString();

  db.prepare(`
    UPDATE users SET
      username = ?, password_hash = ?, full_name = ?, role_summary = ?,
      member_codes = ?, is_cadre = ?, status = ?, updated_at = ?
    WHERE id = ?
  `).run(
    nextUsername,
    nextHash,
    body.fullName !== undefined ? String(body.fullName).trim() : existing.full_name,
    body.roleSummary !== undefined ? String(body.roleSummary).trim() : existing.role_summary,
    body.memberCodes !== undefined ? String(body.memberCodes).trim() : existing.member_codes,
    body.isCadre !== undefined ? (body.isCadre ? 1 : 0) : existing.is_cadre,
    nextStatus,
    nowIso,
    id
  );

  if (nextStatus === 'LOCKED') {
    db.prepare('DELETE FROM sessions WHERE user_id = ?').run(id);
  }

  writeAuditLog({
    actorUsername: req.auth.user.username,
    actorRole: 'ADMIN',
    action: 'UPDATE_USER_ACCOUNT',
    details: `Cập nhật tài khoản USER "${nextUsername}" (${nextStatus})`,
    ipAddress: req.ip || ''
  });

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  res.json({
    ok: true,
    account: dbRowToUserAccountView(updated),
    oneTimePassword: newPw || null
  });
});

router.post('/accounts/:id/recover', (req, res) => {
  const { id } = req.params;
  const existing = db.prepare("SELECT * FROM users WHERE id = ? AND role = 'USER'").get(id);
  if (!existing) {
    return res.status(404).json({ ok: false, error: 'Không tìm thấy tài khoản USER.' });
  }

  const mode = ['username', 'password', 'both'].includes(req.body?.mode) ? req.body.mode : 'password';
  let nextUsername = existing.username;
  let nextHash = existing.password_hash;
  let issuedPassword = '';

  if (mode === 'username' || mode === 'both') {
    const val = String(req.body?.newUsername || 'kp9@phutho').trim();
    if (!val || val.length < 4 || /\s/.test(val)) {
      return res.status(400).json({ ok: false, error: 'Username khôi phục không hợp lệ.' });
    }
    if (val.toLowerCase() !== 'kp9@phutho') {
      const dup = db.prepare("SELECT id FROM users WHERE username = ? COLLATE NOCASE AND role = 'USER' AND id != ?").get(val, id);
      if (dup) {
        return res.status(409).json({ ok: false, error: `Username "${val}" đã được dùng.` });
      }
    }
    nextUsername = val;
  }

  if (mode === 'password' || mode === 'both') {
    const pw = String(req.body?.newPassword || '').trim() || 'Kp9@123';
    if (pw.length < 6) {
      return res.status(400).json({ ok: false, error: 'Mật khẩu khôi phục phải tối thiểu 6 ký tự.' });
    }
    issuedPassword = pw;
    nextHash = hashPasswordScrypt(pw);
  }

  const nowIso = new Date().toISOString();
  db.prepare(`
    UPDATE users SET
      username = ?, password_hash = ?, status = 'ACTIVE', updated_at = ?, last_recovered_at = ?
    WHERE id = ?
  `).run(nextUsername, nextHash, nowIso, nowIso, id);

  writeAuditLog({
    actorUsername: req.auth.user.username,
    actorRole: 'ADMIN',
    action: 'RECOVER_USER_ACCOUNT',
    details: `Khôi phục (${mode}) cho tài khoản "${existing.full_name}" -> username: ${nextUsername}`,
    ipAddress: req.ip || ''
  });

  const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(id);
  res.json({
    ok: true,
    account: dbRowToUserAccountView(updated),
    issuedUsername: nextUsername,
    issuedPassword: issuedPassword || null
  });
});

router.delete('/accounts/:id', (req, res) => {
  const { id } = req.params;
  const existing = db.prepare("SELECT * FROM users WHERE id = ? AND role = 'USER'").get(id);
  if (!existing) {
    return res.status(404).json({ ok: false, error: 'Không tìm thấy tài khoản USER để xóa.' });
  }
  db.prepare('DELETE FROM sessions WHERE user_id = ?').run(id);
  db.prepare("DELETE FROM users WHERE id = ? AND role = 'USER'").run(id);

  writeAuditLog({
    actorUsername: req.auth.user.username,
    actorRole: 'ADMIN',
    action: 'DELETE_USER_ACCOUNT',
    details: `Xóa tài khoản USER "${existing.username}" (${existing.full_name})`,
    ipAddress: req.ip || ''
  });

  res.json({ ok: true });
});

router.post('/accounts/sync', (req, res) => {
  const accountsInput = Array.isArray(req.body?.accounts) ? req.body.accounts : null;
  if (!accountsInput) {
    return res.status(400).json({ ok: false, error: 'Thiếu danh sách accounts để đồng bộ.' });
  }

  const issuedCredentials = [];
  const nowIso = new Date().toISOString();

  try {
    db.exec('BEGIN');
    const existingUsers = db.prepare("SELECT * FROM users WHERE role = 'USER'").all();
    const existingById = new Map(existingUsers.map((u) => [u.id, u]));
    const keepIds = new Set();

    for (const item of accountsInput) {
      if (!item || !item.username) continue;
      const id = String(item.id || `uacc-${Date.now()}-${Math.floor(Math.random() * 10000)}`);
      const prev = existingById.get(id);
      keepIds.add(id);

      let finalHash = prev?.password_hash || '';
      if (item.newRawPassword) {
        finalHash = hashPasswordScrypt(String(item.newRawPassword));
        issuedCredentials.push({ id, username: item.username, password: String(item.newRawPassword) });
      } else if (!finalHash) {
        if (item.passwordHash && /^[0-9a-f]{64}$/i.test(String(item.passwordHash))) {
          finalHash = `sha256$${String(item.passwordHash).toLowerCase()}`;
        } else {
          const tempPw = generateStrongTemporaryPassword();
          finalHash = hashPasswordScrypt(tempPw);
          issuedCredentials.push({ id, username: item.username, password: tempPw });
        }
      }

      db.prepare(`
        INSERT INTO users (
          id, username, password_hash, role, person_key, cccd_enc, member_codes,
          full_name, role_summary, org_scope, is_cadre, default_username, status,
          source, last_recovered_at, updated_at
        ) VALUES (?, ?, ?, 'USER', ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        ON CONFLICT(id) DO UPDATE SET
          username = excluded.username,
          password_hash = excluded.password_hash,
          person_key = excluded.person_key,
          cccd_enc = excluded.cccd_enc,
          member_codes = excluded.member_codes,
          full_name = excluded.full_name,
          role_summary = excluded.role_summary,
          org_scope = excluded.org_scope,
          is_cadre = excluded.is_cadre,
          default_username = excluded.default_username,
          status = excluded.status,
          source = excluded.source,
          last_recovered_at = excluded.last_recovered_at,
          updated_at = excluded.updated_at
      `).run(
        id,
        String(item.username).trim(),
        finalHash,
        String(item.personKey || ''),
        encryptSensitiveField(item.cccd || '', masterKey),
        String(item.memberCodes || ''),
        String(item.fullName || ''),
        String(item.roleSummary || ''),
        String(item.orgScope || 'MANUAL'),
        item.isCadre ? 1 : 0,
        String(item.defaultUsername || item.username).trim(),
        item.status === 'LOCKED' ? 'LOCKED' : 'ACTIVE',
        String(item.source || 'AUTO_ROSTER'),
        String(item.lastRecoveredAt || ''),
        nowIso
      );
    }

    for (const oldRow of existingUsers) {
      if (!keepIds.has(oldRow.id)) {
        db.prepare('DELETE FROM sessions WHERE user_id = ?').run(oldRow.id);
        db.prepare("DELETE FROM users WHERE id = ? AND role = 'USER'").run(oldRow.id);
      }
    }
    db.exec('COMMIT');
  } catch (err) {
    try { db.exec('ROLLBACK'); } catch (e) {}
    return res.status(500).json({ ok: false, error: 'Lỗi đồng bộ danh sách tài khoản USER trên SQLite.' });
  }

  writeAuditLog({
    actorUsername: req.auth.user.username,
    actorRole: 'ADMIN',
    action: 'SYNC_USER_ACCOUNTS',
    details: `Đồng bộ ${accountsInput.length} tài khoản USER (cấp mới: ${issuedCredentials.length})`,
    ipAddress: req.ip || ''
  });

  const rows = db.prepare("SELECT * FROM users WHERE role = 'USER' ORDER BY updated_at DESC").all();
  res.json({
    ok: true,
    accounts: rows.map(dbRowToUserAccountView),
    issuedCredentials
  });
});

router.put('/collections/:key', (req, res) => {
  const key = String(req.params.key || '').trim();
  if (!ALLOWED_COLLECTION_KEYS.has(key)) {
    return res.status(400).json({ ok: false, error: 'Khóa dữ liệu không hợp lệ.' });
  }
  const value = req.body?.value;
  if (value === undefined) {
    return res.status(400).json({ ok: false, error: 'Thiếu trường value.' });
  }
  setCollectionValue(key, value);
  writeAuditLog({
    actorUsername: req.auth.user.username,
    actorRole: 'ADMIN',
    action: 'UPDATE_COLLECTION',
    details: `Cập nhật bộ dữ liệu "${key}"`,
    ipAddress: req.ip || ''
  });
  res.json({ ok: true });
});

router.get('/audit-logs', (req, res) => {
  const rows = db.prepare('SELECT * FROM audit_logs ORDER BY id DESC LIMIT 200').all();
  res.json({ ok: true, logs: rows });
});

router.post('/media/:category/:id', express.raw({ type: '*/*', limit: '60mb' }), (req, res) => {
  const category = String(req.params.category || '').trim();
  const id = String(req.params.id || '').trim();
  if (!ALLOWED_MEDIA_CATEGORIES.has(category) || !id) {
    return res.status(400).json({ ok: false, error: 'Danh mục hoặc mã tệp media không hợp lệ.' });
  }
  const buf = Buffer.isBuffer(req.body) ? req.body : Buffer.alloc(0);
  if (buf.length === 0) {
    return res.status(400).json({ ok: false, error: 'Nội dung tệp tải lên rỗng.' });
  }

  let fileName = 'file';
  try {
    fileName = decodeURIComponent(String(req.headers['x-file-name'] || 'file'));
  } catch (e) {
    fileName = String(req.headers['x-file-name'] || 'file');
  }
  const mimeType = String(req.headers['x-mime-type'] || 'application/octet-stream').slice(0, 120);

  db.prepare(`
    INSERT INTO media_files (category, id, file_name, mime_type, size, data_blob, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(category, id) DO UPDATE SET
      file_name = excluded.file_name,
      mime_type = excluded.mime_type,
      size = excluded.size,
      data_blob = excluded.data_blob,
      updated_at = excluded.updated_at
  `).run(category, id, fileName, mimeType, buf.length, buf, new Date().toISOString());

  res.json({ ok: true, category, id, size: buf.length });
});

router.delete('/media/:category/:id', (req, res) => {
  const category = String(req.params.category || '').trim();
  const id = String(req.params.id || '').trim();
  if (!ALLOWED_MEDIA_CATEGORIES.has(category) || !id) {
    return res.status(400).json({ ok: false, error: 'Danh mục hoặc mã tệp media không hợp lệ.' });
  }
  db.prepare('DELETE FROM media_files WHERE category = ? AND id = ?').run(category, id);
  res.json({ ok: true });
});

module.exports = router;
