import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, 'utf8');
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    const val = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
    if (key && process.env[key] === undefined) {
      process.env[key] = val;
    }
  }
}

loadEnvFile(path.join(__dirname, '.env'));
loadEnvFile(path.resolve(__dirname, '../.env'));

const PORT = Number(process.env.PORT || 4000);
const WHATSAPP_NUMBER = process.env.WHATSAPP_NUMBER || '919629539033';
const GOOGLE_CLIENT_ID =
  process.env.GOOGLE_CLIENT_ID || process.env.VITE_GOOGLE_CLIENT_ID || '';

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', (chunk) => {
      raw += chunk;
      if (raw.length > 2 * 1024 * 1024) {
        reject(new Error('Payload too large'));
      }
    });
    req.on('end', () => {
      try {
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error('Invalid JSON body'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(JSON.stringify(payload));
}

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    sendJson(res, 204, {});
    return;
  }

  const urlPath = (req.url || '/').split('?')[0];

  if (req.method === 'GET' && urlPath === '/api/health') {
    sendJson(res, 200, {
      ok: true,
      whatsappContact: WHATSAPP_NUMBER,
      googleOAuthConfigured: Boolean(GOOGLE_CLIENT_ID),
    });
    return;
  }

  if (req.method === 'POST' && urlPath === '/api/auth/google-verify') {
    try {
      const { idToken } = await readJsonBody(req);
      if (!idToken) {
        sendJson(res, 400, { error: 'Missing idToken' });
        return;
      }
      const resp = await fetch(
        `https://oauth2.googleapis.com/tokeninfo?id_token=${encodeURIComponent(idToken)}`
      );
      if (!resp.ok) {
        sendJson(res, 401, { error: 'Invalid Google ID token' });
        return;
      }
      const info = await resp.json();
      if (GOOGLE_CLIENT_ID && info.aud !== GOOGLE_CLIENT_ID) {
        sendJson(res, 401, { error: 'Google token audience mismatch' });
        return;
      }
      sendJson(res, 200, {
        uid: `google-${info.sub}`,
        email: info.email,
        name: info.name || info.email?.split('@')[0] || 'Google User',
        photoURL: info.picture || '',
        emailVerified: info.email_verified === 'true' || info.email_verified === true,
      });
    } catch (err) {
      sendJson(res, 500, { error: err.message });
    }
    return;
  }

  sendJson(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`[NEXORA API] Listening on http://localhost:${PORT} (WhatsApp: +${WHATSAPP_NUMBER})`);
});
