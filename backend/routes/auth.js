'use strict';

const express = require('express');
const rateLimit = require('express-rate-limit');
const { db, writeAuditLog } = require('../db');
const {
  verifyPasswordHash,
  hashPasswordScrypt,
  generateSessionId
} = require('../utils/crypto');
const {
  SESSION_COOKIE_NAME,
  IDLE_TIMEOUT_MS,
  noStoreHeaders,
  getCookieOptions,
  clearSessionCookie,
  resolveSessionFromRequest,
  requireAuth
} = require('../middleware/auth');

const router = express.Router();

const loginRateLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 15,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) => {
    noStoreHeaders(req, res, () => {
      res.status(429).json({
        ok: false,
        error: 'Quá nhiều lần đăng nhập thất bại từ địa chỉ này. Vui lòng thử lại sau 5 phút.'
      });
    });
  }
});

router.use(noStoreHeaders);

router.post('/login', loginRateLimiter, (req, res) => {
  const username = String(req.body?.username || '').trim();
  const password = String(req.body?.password || '');
  const requestedPortal = req.body?.portalRole === 'USER' ? 'USER' : 'ADMIN';
  const ip = req.ip || '';

  if (!username || !password) {
    return res.status(400).json({ ok: false, error: 'Vui lòng nhập đầy đủ tên đăng nhập và mật khẩu.' });
  }

  const candidates = db.prepare('SELECT * FROM users WHERE username = ? COLLATE NOCASE AND role = ?').all(username, requestedPortal);
  if (!candidates || candidates.length === 0) {
    writeAuditLog({
      actorUsername: username,
      actorRole: requestedPortal,
      action: 'LOGIN_FAIL',
      details: `Sai tài khoản hoặc sai cổng đăng nhập (${requestedPortal})`,
      ipAddress: ip
    });
    return res.status(401).json({ ok: false, error: 'Tên đăng nhập hoặc mật khẩu không chính xác.' });
  }

  let matchedUser = null;
  let matchedLockedUser = null;
  let needsRehash = false;
  for (const cand of candidates) {
    const check = verifyPasswordHash(password, cand.password_hash);
    if (!check.valid) continue;
    if (cand.status === 'LOCKED') {
      matchedLockedUser = cand;
      continue;
    }
    matchedUser = cand;
    needsRehash = check.needsRehash;
    break;
  }

  if (!matchedUser && matchedLockedUser) {
    writeAuditLog({
      actorUsername: matchedLockedUser.username,
      actorRole: matchedLockedUser.role,
      action: 'LOGIN_LOCKED_ATTEMPT',
      details: 'Thử đăng nhập vào tài khoản đang bị khóa',
      ipAddress: ip
    });
    return res.status(403).json({
      ok: false,
      lockedAccount: true,
      username: matchedLockedUser.username,
      fullName: matchedLockedUser.full_name,
      error: `Tài khoản "${matchedLockedUser.username}" hiện đang bị ADMIN tạm khóa.`
    });
  }

  if (!matchedUser) {
    writeAuditLog({
      actorUsername: username,
      actorRole: requestedPortal,
      action: 'LOGIN_FAIL',
      details: 'Nhập sai mật khẩu',
      ipAddress: ip
    });
    return res.status(401).json({ ok: false, error: 'Tên đăng nhập hoặc mật khẩu không chính xác.' });
  }

  const user = matchedUser;
  if (needsRehash) {
    db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?')
      .run(hashPasswordScrypt(password), new Date().toISOString(), user.id);
  }

  const sid = generateSessionId();
  const now = Date.now();
  db.prepare(`
    INSERT INTO sessions (sid, user_id, username, role, created_at, expires_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(sid, user.id, user.username, user.role, now, now + IDLE_TIMEOUT_MS);

  writeAuditLog({
    actorUsername: user.username,
    actorRole: user.role,
    action: 'LOGIN_SUCCESS',
    details: `${user.role} đăng nhập cổng web qua API`,
    ipAddress: ip
  });

  res.cookie(SESSION_COOKIE_NAME, sid, getCookieOptions(req));
  return res.json({
    ok: true,
    user: {
      accountId: user.id,
      username: user.username,
      loginUsername: user.username,
      portalRole: user.role,
      fullName: user.full_name || '',
      roleSummary: user.role_summary || '',
      scopeId: 'kp-9',
      scopeLabel: user.role === 'USER' && user.full_name
        ? `${user.full_name} — Đoàn viên – Hội viên Khu phố 9 — Phường Phú Thọ`
        : 'Chi đoàn & Chi hội Khu phố 9 — Phường Phú Thọ'
    }
  });
});

router.post('/logout', (req, res) => {
  const auth = resolveSessionFromRequest(req);
  if (auth) {
    db.prepare('DELETE FROM sessions WHERE sid = ?').run(auth.sid);
    writeAuditLog({
      actorUsername: auth.user.username,
      actorRole: auth.user.role,
      action: 'LOGOUT',
      details: 'Đăng xuất phiên làm việc',
      ipAddress: req.ip || ''
    });
  }
  clearSessionCookie(req, res);
  res.json({ ok: true });
});

router.get('/session', (req, res) => {
  const auth = resolveSessionFromRequest(req);
  if (!auth) {
    clearSessionCookie(req, res);
    return res.json({ ok: true, authenticated: false });
  }
  res.cookie(SESSION_COOKIE_NAME, auth.sid, getCookieOptions(req));
  return res.json({
    ok: true,
    authenticated: true,
    user: {
      accountId: auth.user.id,
      username: auth.user.username,
      loginUsername: auth.user.username,
      portalRole: auth.user.role,
      fullName: auth.user.fullName,
      roleSummary: auth.user.roleSummary,
      scopeId: 'kp-9'
    }
  });
});

router.post('/change-username', requireAuth, (req, res) => {
  const currentPassword = String(req.body?.currentPassword || '');
  const newUsername = String(req.body?.newUsername || '').trim();
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.auth.user.id);
  if (!user) return res.status(404).json({ ok: false, error: 'Không tìm thấy tài khoản.' });

  const check = verifyPasswordHash(currentPassword, user.password_hash);
  if (!check.valid) {
    return res.status(401).json({ ok: false, error: 'Mật khẩu hiện tại không chính xác.' });
  }
  if (!newUsername || newUsername.length < 4 || /\s/.test(newUsername)) {
    return res.status(400).json({ ok: false, error: 'Username mới phải từ 4 ký tự trở lên và không chứa khoảng trắng.' });
  }

  const dup = db.prepare('SELECT id FROM users WHERE username = ? COLLATE NOCASE AND role = ? AND id != ?').get(newUsername, user.role, user.id);
  if (dup) {
    return res.status(409).json({ ok: false, error: `Username "${newUsername}" đã được sử dụng.` });
  }

  const nowIso = new Date().toISOString();
  db.prepare('UPDATE users SET username = ?, updated_at = ? WHERE id = ?').run(newUsername, nowIso, user.id);
  db.prepare('UPDATE sessions SET username = ? WHERE user_id = ?').run(newUsername, user.id);

  writeAuditLog({
    actorUsername: newUsername,
    actorRole: user.role,
    action: user.role === 'ADMIN' ? 'UPDATE_USERNAME' : 'USER_SELF_UPDATE_USERNAME',
    details: `Đổi username "${user.username}" -> "${newUsername}"`,
    ipAddress: req.ip || ''
  });

  res.json({ ok: true, username: newUsername });
});

router.post('/change-password', requireAuth, (req, res) => {
  const currentPassword = String(req.body?.currentPassword || '');
  const newPassword = String(req.body?.newPassword || '');
  const user = db.prepare('SELECT * FROM users WHERE id = ?').get(req.auth.user.id);
  if (!user) return res.status(404).json({ ok: false, error: 'Không tìm thấy tài khoản.' });

  const check = verifyPasswordHash(currentPassword, user.password_hash);
  if (!check.valid) {
    return res.status(401).json({ ok: false, error: 'Mật khẩu hiện tại không chính xác.' });
  }

  if (user.role === 'ADMIN') {
    if (newPassword.length < 8 || !/[A-Za-z]/.test(newPassword) || !/\d/.test(newPassword)) {
      return res.status(400).json({ ok: false, error: 'Mật khẩu ADMIN phải tối thiểu 8 ký tự, gồm cả chữ và số.' });
    }
  } else if (newPassword.length < 6 || /\s/.test(newPassword)) {
    return res.status(400).json({ ok: false, error: 'Mật khẩu USER phải từ 6 ký tự trở lên và không chứa khoảng trắng.' });
  }

  const nextHash = hashPasswordScrypt(newPassword);
  db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?')
    .run(nextHash, new Date().toISOString(), user.id);

  writeAuditLog({
    actorUsername: user.username,
    actorRole: user.role,
    action: user.role === 'ADMIN' ? 'UPDATE_PASSWORD' : 'USER_SELF_UPDATE_PASSWORD',
    details: 'Tự thay đổi mật khẩu đăng nhập',
    ipAddress: req.ip || ''
  });

  res.json({ ok: true });
});

module.exports = router;
