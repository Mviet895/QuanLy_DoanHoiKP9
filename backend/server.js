'use strict';

const path = require('node:path');
require('dotenv').config({ path: path.join(__dirname, '.env') });

const express = require('express');
const cookieParser = require('cookie-parser');
const helmet = require('helmet');

const { noStoreHeaders } = require('./middleware/auth');
const authRoutes = require('./routes/auth');
const meRoutes = require('./routes/me');
const adminRoutes = require('./routes/admin');

const ROOT_DIR = path.resolve(__dirname, '..');
const PORT = Number(process.env.PORT || 3000);

function createApp() {
  const app = express();

  app.disable('x-powered-by');
  app.set('trust proxy', 1);

  app.use(helmet({
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        scriptSrc: ["'self'", "'unsafe-inline'", 'https://cdn.jsdelivr.net'],
        scriptSrcAttr: ["'unsafe-inline'"],
        styleSrc: ["'self'", "'unsafe-inline'", 'https://fonts.googleapis.com'],
        imgSrc: ["'self'", 'data:', 'blob:', 'https:'],
        mediaSrc: ["'self'", 'data:', 'blob:', 'https:'],
        frameSrc: [
          "'self'",
          'https://www.youtube.com',
          'https://www.youtube-nocookie.com',
          'https://drive.google.com',
          'https://player.vimeo.com',
          'https://maps.google.com',
          'https://www.google.com'
        ],
        connectSrc: ["'self'", 'blob:', 'data:', 'https://nominatim.openstreetmap.org'],
        fontSrc: ["'self'", 'https://fonts.gstatic.com', 'data:'],
        objectSrc: ["'none'"],
        baseUri: ["'self'"],
        formAction: ["'self'"],
        frameAncestors: ["'none'"]
      }
    },
    crossOriginEmbedderPolicy: false
  }));

  app.use((req, res, next) => {
    res.setHeader('X-Robots-Tag', 'noindex, nofollow, noarchive');
    next();
  });

  app.use(express.json({ limit: '50mb' }));
  app.use(cookieParser());

  // Block direct static access to sensitive directories/files
  const blockedPrefixes = ['/backend', '/database', '/node_modules'];
  const blockedFiles = new Set(['/.env', '/readme.md', '/package.json', '/package-lock.json']);
  app.use((req, res, next) => {
    const reqPath = String(req.path || '').toLowerCase();
    if (
      blockedPrefixes.some((prefix) => reqPath === prefix || reqPath.startsWith(`${prefix}/`)) ||
      blockedFiles.has(reqPath) ||
      reqPath.includes('/.git') ||
      reqPath.endsWith('.sqlite') ||
      reqPath.endsWith('.sqlite-wal') ||
      reqPath.endsWith('.sqlite-shm') ||
      reqPath.endsWith('.key')
    ) {
      return res.status(404).type('text/plain').send('Not Found');
    }
    return next();
  });

  app.get('/api/health', noStoreHeaders, (req, res) => {
    res.json({
      ok: true,
      mode: 'server',
      version: '1.0.0',
      timestamp: new Date().toISOString()
    });
  });

  app.use('/api/auth', authRoutes);
  app.use('/api/me', meRoutes);
  app.use('/api/media', (req, res, next) => {
    req.url = '/media' + req.url;
    meRoutes(req, res, next);
  });
  app.use('/api/admin', adminRoutes);

  app.use(express.static(ROOT_DIR, {
    dotfiles: 'deny',
    index: ['index.html']
  }));

  return app;
}

const app = createApp();

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`[KP9 Server] Listening at http://localhost:${PORT}`);
    console.log('[KP9 Server] ADMIN portal: http://localhost:' + PORT + '/index.html');
    console.log('[KP9 Server] USER portal : http://localhost:' + PORT + '/user/index.html');
  });
}

module.exports = { app, createApp };
