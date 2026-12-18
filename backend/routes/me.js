'use strict';

const express = require('express');
const {
  db,
  masterKey,
  dbRowToMember,
  dbRowToPublicCadre,
  getCollectionValue,
  setCollectionValue,
  writeAuditLog
} = require('../db');
const { decryptSensitiveField } = require('../utils/crypto');
const { noStoreHeaders, requireAuth } = require('../middleware/auth');

const router = express.Router();

router.use(noStoreHeaders);
router.use(requireAuth);

router.get('/profile', (req, res) => {
  const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(req.auth.user.id);
  if (!userRow) {
    return res.status(404).json({ ok: false, error: 'Không tìm thấy hồ sơ tài khoản.' });
  }

  const account = {
    id: userRow.id,
    personKey: userRow.person_key || '',
    memberCodes: userRow.member_codes || '',
    fullName: userRow.full_name || '',
    roleSummary: userRow.role_summary || '',
    orgScope: userRow.org_scope || 'MANUAL',
    isCadre: Boolean(userRow.is_cadre),
    username: userRow.username,
    status: userRow.status
  };

  let doanMember = null;
  let hoiMember = null;

  if (userRow.role === 'USER') {
    const pKey = String(userRow.person_key || '').trim();
    const userCccd = decryptSensitiveField(userRow.cccd_enc, masterKey).trim();
    const allMembers = db.prepare('SELECT * FROM members ORDER BY sort_order ASC').all();

    for (const row of allMembers) {
      const rowCccd = decryptSensitiveField(row.cccd_enc, masterKey).trim();
      const matchedByKey = pKey && row.person_key === pKey;
      const matchedByCccd = userCccd && rowCccd === userCccd;
      if (!matchedByKey && !matchedByCccd) continue;

      const fullObj = dbRowToMember(row, true);
      if (row.org_type === 'doan' && !doanMember) doanMember = fullObj;
      if (row.org_type === 'hoi' && !hoiMember) hoiMember = fullObj;
    }
  }

  return res.json({
    ok: true,
    account,
    doanMember,
    hoiMember
  });
});

router.get('/public-data', (req, res) => {
  const doanRows = db.prepare("SELECT id, org_type, person_key, code, name, role, activity_status, avatar FROM members WHERE org_type = 'doan' ORDER BY sort_order ASC").all();
  const hoiRows = db.prepare("SELECT id, org_type, person_key, code, name, role, activity_status, avatar FROM members WHERE org_type = 'hoi' ORDER BY sort_order ASC").all();

  res.json({
    ok: true,
    collections: {
      wardDocs: getCollectionValue('ward_docs', null),
      calendarEvents: getCollectionValue('calendar_events', null),
      songs: getCollectionValue('songs', null),
      cadreTerm: getCollectionValue('cadre_term', null),
      socialPosts: getCollectionValue('social_posts', null),
      socialProfile: getCollectionValue('social_profile', null)
    },
    publicDoanCadres: doanRows.map(dbRowToPublicCadre),
    publicHoiCadres: hoiRows.map(dbRowToPublicCadre)
  });
});

router.put('/social-posts', (req, res) => {
  const incoming = req.body?.posts;
  if (!Array.isArray(incoming)) {
    return res.status(400).json({ ok: false, error: 'Dữ liệu bài viết không hợp lệ.' });
  }

  const currentUser = req.auth.user;
  const existing = getCollectionValue('social_posts', []);
  const existingMap = new Map(
    (Array.isArray(existing) ? existing : []).map((p) => [String(p.id), p])
  );

  const sanitizedPosts = incoming.slice(0, 200).map((post) => {
    const prev = existingMap.get(String(post.id));
    if (prev && prev.authorAccountId && currentUser.role !== 'ADMIN' && prev.authorAccountId !== currentUser.id) {
      // Non-owner USER can react/comment, keep original post body and owner intact
      return {
        ...prev,
        reactions: post.reactions && typeof post.reactions === 'object' ? post.reactions : prev.reactions,
        likes: Array.isArray(post.likes) ? post.likes : prev.likes,
        comments: Array.isArray(post.comments) ? post.comments : prev.comments
      };
    }

    return {
      ...post,
      authorAccountId: prev?.authorAccountId || currentUser.id,
      authorUsername: prev?.authorUsername || currentUser.username,
      authorName: prev?.authorName || (currentUser.fullName || currentUser.username)
    };
  });

  setCollectionValue('social_posts', sanitizedPosts);
  writeAuditLog({
    actorUsername: currentUser.username,
    actorRole: currentUser.role,
    action: 'UPDATE_SOCIAL_FEED',
    details: `Cập nhật bảng tin nội bộ (${sanitizedPosts.length} bài viết)`,
    ipAddress: req.ip || ''
  });

  res.json({ ok: true, posts: sanitizedPosts });
});

router.get('/media/:category/:id', (req, res) => {
  const category = String(req.params.category || '').trim();
  const id = String(req.params.id || '').trim();
  const row = db.prepare('SELECT file_name, mime_type, size, data_blob FROM media_files WHERE category = ? AND id = ?').get(category, id);
  if (!row || !row.data_blob) {
    return res.status(404).json({ ok: false, error: 'Không tìm thấy tệp media.' });
  }

  const buf = Buffer.from(row.data_blob);
  const total = buf.length;
  const safeMime = row.mime_type || 'application/octet-stream';
  const encodedName = encodeURIComponent(row.file_name || 'file');

  res.setHeader('Content-Type', safeMime);
  res.setHeader('X-File-Name', encodedName);
  res.setHeader('Content-Disposition', `inline; filename*=UTF-8''${encodedName}`);
  res.setHeader('Accept-Ranges', 'bytes');
  res.setHeader('Cache-Control', 'private, max-age=300');

  const range = req.headers.range;
  if (range && range.startsWith('bytes=')) {
    const [startStr, endStr] = range.replace('bytes=', '').split('-');
    const start = Math.max(0, parseInt(startStr, 10) || 0);
    const end = endStr ? Math.min(total - 1, parseInt(endStr, 10)) : total - 1;
    if (start <= end && start < total) {
      res.status(206);
      res.setHeader('Content-Range', `bytes ${start}-${end}/${total}`);
      res.setHeader('Content-Length', String(end - start + 1));
      return res.send(buf.subarray(start, end + 1));
    }
  }

  res.setHeader('Content-Length', String(total));
  return res.send(buf);
});

module.exports = router;
