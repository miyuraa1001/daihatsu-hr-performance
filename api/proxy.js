import crypto from 'crypto';

// In-memory cache hangat untuk GET_DASHBOARD / GET_DASHBOARD_LIGHT / GET_ATTENDANCE (TTL 60 detik),
// terisolasi per cabang/role dan otomatis dibersihkan saat ada mutasi data (IMPORT_EXCEL / UPDATE_ROW / DELETE_ROW)
const proxyCacheStore = new Map();
const DASHBOARD_CACHE_TTL_MS = 60 * 1000;
const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000; // 7 hari
const SESSION_COOKIE_NAME = 'dperform_session';

const CACHEABLE_READ_ACTIONS = new Set(['GET_DASHBOARD', 'GET_DASHBOARD_LIGHT', 'GET_ATTENDANCE']);
const WRITE_ACTIONS = new Set(['IMPORT_EXCEL', 'UPDATE_ROW', 'DELETE_ROW', 'SYNC_SHEET']);
const ALLOWED_ACTIONS = new Set([
  'LOGIN',
  'LOGOUT',
  'GET_DASHBOARD',
  'GET_DASHBOARD_LIGHT',
  'GET_ATTENDANCE',
  'IMPORT_EXCEL',
  'UPDATE_ROW',
  'DELETE_ROW',
  'SYNC_SHEET'
]);

function getSigningKey(secretToken, fallbackUrl) {
  return crypto
    .createHash('sha256')
    .update(`dperform-session-v1:${secretToken || fallbackUrl || 'fallback'}`)
    .digest();
}

function signSessionToken(sessionPayload, signingKey) {
  const payloadB64 = Buffer.from(JSON.stringify(sessionPayload), 'utf8').toString('base64url');
  const sig = crypto.createHmac('sha256', signingKey).update(payloadB64).digest('base64url');
  return `${payloadB64}.${sig}`;
}

function verifySessionToken(token, signingKey) {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [payloadB64, sigB64] = parts;
  if (!payloadB64 || !sigB64) return null;

  const expectedSig = crypto.createHmac('sha256', signingKey).update(payloadB64).digest('base64url');
  const sigBuf = Buffer.from(sigB64, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(payloadB64, 'base64url').toString('utf8'));
    if (!parsed || typeof parsed !== 'object') return null;
    if (!parsed.exp || Date.now() > Number(parsed.exp)) return null;
    return parsed;
  } catch (e) {
    return null;
  }
}

function extractSessionToken(req) {
  const headerToken = req.headers && (req.headers['x-dperform-session'] || req.headers['X-DPerform-Session']);
  if (headerToken && typeof headerToken === 'string' && headerToken.trim()) {
    return headerToken.trim();
  }
  const cookieHeader = req.headers && req.headers.cookie;
  if (cookieHeader && typeof cookieHeader === 'string') {
    const cookies = cookieHeader.split(';');
    for (const c of cookies) {
      const idx = c.indexOf('=');
      if (idx === -1) continue;
      const name = c.slice(0, idx).trim();
      if (name === SESSION_COOKIE_NAME) {
        return decodeURIComponent(c.slice(idx + 1).trim());
      }
    }
  }
  return null;
}

function isSecureRequest(req) {
  const proto = req.headers && (req.headers['x-forwarded-proto'] || '');
  return String(proto).includes('https') || process.env.VERCEL === '1';
}

