(function (global) {
  'use strict';

  global.KP9_SERVER_MODE = false;

  async function requestJson(url, options = {}) {
    const res = await global.fetch(url, {
      credentials: 'same-origin',
      headers: {
        'Content-Type': 'application/json',
        ...(options.headers || {})
      },
      ...options
    });
    let payload = null;
    try {
      payload = await res.json();
    } catch (e) {
      payload = { ok: false, error: `HTTP ${res.status}` };
    }
    if (!res.ok) {
      return {
        ok: false,
        status: res.status,
        ...(payload && typeof payload === 'object' ? payload : {}),
        error: (payload && payload.error) ? payload.error : `Lỗi máy chủ (${res.status})`
      };
    }
    return payload;
  }

  async function detectServerMode() {
    if (global.location && global.location.protocol === 'file:') {
      global.KP9_SERVER_MODE = false;
      return false;
    }
    try {
      const controller = typeof global.AbortController === 'function' ? new global.AbortController() : null;
      const timer = controller ? global.setTimeout(() => controller.abort(), 1800) : null;
      const res = await global.fetch('api/health', {
        method: 'GET',
        credentials: 'same-origin',
        cache: 'no-store',
        signal: controller ? controller.signal : undefined
      });
      if (timer) global.clearTimeout(timer);
      if (!res.ok) {
        global.KP9_SERVER_MODE = false;
        return false;
      }
      const ctype = String(res.headers.get('content-type') || '').toLowerCase();
      if (!ctype.includes('application/json')) {
        global.KP9_SERVER_MODE = false;
        return false;
      }
      const data = await res.json();
      const active = Boolean(data && data.ok && data.mode === 'server');
      global.KP9_SERVER_MODE = active;
      return active;
    } catch (e) {
      global.KP9_SERVER_MODE = false;
      return false;
    }
  }

  async function login(username, password, portalRole) {
    const res = await requestJson('api/auth/login', {
      method: 'POST',
      body: JSON.stringify({ username, password, portalRole })
    });
    if (res && res.ok && res.user) {
      return res.user;
    }
    if (res && res.lockedAccount) {
      return {
        lockedAccount: true,
        username: res.username || username,
        fullName: res.fullName || ''
      };
    }
    return null;
  }

  async function logout() {
    return requestJson('api/auth/logout', { method: 'POST', body: '{}' });
  }

  async function getSession() {
    return requestJson('api/auth/session', { method: 'GET' });
  }

  async function changeUsername(currentPassword, newUsername) {
    return requestJson('api/auth/change-username', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newUsername })
    });
  }

  async function changePassword(currentPassword, newPassword) {
    return requestJson('api/auth/change-password', {
      method: 'POST',
      body: JSON.stringify({ currentPassword, newPassword })
    });
  }

  async function getMyProfile() {
    return requestJson('api/me/profile', { method: 'GET' });
  }

  async function getMyPublicData() {
    return requestJson('api/me/public-data', { method: 'GET' });
  }

  async function saveSocialPostsAsUser(posts) {
    return requestJson('api/me/social-posts', {
      method: 'PUT',
      body: JSON.stringify({ posts })
    });
  }

  async function getAdminBootstrap() {
    return requestJson('api/admin/bootstrap', { method: 'GET' });
  }

  async function saveAdminRoster(doanMembers, hoiMembers) {
    return requestJson('api/admin/roster', {
      method: 'PUT',
      body: JSON.stringify({ doanMembers, hoiMembers })
    });
  }

  async function getAdminUserAccounts() {
    return requestJson('api/admin/accounts', { method: 'GET' });
  }

  async function syncAdminUserAccounts(accounts) {
    return requestJson('api/admin/accounts/sync', {
      method: 'POST',
      body: JSON.stringify({ accounts })
    });
  }

  async function createAdminUserAccount(payload) {
    return requestJson('api/admin/accounts', {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async function updateAdminUserAccount(id, payload) {
    return requestJson(`api/admin/accounts/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: JSON.stringify(payload)
    });
  }

  async function recoverAdminUserAccount(id, payload) {
    return requestJson(`api/admin/accounts/${encodeURIComponent(id)}/recover`, {
      method: 'POST',
      body: JSON.stringify(payload)
    });
  }

  async function deleteAdminUserAccount(id) {
    return requestJson(`api/admin/accounts/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  }

  async function saveAdminCollection(key, value) {
    return requestJson(`api/admin/collections/${encodeURIComponent(key)}`, {
      method: 'PUT',
      body: JSON.stringify({ value })
    });
  }

  async function getAdminAuditLogs() {
    return requestJson('api/admin/audit-logs', { method: 'GET' });
  }

  async function uploadAdminMedia(category, id, blobOrFile, fileName) {
    if (!blobOrFile) return { ok: false, error: 'Thiếu dữ liệu tệp.' };
    try {
      const res = await global.fetch(
        `api/admin/media/${encodeURIComponent(category)}/${encodeURIComponent(id)}`,
        {
          method: 'POST',
          credentials: 'same-origin',
          headers: {
            'Content-Type': 'application/octet-stream',
            'X-File-Name': encodeURIComponent(String(fileName || blobOrFile.name || 'file')),
            'X-Mime-Type': String(blobOrFile.type || 'application/octet-stream')
          },
          body: blobOrFile
        }
      );
      let payload = null;
      try { payload = await res.json(); } catch (e) {}
      if (!res.ok) {
        return { ok: false, status: res.status, error: payload?.error || `HTTP ${res.status}` };
      }
      return payload || { ok: true };
    } catch (err) {
      return { ok: false, error: err?.message || 'Lỗi kết nối khi tải tệp lên máy chủ.' };
    }
  }

  async function deleteAdminMedia(category, id) {
    return requestJson(`api/admin/media/${encodeURIComponent(category)}/${encodeURIComponent(id)}`, {
      method: 'DELETE'
    });
  }

  async function fetchServerMediaBlob(category, id) {
    try {
      const res = await global.fetch(
        `api/media/${encodeURIComponent(category)}/${encodeURIComponent(id)}`,
        { method: 'GET', credentials: 'same-origin' }
      );
      if (!res.ok) return null;
      const blob = await res.blob();
      let fileName = 'file';
      try {
        fileName = decodeURIComponent(res.headers.get('x-file-name') || 'file');
      } catch (e) {}
      const mimeType = res.headers.get('content-type') || blob.type || 'application/octet-stream';
      return {
        blob,
        fileName,
        mimeType,
        size: blob.size
      };
    } catch (err) {
      return null;
    }
  }

  global.KP9_API = Object.freeze({
    detectServerMode,
    login,
    logout,
    getSession,
    changeUsername,
    changePassword,
    getMyProfile,
    getMyPublicData,
    saveSocialPostsAsUser,
    getAdminBootstrap,
    saveAdminRoster,
    getAdminUserAccounts,
    syncAdminUserAccounts,
    createAdminUserAccount,
    updateAdminUserAccount,
    recoverAdminUserAccount,
    deleteAdminUserAccount,
    saveAdminCollection,
    getAdminAuditLogs,
    uploadAdminMedia,
    deleteAdminMedia,
    fetchServerMediaBlob
  });
})(window);
