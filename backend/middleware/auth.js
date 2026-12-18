'use strict';

const { db } = require('../db');

const SESSION_COOKIE_NAME = 'kp9_sid';
const IDLE_TIMEOUT_MS = 7 * 24 * 60 * 60 * 1000;

function noStoreHeaders(req, res, next) {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, private');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  next();
}

function getCookieOptions(req) {
  const forceSecure = String(process.env.COOKIE_SECURE || '').toLowerCase() === 'true';
  return {
    httpOnly: true,
    sameSite: 'strict',
    path: '/',
    maxAge: IDLE_TIMEOUT_MS,
    secure: forceSecure || Boolean(req?.secure)
  };
}

function clearSessionCookie(req, res) {
  res.clearCookie(SESSION_COOKIE_NAME, {
    httpOnly: true,
    sameSite: 'strict',
    path: '/',
    secure: String(process.env.COOKIE_SECURE || '').toLowerCase() === 'true' || Boolean(req?.secure)
  });
}

function resolveSessionFromRequest(req) {
  const sid = req.cookies?.[SESSION_COOKIE_NAME];
  if (!sid || typeof sid !== 'string') return null;

  const now = Date.now();
  try {
    db.prepare('DELETE FROM sessions WHERE expires_at < ?').run(now);
    const row = db.prepare(`
      SELECT
        s.sid, s.user_id, s.username AS session_username, s.role AS session_role, s.created_at, s.expires_at,
        u.id, u.username, u.role, u.person_key, u.cccd_enc, u.member_codes,
        u.full_name, u.role_summary, u.org_scope, u.is_cadre, u.status
      FROM sessions s
      JOIN users u ON u.id = s.user_id
      WHERE s.sid = ?
    `).get(sid);

    if (!row || row.expires_at < now || row.status === 'LOCKED') {
      if (row) db.prepare('DELETE FROM sessions WHERE sid = ?').run(sid);
      return null;
    }

    const nextExpiry = now + IDLE_TIMEOUT_MS;
    db.prepare('UPDATE sessions SET expires_at = ? WHERE sid = ?').run(nextExpiry, sid);
    return {
      sid: row.sid,
      user: {
        id: row.id,
        username: row.username,
        role: row.role,
        personKey: row.person_key || '',
        cccdEnc: row.cccd_enc || '',
        memberCodes: row.member_codes || '',
        fullName: row.full_name || '',
        roleSummary: row.role_summary || '',
        orgScope: row.org_scope || 'MANUAL',
        isCadre: Boolean(row.is_cadre),
        status: row.status
      }
    };
  } catch (err) {
    return null;
  }
}

function requireAuth(req, res, next) {
  noStoreHeaders(req, res, () => {
    const auth = resolveSessionFromRequest(req);
    if (!auth) {
      clearSessionCookie(req, res);
      return res.status(401).json({ ok: false, error: 'Phiên đăng nhập không hợp lệ hoặc đã hết hạn.' });
    }
    req.auth = auth;
    res.cookie(SESSION_COOKIE_NAME, auth.sid, getCookieOptions(req));
    return next();
  });
}

function requireAdmin(req, res, next) {
  requireAuth(req, res, () => {
    if (req.auth.user.role !== 'ADMIN') {
      return res.status(403).json({ ok: false, error: 'Không có quyền ADMIN để truy cập tài nguyên này.' });
    }
    return next();
  });
}

module.exports = {
  SESSION_COOKIE_NAME,
  IDLE_TIMEOUT_MS,
  noStoreHeaders,
  getCookieOptions,
  clearSessionCookie,
  resolveSessionFromRequest,
  requireAuth,
  requireAdmin
};
