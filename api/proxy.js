// In-memory cache hangat untuk GET_DASHBOARD / GET_DASHBOARD_LIGHT / GET_ATTENDANCE (TTL 60 detik),
// otomatis dibersihkan saat ada mutasi data (IMPORT_EXCEL / UPDATE_ROW / DELETE_ROW)
const proxyCacheStore = new Map();
const DASHBOARD_CACHE_TTL_MS = 60 * 1000;
const CACHEABLE_READ_ACTIONS = new Set(['GET_DASHBOARD', 'GET_DASHBOARD_LIGHT', 'GET_ATTENDANCE']);

function getCacheKey(action, body) {
  const yr = (body && body.year) ? String(body.year) : 'ALL';
  const mo = (body && body.month) ? String(body.month) : 'ALL';
  return `${action}:${yr}:${mo}`;
}

export default async function handler(req, res) {
  // Hanya izinkan method POST
  if (req.method !== 'POST') {
    return res.status(405).json({ success: false, message: 'Method not allowed' });
  }

  try {
    // Ambil URL Apps Script dari Environment Variables Vercel
    const rawUrl = process.env.API_URL || process.env.NEXT_PUBLIC_APPS_SCRIPT_URL;
    const SECRET_TOKEN = process.env.SECRET_TOKEN || process.env.NEXT_PUBLIC_SECRET_TOKEN;

    if (!rawUrl) {
      return res.status(500).json({ 
        success: false, 
        message: 'API_URL belum diset di Vercel Environment Variables. Harap set API_URL pada Dashboard Vercel.' 
      });
    }

    const APPS_SCRIPT_URL = rawUrl.trim();
    const action = req.body && req.body.action ? String(req.body.action) : '';
    const forceFresh = !!(req.body && req.body.forceFresh);

    // Jika ada aksi tulis (IMPORT_EXCEL / UPDATE_ROW / DELETE_ROW), langsung invalidasi seluruh cache
    if (action === 'IMPORT_EXCEL' || action === 'UPDATE_ROW' || action === 'DELETE_ROW') {
      proxyCacheStore.clear();
    }

    // Jika aksi baca yang bisa di-cache dan cache server hangat masih segar (< 60 detik), langsung balas instan (< 200ms)
    const cacheKey = CACHEABLE_READ_ACTIONS.has(action) ? getCacheKey(action, req.body) : '';
    if (cacheKey && !forceFresh) {
      const hit = proxyCacheStore.get(cacheKey);
      if (hit && (Date.now() - hit.ts) < DASHBOARD_CACHE_TTL_MS) {
        res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
        res.setHeader('X-DPerform-Cache', 'HIT');
        return res.status(200).json(hit.data);
      }
    }

    // Gabungkan token dari server Vercel dengan payload frontend
    const payload = {
      ...(SECRET_TOKEN ? { token: SECRET_TOKEN } : {}),
      ...req.body
    };

    const MAX_RETRIES = 2;
    let lastErrorMsg = '';
    let successData = null;

    // Loop retry otomatis untuk mengatasi kendala transient Google Drive / Apps Script
    // seperti "Page Not Found / unable to open the file at this time"
    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        const controller = new AbortController();
        // Timeout 25 detik agar pembacaan 6 sheet besar di Apps Script tidak terpotong terlalu cepat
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

        // Deteksi apakah response berupa HTML (indikator error Google Drive / cold-start Apps Script)
        const trimmed = (textData || '').trim();
        const isHtml = trimmed.startsWith('<') || 
                       trimmed.includes('<!DOCTYPE') || 
                       trimmed.includes('unable to open the file') ||
                       trimmed.includes('Page Not Found');

        if (!isHtml && trimmed) {
          try {
            successData = JSON.parse(trimmed);
            break; // Berhasil parse JSON, keluar dari loop retry!
          } catch (jsonErr) {
            lastErrorMsg = 'Response dari Google Apps Script bukan format JSON yang valid.';
          }
        } else {
          lastErrorMsg = 'Google Apps Script / Google Drive sedang sibuk atau mengalami kendala sementara (Unable to open file).';
        }

        // Jika attempt belum terakhir, tunggu singkat sebelum mencoba lagi
        if (attempt < MAX_RETRIES) {
          await new Promise(r => setTimeout(r, 700));
        }
      } catch (reqErr) {
        const isTimeout = reqErr.name === 'AbortError';
        lastErrorMsg = isTimeout
          ? 'Koneksi ke Apps Script timeout.' 
          : `Gagal memanggil Apps Script: ${reqErr.message}`;
        // Jangan retry ulang jika memang timeout panjang agar tidak menunggu 2x lipat
        if (isTimeout) break;
        if (attempt < MAX_RETRIES) {
          await new Promise(r => setTimeout(r, 700));
        }
      }
    }

    if (successData) {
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