function buildSessionCookie(token, req, maxAgeSeconds) {
  const parts = [
    `${SESSION_COOKIE_NAME}=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    `Max-Age=${maxAgeSeconds}`
  ];
  if (isSecureRequest(req)) {
    parts.push('Secure');
  }
  return parts.join('; ');
}

function isSessionAdmin(session) {
  if (!session) return false;
  if (session.a === true) return true;
  const role = String(session.r || '').toLowerCase().trim();
  return role === 'admin' || role === 'hrd' || role === 'superadmin' || role === 'super admin' || role === 'administrator';
}

function getCacheKey(action, body, branchScope) {
  const yr = (body && body.year) ? String(body.year) : 'ALL';
  const mo = (body && body.month) ? String(body.month) : 'ALL';
  const scope = branchScope || 'ALL';
  return `${action}:${scope}:${yr}:${mo}`;
}

export default async function handler(req, res) {
  // Hanya izinkan method POST
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    const rawUrl = process.env.API_URL || process.env.NEXT_PUBLIC_APPS_SCRIPT_URL;
    const SECRET_TOKEN = process.env.SECRET_TOKEN || process.env.NEXT_PUBLIC_SECRET_TOKEN;

    if (!rawUrl) {
      return res.status(500).json({
        success: false,
        message: 'API_URL belum diset di Vercel Environment Variables. Harap set API_URL pada Dashboard Vercel.'
      });
    }

    const APPS_SCRIPT_URL = rawUrl.trim();
    const signingKey = getSigningKey(SECRET_TOKEN, APPS_SCRIPT_URL);
    const body = (req.body && typeof req.body === 'object') ? req.body : {};
    const action = body.action ? String(body.action).trim() : '';

    if (!ALLOWED_ACTIONS.has(action)) {
      return res.status(400).json({ success: false, message: 'Action tidak valid.' });
    }

    // Aksi LOGOUT: bersihkan cookie sesi HttpOnly
    if (action === 'LOGOUT') {
      res.setHeader('Set-Cookie', buildSessionCookie('', req, 0));
      res.setHeader('Cache-Control', 'no-store');
      return res.status(200).json({ success: true, message: 'Sesi berhasil diakhiri.' });
    }

    // Validasi Sesi Server-Side & RBAC untuk seluruh aksi selain LOGIN
    let verifiedSession = null;
    let effectiveBranchScope = 'ALL';
    const sanitizedBody = { ...body };

    if (action !== 'LOGIN') {
      const rawSessionToken = extractSessionToken(req);
      verifiedSession = verifySessionToken(rawSessionToken, signingKey);

      if (!verifiedSession) {
        return res.status(401).json({
          success: false,
          code: 'SESSION_EXPIRED',
          message: 'Sesi login tidak valid atau telah berakhir. Silakan masuk kembali.'
        });
      }

      const adminUser = isSessionAdmin(verifiedSession);

      // Proteksi Aksi Tulis: Hanya Admin / HRD yang diperbolehkan mengubah data spreadsheet
      if (WRITE_ACTIONS.has(action) && !adminUser) {
        return res.status(403).json({
          success: false,
          code: 'FORBIDDEN',
          message: 'Akses ditolak: Hanya Admin/HRD yang diperbolehkan mengubah atau mengimpor data.'
        });
      }

      // Isolasi Cabang Server-Side: Abaikan klaim role/cabang dari client, gunakan identitas sesi terverifikasi
      const verifiedBACodes = Array.isArray(verifiedSession.b) && verifiedSession.b.length > 0
        ? verifiedSession.b
        : ['D660'];

      sanitizedBody.user = {
        username: verifiedSession.u || '',
        role: verifiedSession.r || 'User',
        isAllBranch: adminUser,
        assignedBACodes: adminUser ? ['D660', 'D661', 'D662', 'D663', 'D664'] : verifiedBACodes
      };

      if (!adminUser) {
        sanitizedBody.branch = verifiedBACodes[0];
        effectiveBranchScope = verifiedBACodes.join(',');
      } else {
        effectiveBranchScope = sanitizedBody.branch ? String(sanitizedBody.branch) : 'ALL';
      }
    }

    const forceFresh = !!sanitizedBody.forceFresh;

    // Jika ada aksi tulis, langsung invalidasi seluruh cache server
    if (WRITE_ACTIONS.has(action)) {
      proxyCacheStore.clear();
    }

    // Cache baca hangat (terisolasi per cabang/role)
    const cacheKey = CACHEABLE_READ_ACTIONS.has(action)
      ? getCacheKey(action, sanitizedBody, effectiveBranchScope)
      : '';

    if (cacheKey && !forceFresh) {
      const hit = proxyCacheStore.get(cacheKey);
      if (hit && (Date.now() - hit.ts) < DASHBOARD_CACHE_TTL_MS) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        res.setHeader('X-DPerform-Cache', 'HIT');
        return res.status(200).json(hit.data);
      }
    }

    // Gabungkan token rahasia server dengan payload terverifikasi
    const payload = {
      ...sanitizedBody,
      ...(SECRET_TOKEN ? { token: SECRET_TOKEN } : {})
    };

    const MAX_RETRIES = 2;
    let lastErrorMsg = '';
    let successData = null;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const controller = new AbortController();
        const timeoutId = setTimeout(() => controller.abort(), 25000);

        const response = await fetch(APPS_SCRIPT_URL, {
          method: 'POST',
          headers: {
            'Content-Type': 'text/plain;charset=utf-8'
          },
          body: JSON.stringify(payload),
          redirect: 'follow',
          signal: controller.signal
        });

        clearTimeout(timeoutId);
        const textData = await response.text();

        const trimmed = (textData || '').trim();
        const isHtml = trimmed.startsWith('<') ||
                       trimmed.includes('<!DOCTYPE') ||
                       trimmed.includes('unable to open the file') ||
                       trimmed.includes('Page Not Found');

        if (!isHtml && trimmed) {
          try {
            successData = JSON.parse(trimmed);
            break;
          } catch (jsonErr) {
            lastErrorMsg = 'Response dari Google Apps Script bukan format JSON yang valid.';
          }
        } else {
          lastErrorMsg = 'Google Apps Script / Google Drive sedang sibuk atau mengalami kendala sementara (Unable to open file).';
        }

        if (attempt < MAX_RETRIES) {
          await new Promise(r => setTimeout(r, 700));
        }
      } catch (reqErr) {
        const isTimeout = reqErr.name === 'AbortError';
        lastErrorMsg = isTimeout
          ? 'Koneksi ke Apps Script timeout.'
          : `Gagal memanggil Apps Script: ${reqErr.message}`;
        if (isTimeout) break;
        if (attempt < MAX_RETRIES) {
          await new Promise(r => setTimeout(r, 700));
        }
      }
    }

    if (successData) {
      // Jika LOGIN berhasil, terbitkan token sesi bertanda tangan (HttpOnly cookie + response token)
      if (action === 'LOGIN' && successData.success && successData.user) {
        const u = successData.user;
        const sessionObj = {
          u: String(u.username || u.npk || ''),
          r: String(u.role || 'User'),
          a: !!u.isAllBranch,
          b: Array.isArray(u.assignedBACodes) ? u.assignedBACodes : ['D660'],
          exp: Date.now() + SESSION_TTL_MS
        };
        const signedToken = signSessionToken(sessionObj, signingKey);
        res.setHeader('Set-Cookie', buildSessionCookie(signedToken, req, Math.floor(SESSION_TTL_MS / 1000)));
        successData.sessionToken = signedToken;
      }

      if (cacheKey && successData.success && successData.data) {
        proxyCacheStore.set(cacheKey, { data: successData, ts: Date.now() });
      }
      res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, proxy-revalidate');
      res.setHeader('Pragma', 'no-cache');
      res.setHeader('Expires', '0');
      res.setHeader('X-DPerform-Cache', 'MISS');
      return res.status(200).json(successData);
    }

    return res.status(502).json({
      success: false,
      message: lastErrorMsg || 'Gagal memuat data dari Google Apps Script setelah beberapa kali percobaan.'
    });

  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Proxy Error: ' + error.message
    });
  }
}
