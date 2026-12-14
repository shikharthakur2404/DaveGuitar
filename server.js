const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const PORT = Number(process.env.PORT || 8787);
const HOST = process.env.HOST || (process.env.NODE_ENV === 'production' ? '0.0.0.0' : '127.0.0.1');
const ROOT_DIR = __dirname;
const SEED_DATA_PATH = path.join(ROOT_DIR, 'data', 'siteData.json');
const DATA_DIR = process.env.DATA_DIR || path.join(ROOT_DIR, 'data');
const DATA_PATH = path.join(DATA_DIR, 'siteData.json');
const SECRETS_PATH = path.join(DATA_DIR, 'secrets.json');
const COURSE_VIDEOS_DIR = path.join(DATA_DIR, 'course_videos');
const COURSE_SHEETS_DIR = path.join(DATA_DIR, 'course_sheets');

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(COURSE_VIDEOS_DIR)) {
    fs.mkdirSync(COURSE_VIDEOS_DIR, { recursive: true });
  }
  if (!fs.existsSync(COURSE_SHEETS_DIR)) {
    fs.mkdirSync(COURSE_SHEETS_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_PATH) && fs.existsSync(SEED_DATA_PATH)) {
    fs.copyFileSync(SEED_DATA_PATH, DATA_PATH);
  }
}

ensureDataDir();

const IS_PROD = process.env.NODE_ENV === 'production';
const ADMIN_PASSCODE = process.env.ADMIN_PASSCODE || (IS_PROD ? '' : '7070');
const SESSION_SECRET =
  process.env.ADMIN_SESSION_SECRET ||
  crypto.createHash('sha256').update(`future-guitarist-${ADMIN_PASSCODE || crypto.randomBytes(16).toString('hex')}`).digest('hex');
const SESSION_TTL_MS = 12 * 60 * 60 * 1000;
const GEMINI_MODEL = process.env.GEMINI_MODEL || 'gemini-2.5-flash';

const AUTH_MAX_FAILS = 8;
const AUTH_WINDOW_MS = 15 * 60 * 1000;
const authAttempts = new Map();

const ALLOWED_THEMES = new Set([
  'amber-studio',
  'warm-parchment',
  'midnight-stage',
  'gibson-sunburst',
  'rosewood-forest',
  'midnight-cobalt',
  'obsidian-rain',
]);
const ALLOWED_LAYOUTS = new Set([
  'studio-split',
  'teacher-first',
  'booking-forward',
  'editorial-grid',
  'cinema-stage',
  'minimal-dossier',
  'acoustic-reversed',
  'tricity-hub',
  'compact-studio',
]);
const ALLOWED_FONTS = new Set(['editorial-serif', 'modern-clean', 'classic-mono']);
const ALLOWED_SECTIONS = new Set(['listen', 'courses', 'classes', 'contact']);
const ALLOWED_VIDEO_EXTS = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.m4v': 'video/mp4',
};
const MAX_VIDEO_BYTES = 250 * 1024 * 1024;
const ALLOWED_SHEET_EXTS = {
  '.pdf': 'application/pdf',
  '.txt': 'text/plain; charset=utf-8',
};
const MAX_SHEET_BYTES = 15 * 1024 * 1024;
const ALLOWED_HEX_VARS = new Set([
  '--bg',
  '--bg-tint',
  '--surface',
  '--text',
  '--text-muted',
  '--accent',
  '--accent-hover',
  '--btn-on-accent',
  '--tab-color',
]);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.webmanifest': 'application/manifest+json',
};

const sseClients = new Set();

function readStore() {
  const raw = fs.readFileSync(DATA_PATH, 'utf8');
  const data = JSON.parse(raw);
  if (!data.aiQuota) {
    data.aiQuota = { maxPrompts: 4, usedPrompts: 0, history: [] };
  }
  if (!data.aiDesign) {
    data.aiDesign = { enabled: false, fontPairing: 'editorial-serif', customVars: {} };
  }
  if (!Array.isArray(data.courses)) {
    data.courses = [];
  }
  if (!Array.isArray(data.courseCodes)) {
    data.courseCodes = [];
  }
  if (!Array.isArray(data.courseEnrollments)) {
    data.courseEnrollments = [];
  }
  if (!Array.isArray(data.coupons)) {
    data.coupons = [];
  }
  return data;
}

function getTursoConfig() {
  const rawUrl = String(process.env.TURSO_DATABASE_URL || '').trim();
  const token = String(process.env.TURSO_AUTH_TOKEN || '').trim();
  if (!rawUrl || !token) return null;
  const httpUrl = rawUrl.replace(/^libsql:\/\//i, 'https://').replace(/\/+$/, '');
  return { url: httpUrl, token };
}

async function tursoPipeline(cfg, statements) {
  const res = await fetch(`${cfg.url}/v2/pipeline`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${cfg.token}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      requests: statements.map((s) => ({ type: 'execute', stmt: s })),
    }),
  });
  if (!res.ok) {
    throw new Error(`Turso pipeline HTTP ${res.status}`);
  }
  return res.json();
}

let remoteSyncChain = Promise.resolve();
function enqueueRemoteSync(key, valueObj) {
  const cfg = getTursoConfig();
  if (!cfg) return;
  const serialized = JSON.stringify(valueObj);
  const now = new Date().toISOString();
  remoteSyncChain = remoteSyncChain
    .then(() =>
      tursoPipeline(cfg, [
        {
          sql: 'INSERT INTO kv_store (key, value, updated_at) VALUES (?, ?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value, updated_at=excluded.updated_at',
          args: [
            { type: 'text', value: key },
            { type: 'text', value: serialized },
            { type: 'text', value: now },
          ],
        },
      ])
    )
    .catch((err) => {
      console.error('Turso sync warning:', err.message);
    });
}

async function bootstrapRemoteStore() {
  const cfg = getTursoConfig();
  if (!cfg) return;
  try {
    await tursoPipeline(cfg, [
      {
        sql: 'CREATE TABLE IF NOT EXISTS kv_store (key TEXT PRIMARY KEY, value TEXT NOT NULL, updated_at TEXT NOT NULL)',
        args: [],
      },
    ]);
    const dataRes = await tursoPipeline(cfg, [
      { sql: "SELECT value FROM kv_store WHERE key='siteData'", args: [] },
      { sql: "SELECT value FROM kv_store WHERE key='secrets'", args: [] },
    ]);
    const siteRow = dataRes?.results?.[0]?.response?.result?.rows?.[0];
    const secRow = dataRes?.results?.[1]?.response?.result?.rows?.[0];
    if (siteRow && siteRow[0]?.value) {
      const parsed = JSON.parse(siteRow[0].value);
      const tmp = `${DATA_PATH}.tmp`;
      fs.writeFileSync(tmp, JSON.stringify(parsed, null, 2), 'utf8');
      fs.renameSync(tmp, DATA_PATH);
    } else if (fs.existsSync(DATA_PATH)) {
      enqueueRemoteSync('siteData', readStore());
    }
    if (secRow && secRow[0]?.value) {
      const parsedSec = JSON.parse(secRow[0].value);
      const tmpSec = `${SECRETS_PATH}.tmp`;
      fs.writeFileSync(tmpSec, JSON.stringify(parsedSec, null, 2), { encoding: 'utf8', mode: 0o600 });
      fs.renameSync(tmpSec, SECRETS_PATH);
    }
  } catch (err) {
    console.error('Turso bootstrap warning (falling back to local JSON):', err.message);
  }
}

function writeStore(nextData) {
  const tmpPath = `${DATA_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(nextData, null, 2), 'utf8');
  fs.renameSync(tmpPath, DATA_PATH);
  enqueueRemoteSync('siteData', nextData);
}

function readSecrets() {
  try {
    if (!fs.existsSync(SECRETS_PATH)) return {};
    return JSON.parse(fs.readFileSync(SECRETS_PATH, 'utf8'));
  } catch {
    return {};
  }
}

function writeSecrets(nextSecrets) {
  const tmpPath = `${SECRETS_PATH}.tmp`;
  fs.writeFileSync(tmpPath, JSON.stringify(nextSecrets, null, 2), { encoding: 'utf8', mode: 0o600 });
  fs.renameSync(tmpPath, SECRETS_PATH);
  enqueueRemoteSync('secrets', nextSecrets);
}

function getGeminiKey() {
  if (process.env.GEMINI_API_KEY) return process.env.GEMINI_API_KEY.trim();
  const secrets = readSecrets();
  return String(secrets.geminiApiKey || '').trim();
}

function maskKey(key) {
  if (!key) return '';
  if (key.length <= 8) return '••••';
  return `••••${key.slice(-4)}`;
}

function getGeminiKeyStatus() {
  const key = getGeminiKey();
  return {
    configured: Boolean(key),
    masked: maskKey(key),
    fromEnv: Boolean(process.env.GEMINI_API_KEY),
    model: GEMINI_MODEL,
  };
}

function getRazorpayConfig() {
  const secrets = readSecrets();
  const keyId = String(process.env.RAZORPAY_KEY_ID || secrets.razorpayKeyId || '').trim();
  const keySecret = String(process.env.RAZORPAY_KEY_SECRET || secrets.razorpayKeySecret || '').trim();
  return {
    keyId,
    keySecret,
    enabled: Boolean(keyId && keySecret),
    fromEnv: Boolean(process.env.RAZORPAY_KEY_ID && process.env.RAZORPAY_KEY_SECRET),
  };
}

function getRazorpayStatus() {
  const cfg = getRazorpayConfig();
  return {
    configured: cfg.enabled,
    maskedKeyId: maskKey(cfg.keyId),
    fromEnv: cfg.fromEnv,
  };
}

function signExternalStreamUrl(rawUrl) {
  const str = String(rawUrl || '').trim();
  if (!str) return '';
  const bunnyKey = String(process.env.BUNNY_TOKEN_KEY || readSecrets().bunnyTokenKey || '').trim();
  if (!bunnyKey) return str;
  try {
    const parsed = new URL(str);
    if (!parsed.hostname.endsWith('.b-cdn.net') && !parsed.hostname.includes('bunny')) {
      return str;
    }
    const expires = Math.floor(Date.now() / 1000) + 3 * 60 * 60;
    const hashable = `${bunnyKey}${parsed.pathname}${expires}`;
    const token = crypto.createHash('sha256').update(hashable).digest('base64url');
    parsed.searchParams.set('token', token);
    parsed.searchParams.set('expires', String(expires));
    return parsed.toString();
  } catch {
    return str;
  }
}

function hydrateUnlockedCourse(course) {
  return {
    ...course,
    lessons: (course.lessons || []).map((lesson) => ({
      ...lesson,
      videoUrl: lesson.videoUrl ? signExternalStreamUrl(lesson.videoUrl) : lesson.videoUrl,
      locked: false,
    })),
  };
}

function redactCourseForPublic(course) {
  const isFreeCourse = Number(course.priceInr || 0) <= 0;
  return {
    ...course,
    lessons: (course.lessons || []).map((lesson) => {
      const unlocked = isFreeCourse || Boolean(lesson.isFreePreview);
      if (unlocked) {
        return {
          ...lesson,
          videoUrl: lesson.videoUrl ? signExternalStreamUrl(lesson.videoUrl) : lesson.videoUrl,
          locked: false,
        };
      }
      return {
        id: lesson.id,
        title: lesson.title,
        duration: lesson.duration,
        isFreePreview: false,
        sourceType: lesson.sourceType,
        hasSheet: Boolean(lesson.sheetFile || lesson.tabSheet),
        locked: true,
      };
    }),
  };
}

function computeBundleOffer(courses) {
  const paid = (courses || []).filter((c) => Number(c.priceInr || 0) > 0);
  if (paid.length < 2) return null;
  const fullTotal = paid.reduce((sum, c) => sum + Number(c.priceInr || 0), 0);
  const discounted = Math.max(100, Math.round((fullTotal * 0.83) / 50) * 50 - 1);
  return {
    id: 'combo-all',
    title: 'Complete All-Access Bundle',
    level: 'Combo Bundle',
    priceInr: discounted,
    compareAtInr: fullTotal,
    isBundle: true,
    courseCount: paid.length,
    summary: `Unlock all ${paid.length} paid courses together with 2 live Sector 70 / Zoom check-in classes.`,
    lessons: [],
  };
}

function resolveCourseTarget(courses, courseId) {
  if (courseId === 'combo-all') {
    return computeBundleOffer(courses);
  }
  return (courses || []).find((c) => c.id === courseId) || null;
}

function evaluateCoupon(basePriceInr, rawCouponCode, coupons) {
  const base = Number(basePriceInr || 0);
  const code = String(rawCouponCode || '').trim().toUpperCase();
  if (!code || base <= 0) {
    return { applied: false, code: '', discountInr: 0, finalPriceInr: base };
  }
  const match = (coupons || []).find(
    (c) => c.active !== false && String(c.code || '').trim().toUpperCase() === code
  );
  if (!match) {
    return { applied: false, invalid: true, code, discountInr: 0, finalPriceInr: base };
  }
  const pct = Number(match.discountPercent || 0);
  const flat = Number(match.discountInr || 0);
  const rawDiscount = pct > 0 ? Math.round((base * pct) / 100) : flat;
  const discountInr = Math.max(0, Math.min(base - 1, Math.round(rawDiscount)));
  return {
    applied: true,
    code: String(match.code).trim().toUpperCase(),
    discountInr,
    finalPriceInr: Math.max(1, base - discountInr),
  };
}

function toPublicSite(data) {
  const { inquiries, aiQuota, courseCodes, courseEnrollments, coupons, courses, ...publicData } = data;
  const rzp = getRazorpayConfig();
  const reservedSlots = (inquiries || [])
    .filter((i) => i.dayLabel && i.slotLabel)
    .map((i) => ({ dayLabel: i.dayLabel, slotLabel: i.slotLabel }));
  return {
    ...publicData,
    reservedSlots,
    razorpayEnabled: rzp.enabled,
    bundleOffer: computeBundleOffer(courses),
    courses: (courses || []).map(redactCourseForPublic),
  };
}

function signCourseToken(courseId, code, studentName, deviceId) {
  const exp = Date.now() + 90 * 24 * 60 * 60 * 1000;
  const body = Buffer.from(
    JSON.stringify({ role: 'student', courseId, code, studentName, deviceId, exp })
  ).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyCourseToken(token, targetCourseId, activeCodes) {
  if (!token) return null;
  const parts = String(token).trim().split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (parsed.role !== 'student' || parsed.exp <= Date.now()) return null;
    const matchesCourse = parsed.courseId === targetCourseId || parsed.courseId === 'all';
    if (!matchesCourse) return null;
    if (Array.isArray(activeCodes) && parsed.code) {
      const codeEntry = activeCodes.find(
        (c) => c.code.toUpperCase() === String(parsed.code).toUpperCase()
      );
      if (!codeEntry) return null;
      if (Array.isArray(codeEntry.redemptions) && parsed.deviceId) {
        if (!codeEntry.redemptions.includes(parsed.deviceId)) return null;
      }
      return {
        code: codeEntry.code,
        studentName: codeEntry.studentName || parsed.studentName || 'Student',
      };
    }
    return null;
  } catch {
    return null;
  }
}

function streamProtectedVideo(req, res, filePath) {
  if (!fs.existsSync(filePath)) {
    res.writeHead(404);
    res.end('Video not found');
    return;
  }
  const stat = fs.statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = ALLOWED_VIDEO_EXTS[ext] || 'video/mp4';
  const range = req.headers.range;

  if (range) {
    const match = range.match(/bytes=(\d+)-(\d*)/);
    if (!match) {
      res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
      res.end();
      return;
    }
    const start = Number(match[1]);
    const end = match[2] ? Math.min(Number(match[2]), stat.size - 1) : stat.size - 1;
    if (start >= stat.size || start > end) {
      res.writeHead(416, { 'Content-Range': `bytes */${stat.size}` });
      res.end();
      return;
    }
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': end - start + 1,
      'Content-Type': contentType,
      'Cache-Control': 'no-store',
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
    return;
  }

  res.writeHead(200, {
    'Content-Length': stat.size,
    'Content-Type': contentType,
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-store',
  });
  fs.createReadStream(filePath).pipe(res);
}

function unlinkOrphanedVideos(beforeCourses, afterCourses) {
  const stillUsedVideos = new Set();
  const stillUsedSheets = new Set();
  (afterCourses || []).forEach((c) =>
    (c.lessons || []).forEach((l) => {
      if (l.videoFile) stillUsedVideos.add(path.basename(l.videoFile));
      if (l.sheetFile) stillUsedSheets.add(path.basename(l.sheetFile));
    })
  );
  (beforeCourses || []).forEach((c) =>
    (c.lessons || []).forEach((l) => {
      if (l.videoFile) {
        const base = path.basename(l.videoFile);
        if (!stillUsedVideos.has(base)) {
          const target = path.join(COURSE_VIDEOS_DIR, base);
          if (fs.existsSync(target)) {
            try {
              fs.unlinkSync(target);
            } catch {
              // ignore cleanup errors
            }
          }
        }
      }
      if (l.sheetFile) {
        const baseSheet = path.basename(l.sheetFile);
        if (!stillUsedSheets.has(baseSheet)) {
          const targetSheet = path.join(COURSE_SHEETS_DIR, baseSheet);
          if (fs.existsSync(targetSheet)) {
            try {
              fs.unlinkSync(targetSheet);
            } catch {
              // ignore cleanup errors
            }
          }
        }
      }
    })
  );
}

function broadcastUpdate(publicData) {
  const payload = `event: site-update\ndata: ${JSON.stringify(publicData)}\n\n`;
  for (const res of sseClients) {
    try {
      res.write(payload);
    } catch {
      sseClients.delete(res);
    }
  }
}

function signToken() {
  const exp = Date.now() + SESSION_TTL_MS;
  const body = Buffer.from(JSON.stringify({ role: 'admin', exp })).toString('base64url');
  const sig = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  return `${body}.${sig}`;
}

function verifyToken(authHeader) {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return false;
  const token = authHeader.slice(7).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return false;
  const [body, sig] = parts;
  const expected = crypto.createHmac('sha256', SESSION_SECRET).update(body).digest('base64url');
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;
  try {
    const parsed = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    return parsed.role === 'admin' && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function readRawBody(req, maxBytes = 1024 * 1024) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    let total = 0;
    req.on('data', (chunk) => {
      total += chunk.length;
      if (total > maxBytes) {
        reject(new Error('Payload too large'));
        return;
      }
      chunks.push(chunk);
    });
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

async function readJsonBody(req) {
  const raw = await readRawBody(req);
  try {
    return raw ? JSON.parse(raw) : {};
  } catch {
    throw new Error('Invalid JSON');
  }
}

function timingSafeEqualStr(aStr, bStr) {
  const aHash = crypto.createHash('sha256').update(String(aStr || '')).digest();
  const bHash = crypto.createHash('sha256').update(String(bStr || '')).digest();
  return crypto.timingSafeEqual(aHash, bHash);
}

function getClientIp(req) {
  const fwd = String(req.headers['x-forwarded-for'] || '').split(',')[0].trim();
  return fwd || req.socket?.remoteAddress || 'unknown';
}

function checkAuthRateLimit(ip) {
  const now = Date.now();
  const rec = authAttempts.get(ip);
  if (!rec || now > rec.resetAt) return { blocked: false };
  if (rec.count >= AUTH_MAX_FAILS) {
    return { blocked: true, retrySec: Math.ceil((rec.resetAt - now) / 1000) };
  }
  return { blocked: false };
}

function recordAuthFailure(ip) {
  const now = Date.now();
  const rec = authAttempts.get(ip);
  if (!rec || now > rec.resetAt) {
    authAttempts.set(ip, { count: 1, resetAt: now + AUTH_WINDOW_MS });
  } else {
    rec.count += 1;
  }
}

function validateVideoHeader(filePath, ext) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(16);
    const bytesRead = fs.readSync(fd, buf, 0, 16, 0);
    fs.closeSync(fd);
    if (bytesRead < 8) return false;
    if (ext === '.webm') {
      return buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3;
    }
    const atom = buf.slice(4, 8).toString('ascii');
    return ['ftyp', 'moov', 'mdat', 'wide', 'free', 'skip'].includes(atom);
  } catch {
    return false;
  }
}

function validateSheetHeader(filePath, ext) {
  try {
    const fd = fs.openSync(filePath, 'r');
    const buf = Buffer.alloc(8);
    const bytesRead = fs.readSync(fd, buf, 0, 8, 0);
    fs.closeSync(fd);
    if (ext === '.pdf') {
      return bytesRead >= 4 && buf.slice(0, 4).toString('ascii') === '%PDF';
    }
    return bytesRead >= 1;
  } catch {
    return false;
  }
}

function sendEmailReceipt(toEmail, subject, htmlBody) {
  const to = String(toEmail || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(to)) return;
  const secrets = readSecrets();
  const apiKey = String(process.env.RESEND_API_KEY || secrets.resendApiKey || '').trim();
  if (!apiKey) return;
  const from = String(
    process.env.RESEND_FROM_EMAIL || secrets.resendFromEmail || 'Future Guitarist <onboarding@resend.dev>'
  ).trim();
  fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({ from, to: [to], subject, html: htmlBody }),
  }).catch(() => {});
}

function escapeXmlHtml(s) {
  return String(s || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;');
}

function normalizePhoneOrEmail(raw) {
  const s = String(raw || '').trim();
  if (s.includes('@')) return s.toLowerCase();
  const digits = s.replace(/\D/g, '');
  return digits.length > 10 ? digits.slice(-10) : digits;
}

const youtubeFeedCache = { fetchedAt: 0, channelId: '', videos: [] };

function decodeXmlEntities(text) {
  return String(text || '')
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function classifyYoutubeTitle(title) {
  const t = String(title || '').toLowerCase();
  const cats = [];
  if (/bollywood|gulabi|pehle|janam|dil|sadda|kabhi|kbhi|rahat|rockstar/i.test(t)) cats.push('Bollywood');
  if (/electric|solo|metallica|guns|bohemian|hotel california|misirlou|miserlou/i.test(t)) cats.push('Electric');
  if (/fingerstyle|acoustic|elise|last of us|demon slayer|game of thrones|pirates/i.test(t)) cats.push('Acoustic');
  if (/tab/i.test(t)) cats.push('Tabs');
  return cats.length ? cats : ['Acoustic'];
}

function parseYoutubeRssXml(xmlText) {
  const entries = [];
  const entryRegex = /<entry>([\s\S]*?)<\/entry>/g;
  let m;
  while ((m = entryRegex.exec(String(xmlText || ''))) !== null) {
    const block = m[1];
    const vidMatch = block.match(/<yt:videoId>([^<]+)<\/yt:videoId>/);
    const titleMatch = block.match(/<title>([\s\S]*?)<\/title>/);
    if (!vidMatch || !titleMatch) continue;
    const id = vidMatch[1].trim();
    const title = decodeXmlEntities(titleMatch[1].trim());
    if (!id || !title) continue;
    entries.push({
      id,
      url: `https://www.youtube.com/watch?v=${id}`,
      title,
      duration: 'Cover',
      categories: classifyYoutubeTitle(title),
      tuning: 'Standard (E A D G B E)',
      tab: '',
    });
  }
  return entries;
}

async function fetchYoutubeChannelRss(youtubeUrl) {
  const now = Date.now();
  if (youtubeFeedCache.videos.length > 0 && now - youtubeFeedCache.fetchedAt < 6 * 60 * 60 * 1000) {
    return youtubeFeedCache;
  }
  const targetUrl = String(youtubeUrl || 'https://www.youtube.com/@Futureguitarist').trim();
  let channelId = youtubeFeedCache.channelId;
  if (!channelId) {
    const htmlRes = await fetch(targetUrl, {
      headers: { 'User-Agent': 'Mozilla/5.0 (compatible; FutureGuitaristBot/1.0)' },
    });
    if (!htmlRes.ok) throw new Error(`YouTube channel fetch returned HTTP ${htmlRes.status}`);
    const html = await htmlRes.text();
    const chMatch =
      html.match(/"externalId"\s*:\s*"(UC[a-zA-Z0-9_-]{20,})"/) ||
      html.match(/channel_id=(UC[a-zA-Z0-9_-]{20,})/) ||
      html.match(/itemprop="identifier"\s+content="(UC[a-zA-Z0-9_-]{20,})"/);
    if (!chMatch) throw new Error('Could not resolve YouTube channel ID.');
    channelId = chMatch[1];
  }
  const rssRes = await fetch(`https://www.youtube.com/feeds/videos.xml?channel_id=${encodeURIComponent(channelId)}`);
  if (!rssRes.ok) throw new Error(`YouTube RSS fetch returned HTTP ${rssRes.status}`);
  const rssXml = await rssRes.text();
  const parsed = parseYoutubeRssXml(rssXml);
  youtubeFeedCache.channelId = channelId;
  youtubeFeedCache.videos = parsed;
  youtubeFeedCache.fetchedAt = now;
  return youtubeFeedCache;
}

function notifyLead(kind, summaryText) {
  const botToken = String(process.env.TELEGRAM_BOT_TOKEN || '').trim();
  const chatId = String(process.env.TELEGRAM_CHAT_ID || '').trim();
  if (botToken && chatId) {
    fetch(`https://api.telegram.org/bot${encodeURIComponent(botToken)}/sendMessage`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text: `[Future Guitarist · ${kind}]\n${summaryText}` }),
    }).catch(() => {});
  }
  const webhookUrl = String(process.env.LEAD_WEBHOOK_URL || '').trim();
  if (webhookUrl) {
    fetch(webhookUrl, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ kind, summary: summaryText, timestamp: new Date().toISOString() }),
    }).catch(() => {});
  }
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(data));
}

function sanitizeAiDesignOutput(rawObj, fallbackSite) {
  const theme = ALLOWED_THEMES.has(rawObj.theme) ? rawObj.theme : fallbackSite.theme;
  const layout = ALLOWED_LAYOUTS.has(rawObj.layout) ? rawObj.layout : fallbackSite.layout;
  const fontPairing = ALLOWED_FONTS.has(rawObj.fontPairing)
    ? rawObj.fontPairing
    : 'editorial-serif';

  let sectionOrder = fallbackSite.sectionOrder || ['listen', 'classes', 'contact'];
  if (Array.isArray(rawObj.sectionOrder)) {
    const unique = [...new Set(rawObj.sectionOrder.filter((k) => ALLOWED_SECTIONS.has(k)))];
    if (unique.length === 3) sectionOrder = unique;
  }

  const customVars = {};
  if (rawObj.customVars && typeof rawObj.customVars === 'object') {
    for (const [key, val] of Object.entries(rawObj.customVars)) {
      if (ALLOWED_HEX_VARS.has(key) && typeof val === 'string' && /^#[0-9a-fA-F]{6}$/.test(val.trim())) {
        customVars[key] = val.trim();
      }
      if (key === '--radius' && typeof val === 'string') {
        const px = parseInt(val, 10);
        if (!Number.isNaN(px) && px >= 4 && px <= 24) {
          customVars['--radius'] = `${px}px`;
        }
      }
    }
  }

  const profilePatch = {};
  if (rawObj.profilePatch && typeof rawObj.profilePatch === 'object') {
    if (typeof rawObj.profilePatch.headline === 'string' && rawObj.profilePatch.headline.trim()) {
      profilePatch.headline = rawObj.profilePatch.headline.trim().slice(0, 120);
    }
    if (typeof rawObj.profilePatch.eyebrow === 'string' && rawObj.profilePatch.eyebrow.trim()) {
      profilePatch.eyebrow = rawObj.profilePatch.eyebrow.trim().slice(0, 90);
    }
    if (typeof rawObj.profilePatch.tricityNote === 'string' && rawObj.profilePatch.tricityNote.trim()) {
      profilePatch.tricityNote = rawObj.profilePatch.tricityNote.trim().slice(0, 160);
    }
  }

  const summary =
    typeof rawObj.summary === 'string' && rawObj.summary.trim()
      ? rawObj.summary.trim().slice(0, 160)
      : `Applied ${theme} palette with ${layout} layout.`;

  return {
    summary,
    theme,
    layout,
    sectionOrder,
    fontPairing,
    customVars,
    profilePatch,
  };
}

async function callGeminiDesignApi(apiKey, promptText, currentSite) {
  const systemInstruction = [
    'You are a senior UI/UX web designer redesigning the official website for Sh. Davinder Singh (Future Guitarist / @Futureguitarist), a Guitar Teacher at Pracheen Kala Kendra in Sector 70, Mohali (Chandigarh Tricity).',
    'Return ONLY a single valid JSON object matching this exact schema:',
    '{',
    '  "summary": "1 concise sentence describing the visual/layout redesign",',
    '  "theme": "amber-studio" | "warm-parchment" | "midnight-stage" | "gibson-sunburst" | "rosewood-forest" | "midnight-cobalt" | "obsidian-rain",',
    '  "layout": "studio-split" | "teacher-first" | "booking-forward" | "editorial-grid" | "cinema-stage" | "minimal-dossier" | "acoustic-reversed" | "tricity-hub" | "compact-studio",',
    '  "sectionOrder": permutation of ["listen", "classes", "contact"],',
    '  "fontPairing": "editorial-serif" | "modern-clean" | "classic-mono",',
    '  "customVars": {',
    '    "--bg": "#RRGGBB",',
    '    "--bg-tint": "#RRGGBB",',
    '    "--surface": "#RRGGBB",',
    '    "--text": "#RRGGBB",',
    '    "--text-muted": "#RRGGBB",',
    '    "--accent": "#RRGGBB",',
    '    "--accent-hover": "#RRGGBB",',
    '    "--btn-on-accent": "#RRGGBB",',
    '    "--tab-color": "#RRGGBB",',
    '    "--radius": "12px"',
    '  },',
    '  "profilePatch": { "headline": "optional short hero headline", "eyebrow": "optional short eyebrow" }',
    '}',
    'Ensure WCAG AA text contrast between --text/--bg and --btn-on-accent/--accent. Keep copy tasteful and uncluttered.',
  ].join('\n');

  const userPayload = `Current theme: ${currentSite.theme}, current layout: ${currentSite.layout}, current headline: "${currentSite.profile?.headline || ''}".\nOwner prompt: ${promptText}`;

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(GEMINI_MODEL)}:generateContent`;
  const resp = await fetch(endpoint, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-goog-api-key': apiKey,
    },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: systemInstruction }] },
      contents: [{ role: 'user', parts: [{ text: userPayload }] }],
      generationConfig: {
        responseMimeType: 'application/json',
        temperature: 0.7,
      },
    }),
  });

  const json = await resp.json().catch(() => ({}));
  if (!resp.ok) {
    const apiErr = json?.error?.message || `Gemini API returned HTTP ${resp.status}`;
    throw new Error(apiErr);
  }

  const text = json?.candidates?.[0]?.content?.parts?.[0]?.text;
  if (!text) {
    throw new Error('Gemini returned an empty response.');
  }

  const cleanJson = text.replace(/^```json\s*/i, '').replace(/```$/i, '').trim();
  return JSON.parse(cleanJson);
}

function serveStatic(reqPath, res) {
  const cleanPath = reqPath === '/' ? '/index.html' : reqPath;
  const resolved = path.resolve(ROOT_DIR, `.${cleanPath}`);
  if (
    !resolved.startsWith(ROOT_DIR) ||
    resolved === SECRETS_PATH ||
    resolved.startsWith(COURSE_VIDEOS_DIR) ||
    resolved.startsWith(COURSE_SHEETS_DIR)
  ) {
    res.writeHead(403);
    res.end('Forbidden');
    return;
  }

  fs.readFile(resolved, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end('Not Found');
      return;
    }
    const ext = path.extname(resolved).toLowerCase();
    if (cleanPath === '/index.html') {
      const publicBase = String(process.env.PUBLIC_BASE_URL || '').replace(/\/+$/, '');
      if (publicBase) {
        const htmlStr = content
          .toString('utf8')
          .replace(/__CANONICAL_ORIGIN__/g, publicBase);
        res.writeHead(200, {
          'Content-Type': 'text/html; charset=utf-8',
          'Cache-Control': 'no-cache',
        });
        return res.end(htmlStr);
      }
    }
    res.writeHead(200, {
      'Content-Type': MIME_TYPES[ext] || 'application/octet-stream',
      'Cache-Control': 'no-cache',
    });
    res.end(content);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://${req.headers.host || 'localhost'}`);
  const pathname = url.pathname;

  try {
    if (req.method === 'GET' && pathname === '/api/health') {
      const persistentDisk = DATA_DIR !== path.join(ROOT_DIR, 'data') || !IS_PROD;
      const emailConfigured = Boolean(process.env.RESEND_API_KEY || readSecrets().resendApiKey);
      const remoteDbConnected = Boolean(getTursoConfig());
      return sendJson(res, 200, {
        ok: true,
        mode: 'node-json-sse',
        model: GEMINI_MODEL,
        persistentDisk,
        emailConfigured,
        remoteDbConnected,
      });
    }

    if (req.method === 'GET' && pathname === '/api/site') {
      return sendJson(res, 200, toPublicSite(readStore()));
    }

    if (req.method === 'GET' && pathname === '/api/live-stream') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      });
      res.write('event: connected\ndata: {"ok":true}\n\n');
      sseClients.add(res);
      req.on('close', () => sseClients.delete(res));
      return;
    }

    if (req.method === 'POST' && pathname === '/api/auth') {
      if (IS_PROD && !ADMIN_PASSCODE) {
        return sendJson(res, 503, { error: 'Server misconfigured: ADMIN_PASSCODE is required in production.' });
      }
      const ip = getClientIp(req);
      const rate = checkAuthRateLimit(ip);
      if (rate.blocked) {
        return sendJson(res, 429, { error: `Too many failed attempts. Try again in ${rate.retrySec}s.` });
      }
      const body = await readJsonBody(req);
      if (!timingSafeEqualStr(String(body.passcode || ''), ADMIN_PASSCODE)) {
        recordAuthFailure(ip);
        return sendJson(res, 401, { error: 'Invalid passcode' });
      }
      authAttempts.delete(ip);
      return sendJson(res, 200, { token: signToken() });
    }

    if (req.method === 'GET' && pathname === '/api/admin/backup') {
      if (!verifyToken(req.headers.authorization)) {
        return sendJson(res, 401, { error: 'Unauthorized' });
      }
      const stamp = new Date().toISOString().slice(0, 10);
      const snapshot = readStore();
      res.writeHead(200, {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="future-guitarist-backup-${stamp}.json"`,
        'Cache-Control': 'no-store',
      });
      return res.end(JSON.stringify(snapshot, null, 2));
    }

    if (req.method === 'GET' && pathname === '/api/admin/site') {
      if (!verifyToken(req.headers.authorization)) {
        return sendJson(res, 401, { error: 'Unauthorized' });
      }
      const store = readStore();
      return sendJson(res, 200, {
        ...store,
        geminiKeyStatus: getGeminiKeyStatus(),
        razorpayStatus: getRazorpayStatus(),
      });
    }

    if (req.method === 'POST' && pathname === '/api/admin/razorpay-keys') {
      if (!verifyToken(req.headers.authorization)) {
        return sendJson(res, 401, { error: 'Unauthorized' });
      }
      const body = await readJsonBody(req);
      const keyId = String(body.keyId || '').trim();
      const keySecret = String(body.keySecret || '').trim();
      const secrets = readSecrets();
      if (keyId && keySecret) {
        secrets.razorpayKeyId = keyId;
        secrets.razorpayKeySecret = keySecret;
      } else {
        delete secrets.razorpayKeyId;
        delete secrets.razorpayKeySecret;
      }
      writeSecrets(secrets);
      broadcastUpdate(toPublicSite(readStore()));
      return sendJson(res, 200, { ok: true, razorpayStatus: getRazorpayStatus() });
    }

    if (req.method === 'POST' && pathname === '/api/admin/gemini-key') {
      if (!verifyToken(req.headers.authorization)) {
        return sendJson(res, 401, { error: 'Unauthorized' });
      }
      const body = await readJsonBody(req);
      const nextKey = String(body.apiKey || '').trim();
      const secrets = readSecrets();
      if (nextKey) {
        secrets.geminiApiKey = nextKey;
      } else {
        delete secrets.geminiApiKey;
      }
      writeSecrets(secrets);
      return sendJson(res, 200, { ok: true, geminiKeyStatus: getGeminiKeyStatus() });
    }

    if (req.method === 'POST' && pathname === '/api/ai/design') {
      if (!verifyToken(req.headers.authorization)) {
        return sendJson(res, 401, { error: 'Unauthorized' });
      }
      const body = await readJsonBody(req);
      const promptText = String(body.prompt || '').trim();
      if (!promptText) {
        return sendJson(res, 400, { error: 'Please describe the design change you want.' });
      }

      const current = readStore();
      const quota = current.aiQuota || { maxPrompts: 4, usedPrompts: 0, history: [] };
      if (quota.usedPrompts >= quota.maxPrompts) {
        return sendJson(res, 403, {
          error: `All ${quota.maxPrompts} AI design prompts have been used. You can still restore any saved AI design below.`,
          aiQuota: quota,
        });
      }

      const apiKey = getGeminiKey();
      if (!apiKey) {
        return sendJson(res, 400, {
          error: 'No Gemini API key configured. Save your Gemini API key above first.',
        });
      }

      const rawDesign = await callGeminiDesignApi(apiKey, promptText, current);
      const sanitized = sanitizeAiDesignOutput(rawDesign, current);

      const snapshot = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        prompt: promptText.slice(0, 280),
        summary: sanitized.summary,
        theme: sanitized.theme,
        layout: sanitized.layout,
        sectionOrder: sanitized.sectionOrder,
        fontPairing: sanitized.fontPairing,
        customVars: sanitized.customVars,
        profilePatch: sanitized.profilePatch,
      };

      const updated = {
        ...current,
        theme: sanitized.theme,
        layout: sanitized.layout,
        sectionOrder: sanitized.sectionOrder,
        aiDesign: {
          enabled: true,
          fontPairing: sanitized.fontPairing,
          customVars: sanitized.customVars,
        },
        profile: {
          ...(current.profile || {}),
          ...sanitized.profilePatch,
        },
        aiQuota: {
          maxPrompts: quota.maxPrompts,
          usedPrompts: quota.usedPrompts + 1,
          history: [snapshot, ...(quota.history || [])].slice(0, 4),
        },
      };

      writeStore(updated);
      broadcastUpdate(toPublicSite(updated));
      return sendJson(res, 200, {
        ok: true,
        site: { ...updated, geminiKeyStatus: getGeminiKeyStatus() },
      });
    }

    if (req.method === 'POST' && pathname === '/api/ai/restore') {
      if (!verifyToken(req.headers.authorization)) {
        return sendJson(res, 401, { error: 'Unauthorized' });
      }
      const body = await readJsonBody(req);
      const current = readStore();

      let updated;
      if (body.reset) {
        updated = {
          ...current,
          aiDesign: { enabled: false, fontPairing: 'editorial-serif', customVars: {} },
        };
      } else {
        const snap = (current.aiQuota?.history || []).find((h) => h.id === body.historyId);
        if (!snap) {
          return sendJson(res, 404, { error: 'Snapshot not found' });
        }
        updated = {
          ...current,
          theme: snap.theme,
          layout: snap.layout,
          sectionOrder: snap.sectionOrder,
          aiDesign: {
            enabled: true,
            fontPairing: snap.fontPairing,
            customVars: snap.customVars,
          },
          profile: {
            ...(current.profile || {}),
            ...(snap.profilePatch || {}),
          },
        };
      }

      writeStore(updated);
      broadcastUpdate(toPublicSite(updated));
      return sendJson(res, 200, {
        ok: true,
        site: { ...updated, geminiKeyStatus: getGeminiKeyStatus() },
      });
    }

    if (req.method === 'POST' && pathname === '/api/site') {
      if (!verifyToken(req.headers.authorization)) {
        return sendJson(res, 401, { error: 'Unauthorized' });
      }
      const patch = await readJsonBody(req);
      const current = readStore();
      const { aiQuota, inquiries, geminiKeyStatus, courseCodes, courseEnrollments, ...safePatch } = patch;
      const updated = {
        ...current,
        ...safePatch,
        inquiries: current.inquiries || [],
        aiQuota: current.aiQuota || { maxPrompts: 4, usedPrompts: 0, history: [] },
        courseCodes: current.courseCodes || [],
        courseEnrollments: current.courseEnrollments || [],
      };
      writeStore(updated);
      const pub = toPublicSite(updated);
      broadcastUpdate(pub);
      return sendJson(res, 200, pub);
    }

    if (req.method === 'POST' && pathname === '/api/admin/upload-video') {
      if (!verifyToken(req.headers.authorization)) {
        return sendJson(res, 401, { error: 'Unauthorized' });
      }
      const rawName = String(req.headers['x-filename'] || 'lesson.mp4');
      const ext = path.extname(rawName).toLowerCase();
      if (!ALLOWED_VIDEO_EXTS[ext]) {
        return sendJson(res, 400, { error: 'Unsupported format. Upload MP4, WebM, MOV, or M4V.' });
      }
      const contentLen = Number(req.headers['content-length'] || 0);
      if (contentLen > MAX_VIDEO_BYTES) {
        return sendJson(res, 413, { error: 'Video exceeds 250 MB upload limit.' });
      }

      const fileName = `${crypto.randomUUID()}${ext}`;
      const destPath = path.join(COURSE_VIDEOS_DIR, fileName);
      let written = 0;
      let aborted = false;

      await new Promise((resolve, reject) => {
        const ws = fs.createWriteStream(destPath);
        req.on('data', (chunk) => {
          written += chunk.length;
          if (written > MAX_VIDEO_BYTES && !aborted) {
            aborted = true;
            ws.destroy();
            fs.unlink(destPath, () => {});
            reject(new Error('Video exceeds 250 MB upload limit.'));
          }
        });
        req.on('error', (err) => {
          ws.destroy();
          fs.unlink(destPath, () => {});
          reject(err);
        });
        ws.on('finish', () => {
          if (!aborted) resolve();
        });
        ws.on('error', reject);
        req.pipe(ws);
      });

      if (written === 0) {
        fs.unlink(destPath, () => {});
        return sendJson(res, 400, { error: 'Empty video file.' });
      }
      if (!validateVideoHeader(destPath, ext)) {
        fs.unlink(destPath, () => {});
        return sendJson(res, 400, { error: 'Invalid video container header. Upload a genuine MP4/WebM/MOV file.' });
      }
      return sendJson(res, 201, { ok: true, videoFile: fileName, bytes: written });
    }

    if (req.method === 'POST' && pathname === '/api/admin/upload-sheet') {
      if (!verifyToken(req.headers.authorization)) {
        return sendJson(res, 401, { error: 'Unauthorized' });
      }
      const rawName = String(req.headers['x-filename'] || 'practice-sheet.pdf');
      const ext = path.extname(rawName).toLowerCase();
      if (!ALLOWED_SHEET_EXTS[ext]) {
        return sendJson(res, 400, { error: 'Unsupported practice sheet format. Upload PDF or TXT.' });
      }
      const contentLen = Number(req.headers['content-length'] || 0);
      if (contentLen > MAX_SHEET_BYTES) {
        return sendJson(res, 413, { error: 'Practice sheet exceeds 15 MB limit.' });
      }
      const fileName = `${crypto.randomUUID()}${ext}`;
      const destPath = path.join(COURSE_SHEETS_DIR, fileName);
      let written = 0;
      let aborted = false;

      await new Promise((resolve, reject) => {
        const ws = fs.createWriteStream(destPath);
        req.on('data', (chunk) => {
          written += chunk.length;
          if (written > MAX_SHEET_BYTES && !aborted) {
            aborted = true;
            ws.destroy();
            fs.unlink(destPath, () => {});
            reject(new Error('Practice sheet exceeds 15 MB limit.'));
          }
        });
        req.on('error', (err) => {
          ws.destroy();
          fs.unlink(destPath, () => {});
          reject(err);
        });
        ws.on('finish', () => {
          if (!aborted) resolve();
        });
        ws.on('error', reject);
        req.pipe(ws);
      });

      if (written === 0 || !validateSheetHeader(destPath, ext)) {
        fs.unlink(destPath, () => {});
        return sendJson(res, 400, { error: 'Invalid PDF or TXT practice sheet.' });
      }
      return sendJson(res, 201, { ok: true, sheetFile: fileName, bytes: written });
    }

    if (req.method === 'POST' && pathname === '/api/admin/sync-youtube') {
      if (!verifyToken(req.headers.authorization)) {
        return sendJson(res, 401, { error: 'Unauthorized' });
      }
      const body = await readJsonBody(req);
      const current = readStore();
      let rssEntries = [];
      if (typeof body.rssXml === 'string' && body.rssXml.trim()) {
        rssEntries = parseYoutubeRssXml(body.rssXml);
      } else {
        try {
          const feed = await fetchYoutubeChannelRss(current.profile?.youtubeUrl);
          rssEntries = feed.videos || [];
        } catch (err) {
          return sendJson(res, 502, { error: err.message || 'YouTube feed sync failed.' });
        }
      }
      const existingIds = new Set((current.videos || []).map((v) => String(v.id || '').trim()));
      const newOnes = rssEntries.filter((v) => v.id && !existingIds.has(v.id));
      if (newOnes.length > 0) {
        current.videos = [...newOnes, ...(current.videos || [])];
        writeStore(current);
        broadcastUpdate(toPublicSite(current));
      }
      return sendJson(res, 200, { ok: true, addedCount: newOnes.length, videos: current.videos });
    }

    if (req.method === 'POST' && pathname === '/api/admin/courses/save') {
      if (!verifyToken(req.headers.authorization)) {
        return sendJson(res, 401, { error: 'Unauthorized' });
      }
      const body = await readJsonBody(req);
      if (!Array.isArray(body.courses)) {
        return sendJson(res, 400, { error: 'courses array required' });
      }
      const current = readStore();
      unlinkOrphanedVideos(current.courses, body.courses);
      const updated = { ...current, courses: body.courses };
      writeStore(updated);
      broadcastUpdate(toPublicSite(updated));
      return sendJson(res, 200, {
        ok: true,
        site: { ...updated, geminiKeyStatus: getGeminiKeyStatus() },
      });
    }

    if (req.method === 'POST' && pathname === '/api/admin/course-code') {
      if (!verifyToken(req.headers.authorization)) {
        return sendJson(res, 401, { error: 'Unauthorized' });
      }
      const body = await readJsonBody(req);
      const rawCourseId = String(body.courseId || '').trim();
      const courseId = rawCourseId === 'combo-all' ? 'all' : rawCourseId;
      const studentName = String(body.studentName || 'Student').trim().slice(0, 80);
      const enrollmentId = String(body.enrollmentId || '').trim();
      if (!courseId) {
        return sendJson(res, 400, { error: 'courseId required' });
      }

      const current = readStore();
      const code = `DAV-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      const newCode = {
        code,
        courseId,
        studentName,
        maxDevices: 2,
        redemptions: [],
        createdAt: new Date().toISOString(),
      };
      current.courseCodes = [newCode, ...(current.courseCodes || [])];

      if (enrollmentId) {
        current.courseEnrollments = (current.courseEnrollments || []).map((enr) =>
          enr.id === enrollmentId ? { ...enr, status: 'approved', accessCode: code } : enr
        );
      }

      writeStore(current);
      return sendJson(res, 201, {
        ok: true,
        codeEntry: newCode,
        courseCodes: current.courseCodes,
        courseEnrollments: current.courseEnrollments,
      });
    }

    if (req.method === 'DELETE' && pathname.startsWith('/api/admin/course-code/')) {
      if (!verifyToken(req.headers.authorization)) {
        return sendJson(res, 401, { error: 'Unauthorized' });
      }
      const code = decodeURIComponent(pathname.slice('/api/admin/course-code/'.length));
      const current = readStore();
      current.courseCodes = (current.courseCodes || []).filter((c) => c.code !== code);
      writeStore(current);
      return sendJson(res, 200, { ok: true, courseCodes: current.courseCodes });
    }

    if (req.method === 'DELETE' && pathname.startsWith('/api/admin/course-enrollment/')) {
      if (!verifyToken(req.headers.authorization)) {
        return sendJson(res, 401, { error: 'Unauthorized' });
      }
      const id = decodeURIComponent(pathname.slice('/api/admin/course-enrollment/'.length));
      const current = readStore();
      current.courseEnrollments = (current.courseEnrollments || []).filter((e) => e.id !== id);
      writeStore(current);
      return sendJson(res, 200, { ok: true, courseEnrollments: current.courseEnrollments });
    }

    if (req.method === 'POST' && pathname === '/api/admin/refund') {
      if (!verifyToken(req.headers.authorization)) {
        return sendJson(res, 401, { error: 'Unauthorized' });
      }
      const body = await readJsonBody(req);
      const enrollmentId = String(body.enrollmentId || '').trim();
      const reason = String(body.reason || 'Admin initiated refund').trim().slice(0, 240);
      if (!enrollmentId) {
        return sendJson(res, 400, { error: 'enrollmentId required' });
      }
      const current = readStore();
      const enrollments = current.courseEnrollments || [];
      const target = enrollments.find((e) => e.id === enrollmentId);
      if (!target) {
        return sendJson(res, 404, { error: 'Enrollment not found' });
      }
      if (target.status === 'refunded') {
        return sendJson(res, 400, { error: 'Enrollment is already refunded' });
      }

      const rzpPayId =
        String(target.razorpayPaymentId || '').trim() ||
        (String(target.paymentMethod || '').match(/Razorpay \((pay_[^)]+)\)/i)?.[1] || '');
      const rzp = getRazorpayConfig();
      let refundId = 'manual-refund';

      if (rzpPayId && rzp.enabled && body.manualOnly !== true) {
        const amountPaise = Math.max(100, Math.round(Number(target.priceInr || 0) * 100));
        const authHeader = Buffer.from(`${rzp.keyId}:${rzp.keySecret}`).toString('base64');
        const rzpRes = await fetch(`https://api.razorpay.com/v1/payments/${encodeURIComponent(rzpPayId)}/refund`, {
          method: 'POST',
          headers: {
            Authorization: `Basic ${authHeader}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            amount: amountPaise,
            notes: { enrollmentId, reason, courseId: target.courseId || '' },
          }),
        });
        const rzpJson = await rzpRes.json().catch(() => ({}));
        if (!rzpRes.ok || !rzpJson.id) {
          return sendJson(res, 502, {
            error: rzpJson?.error?.description || 'Razorpay refund API failed',
          });
        }
        refundId = String(rzpJson.id);
      }

      const refundedAt = new Date().toISOString();
      current.courseEnrollments = enrollments.map((e) =>
        e.id === enrollmentId
          ? {
              ...e,
              status: 'refunded',
              refundId,
              refundedAt,
              refundReason: reason,
            }
          : e
      );
      if (target.accessCode) {
        current.courseCodes = (current.courseCodes || []).filter((c) => c.code !== target.accessCode);
      }
      writeStore(current);
      notifyLead(
        'Course Refunded',
        `${target.name} (${target.contact}) · ${target.courseTitle} ₹${target.priceInr} · ${refundId}`
      );
      return sendJson(res, 200, {
        ok: true,
        refundId,
        courseEnrollments: current.courseEnrollments,
        courseCodes: current.courseCodes,
      });
    }

    if (req.method === 'POST' && pathname === '/api/admin/coupons/save') {
      if (!verifyToken(req.headers.authorization)) {
        return sendJson(res, 401, { error: 'Unauthorized' });
      }
      const body = await readJsonBody(req);
      if (!Array.isArray(body.coupons)) {
        return sendJson(res, 400, { error: 'coupons array required' });
      }
      const cleanCoupons = body.coupons
        .map((c) => ({
          code: String(c.code || '').trim().toUpperCase().slice(0, 32),
          discountPercent: Math.max(0, Math.min(95, Number(c.discountPercent || 0))),
          discountInr: Math.max(0, Number(c.discountInr || 0)),
          active: c.active !== false,
        }))
        .filter((c) => c.code);
      const current = readStore();
      const updated = { ...current, coupons: cleanCoupons };
      writeStore(updated);
      return sendJson(res, 200, { ok: true, coupons: updated.coupons });
    }

    if (req.method === 'POST' && pathname === '/api/courses/coupon') {
      const body = await readJsonBody(req);
      const courseId = String(body.courseId || '').trim();
      const couponCode = String(body.couponCode || '').trim();
      const current = readStore();
      const course = resolveCourseTarget(current.courses, courseId);
      if (!course || Number(course.priceInr || 0) <= 0) {
        return sendJson(res, 404, { error: 'Paid course not found.' });
      }
      const ev = evaluateCoupon(course.priceInr, couponCode, current.coupons);
      if (!ev.applied) {
        return sendJson(res, 404, { error: 'Invalid or inactive coupon code.' });
      }
      return sendJson(res, 200, {
        ok: true,
        code: ev.code,
        basePriceInr: Number(course.priceInr),
        discountInr: ev.discountInr,
        finalPriceInr: ev.finalPriceInr,
      });
    }

    if (req.method === 'POST' && pathname === '/api/courses/enroll') {
      const body = await readJsonBody(req);
      const courseId = String(body.courseId || '').trim();
      const name = String(body.name || '').trim().slice(0, 120);
      const contact = String(body.contact || '').trim().slice(0, 120);
      const paymentMethod = String(body.paymentMethod || 'UPI / Razorpay').slice(0, 60);
      if (!courseId || !name || !contact) {
        return sendJson(res, 400, { error: 'Course, name, and phone/email are required.' });
      }
      const current = readStore();
      const course = resolveCourseTarget(current.courses, courseId);
      if (!course) {
        return sendJson(res, 404, { error: 'Course not found' });
      }
      const ev = evaluateCoupon(course.priceInr, body.couponCode, current.coupons);
      const chargedPriceInr = ev.applied ? ev.finalPriceInr : Number(course.priceInr || 0);
      const entry = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        courseId,
        courseTitle: course.title,
        priceInr: chargedPriceInr,
        couponCode: ev.applied ? ev.code : '',
        name,
        contact,
        paymentMethod,
        status: 'pending',
        accessCode: '',
      };
      current.courseEnrollments = [entry, ...(current.courseEnrollments || [])];
      writeStore(current);
      notifyLead('Course Request', `${name} (${contact}) · ${course.title} (${paymentMethod})`);
      return sendJson(res, 201, { ok: true, enrollment: entry });
    }

    if (req.method === 'POST' && pathname === '/api/courses/order') {
      const body = await readJsonBody(req);
      const courseId = String(body.courseId || '').trim();
      const name = String(body.name || '').trim().slice(0, 120);
      const contact = String(body.contact || '').trim().slice(0, 120);
      if (!courseId || !name || !contact) {
        return sendJson(res, 400, { error: 'Course, name, and phone/email are required.' });
      }
      const rzp = getRazorpayConfig();
      if (!rzp.enabled) {
        return sendJson(res, 400, { error: 'Razorpay checkout is not configured yet.' });
      }
      const current = readStore();
      const course = resolveCourseTarget(current.courses, courseId);
      if (!course || Number(course.priceInr || 0) <= 0) {
        return sendJson(res, 400, { error: 'Paid course not found.' });
      }

      const ev = evaluateCoupon(course.priceInr, body.couponCode, current.coupons);
      if (ev.invalid) {
        return sendJson(res, 400, { error: 'Invalid or inactive promo coupon code.' });
      }

      const amountPaise = Math.round(Number(ev.finalPriceInr) * 100);
      const authHeader = `Basic ${Buffer.from(`${rzp.keyId}:${rzp.keySecret}`).toString('base64')}`;
      const orderResp = await fetch('https://api.razorpay.com/v1/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: authHeader,
        },
        body: JSON.stringify({
          amount: amountPaise,
          currency: 'INR',
          receipt: `sd_${courseId}_${Date.now()}`.slice(0, 40),
          notes: {
            courseId,
            studentName: name,
            studentContact: contact,
            couponCode: ev.applied ? ev.code : '',
            finalPriceInr: String(ev.finalPriceInr),
          },
        }),
      });
      const orderJson = await orderResp.json().catch(() => ({}));
      if (!orderResp.ok || !orderJson.id) {
        return sendJson(res, 502, {
          error: orderJson?.error?.description || 'Failed to create Razorpay order.',
        });
      }

      return sendJson(res, 201, {
        ok: true,
        keyId: rzp.keyId,
        orderId: orderJson.id,
        amountPaise,
        currency: 'INR',
        courseTitle: course.title,
        couponApplied: ev.applied ? ev.code : '',
        finalPriceInr: ev.finalPriceInr,
      });
    }

    if (req.method === 'POST' && pathname === '/api/courses/verify') {
      const body = await readJsonBody(req);
      const courseId = String(body.courseId || '').trim();
      const orderId = String(body.razorpay_order_id || '').trim();
      const paymentId = String(body.razorpay_payment_id || '').trim();
      const signature = String(body.razorpay_signature || '').trim();
      const name = String(body.name || 'Student').trim().slice(0, 120);
      const contact = String(body.contact || '').trim().slice(0, 120);
      const deviceId = String(body.deviceId || '').trim().slice(0, 64) || crypto.randomUUID();

      const rzp = getRazorpayConfig();
      if (!rzp.enabled || !orderId || !paymentId || !signature || !courseId) {
        return sendJson(res, 400, { error: 'Invalid payment verification payload.' });
      }

      const expectedSig = crypto
        .createHmac('sha256', rzp.keySecret)
        .update(`${orderId}|${paymentId}`)
        .digest('hex');
      const a = Buffer.from(signature, 'utf8');
      const b = Buffer.from(expectedSig, 'utf8');
      if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
        return sendJson(res, 403, { error: 'Payment signature verification failed.' });
      }

      const current = readStore();
      const course = resolveCourseTarget(current.courses, courseId);
      if (!course) {
        return sendJson(res, 404, { error: 'Course not found.' });
      }
      const ev = evaluateCoupon(course.priceInr, body.couponCode, current.coupons);
      const chargedPriceInr = ev.applied ? ev.finalPriceInr : Number(course.priceInr || 0);
      const codeScopeId = course.isBundle ? 'all' : courseId;

      const paymentRef = `Razorpay (${paymentId})`;
      const existingEnrollment = (current.courseEnrollments || []).find(
        (enr) =>
          (enr.razorpayPaymentId && enr.razorpayPaymentId === paymentId) ||
          (enr.paymentMethod === paymentRef && enr.accessCode)
      );
      if (existingEnrollment) {
        if (existingEnrollment.status === 'refunded') {
          return sendJson(res, 403, { error: 'This payment was refunded and course access has been revoked.' });
        }
        const existingCodeObj = (current.courseCodes || []).find(
          (c) => c.code === existingEnrollment.accessCode
        );
        if (existingCodeObj) {
          if (Array.isArray(existingCodeObj.redemptions) && !existingCodeObj.redemptions.includes(deviceId)) {
            if (existingCodeObj.redemptions.length < (existingCodeObj.maxDevices || 2)) {
              existingCodeObj.redemptions.push(deviceId);
              writeStore(current);
            }
          }
          const token = signCourseToken(courseId, existingCodeObj.code, existingEnrollment.name || name, deviceId);
          return sendJson(res, 200, {
            ok: true,
            idempotent: true,
            accessCode: existingCodeObj.code,
            courseToken: token,
            deviceId,
            studentLabel: `${existingEnrollment.name || name} · ${existingCodeObj.code}`,
            course: {
              ...course,
              lessons: (course.lessons || []).map((l) => ({ ...l, locked: false })),
            },
          });
        }
      }

      const code = `DAV-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
      const newCode = {
        code,
        courseId: codeScopeId,
        studentName: name,
        maxDevices: 2,
        redemptions: [deviceId],
        createdAt: new Date().toISOString(),
      };
      current.courseCodes = [newCode, ...(current.courseCodes || [])];

      const paidEntry = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        courseId,
        courseTitle: course.title,
        priceInr: chargedPriceInr,
        couponCode: ev.applied ? ev.code : '',
        name,
        contact,
        paymentMethod: paymentRef,
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        status: 'paid',
        accessCode: code,
      };
      current.courseEnrollments = [paidEntry, ...(current.courseEnrollments || [])];
      writeStore(current);
      notifyLead(
        'Paid Course',
        `${name} (${contact}) unlocked ${course.title} ₹${chargedPriceInr}${ev.applied ? ` [${ev.code}]` : ''} · Code ${code}`
      );
      sendEmailReceipt(
        contact,
        `Course Unlocked: ${course.title} (${code})`,
        `<div style="font-family:sans-serif;line-height:1.6;color:#1c1915">
          <h2>Welcome to Future Guitarist Studio</h2>
          <p>Hi ${escapeXmlHtml(name)}, your enrollment in <strong>${escapeXmlHtml(course.title)}</strong> (₹${Number(chargedPriceInr).toLocaleString('en-IN')}) is confirmed.</p>
          <p><strong>Unlock Code (up to 2 devices):</strong> <code style="font-size:1.15em;padding:4px 8px;background:#f4eee4;border-radius:6px">${escapeXmlHtml(code)}</code></p>
          <p>Order ID: ${escapeXmlHtml(orderId)}<br/>Payment ID: ${escapeXmlHtml(paymentId)}</p>
          <p>Sh. Davinder Singh · Pracheen Kala Kendra Guitar Faculty, Sector 70, Mohali</p>
        </div>`
      );

      const token = signCourseToken(codeScopeId, code, name, deviceId);
      return sendJson(res, 200, {
        ok: true,
        accessCode: code,
        courseToken: token,
        deviceId,
        unlockedAll: Boolean(course.isBundle),
        allCourses: course.isBundle ? (current.courses || []).map(hydrateUnlockedCourse) : undefined,
        studentLabel: `${name} · ${code}`,
        course: hydrateUnlockedCourse(course.isBundle ? (current.courses || [])[0] || course : course),
      });
    }

    if (req.method === 'POST' && pathname === '/api/webhooks/razorpay') {
      const secrets = readSecrets();
      const whSecret = String(process.env.RAZORPAY_WEBHOOK_SECRET || secrets.razorpayWebhookSecret || '').trim();
      const sig = String(req.headers['x-razorpay-signature'] || '').trim();
      if (!whSecret || !sig) {
        return sendJson(res, 400, { error: 'Webhook secret or signature missing.' });
      }
      const rawBody = await readRawBody(req);
      const expectedSig = crypto.createHmac('sha256', whSecret).update(rawBody).digest('hex');
      if (!timingSafeEqualStr(sig, expectedSig)) {
        return sendJson(res, 403, { error: 'Invalid webhook signature.' });
      }
      const event = JSON.parse(rawBody || '{}');
      if (event.event === 'payment.captured') {
        const pay = event.payload?.payment?.entity || {};
        const paymentId = String(pay.id || '').trim();
        const orderId = String(pay.order_id || '').trim();
        const notes = pay.notes || {};
        const courseId = String(notes.courseId || '').trim();
        const name = String(notes.studentName || 'Student').trim().slice(0, 120);
        const contact = String(notes.studentContact || pay.contact || pay.email || '').trim().slice(0, 120);
        const current = readStore();
        const paymentRef = `Razorpay (${paymentId})`;
        const exists = (current.courseEnrollments || []).some(
          (e) => e.razorpayPaymentId === paymentId || e.paymentMethod === paymentRef
        );
        const course = (current.courses || []).find((c) => c.id === courseId);
        if (!exists && paymentId && course) {
          const code = `DAV-${crypto.randomBytes(2).toString('hex').toUpperCase()}`;
          current.courseCodes = [
            { code, courseId, studentName: name, maxDevices: 2, redemptions: [], createdAt: new Date().toISOString() },
            ...(current.courseCodes || []),
          ];
          current.courseEnrollments = [
            {
              id: crypto.randomUUID(),
              createdAt: new Date().toISOString(),
              courseId,
              courseTitle: course.title,
              priceInr: Number(course.priceInr || 0),
              name,
              contact,
              paymentMethod: paymentRef,
              razorpayOrderId: orderId,
              razorpayPaymentId: paymentId,
              status: 'paid',
              accessCode: code,
            },
            ...(current.courseEnrollments || []),
          ];
          writeStore(current);
          notifyLead('Webhook Paid Course', `${name} (${contact}) · ${course.title} · Code ${code}`);
        }
      } else if (event.event === 'refund.processed') {
        const ref = event.payload?.refund?.entity || {};
        const refundId = String(ref.id || '').trim();
        const paymentId = String(ref.payment_id || '').trim();
        if (paymentId) {
          const current = readStore();
          const paymentRef = `Razorpay (${paymentId})`;
          const matchedCodes = new Set();
          let updated = false;
          current.courseEnrollments = (current.courseEnrollments || []).map((enr) => {
            if (enr.razorpayPaymentId === paymentId || enr.paymentMethod === paymentRef) {
              if (enr.accessCode) matchedCodes.add(enr.accessCode);
              if (enr.status !== 'refunded' || (refundId && enr.refundId !== refundId)) {
                updated = true;
                return {
                  ...enr,
                  status: 'refunded',
                  refundId: refundId || enr.refundId || 'razorpay-refund',
                  refundedAt: enr.refundedAt || new Date().toISOString(),
                  refundReason: enr.refundReason || 'Razorpay webhook refund.processed',
                };
              }
            }
            return enr;
          });
          if (matchedCodes.size > 0) {
            const beforeLen = (current.courseCodes || []).length;
            current.courseCodes = (current.courseCodes || []).filter((c) => !matchedCodes.has(c.code));
            if (current.courseCodes.length !== beforeLen) updated = true;
          }
          if (updated) {
            writeStore(current);
            notifyLead('Webhook Refund Processed', `Payment ${paymentId} · Refund ${refundId}`);
          }
        }
      }
      return sendJson(res, 200, { ok: true });
    }

    if (req.method === 'POST' && pathname === '/api/courses/redeem') {
      const body = await readJsonBody(req);
      const courseId = String(body.courseId || '').trim();
      const code = String(body.code || '').trim().toUpperCase();
      const deviceId = String(body.deviceId || '').trim().slice(0, 64) || crypto.randomUUID();
      if (!courseId || !code) {
        return sendJson(res, 400, { error: 'Enter your access code.' });
      }
      const current = readStore();
      const course = (current.courses || []).find((c) => c.id === courseId);
      if (!course) {
        return sendJson(res, 404, { error: 'Course not found' });
      }
      const match = (current.courseCodes || []).find(
        (c) => c.code.toUpperCase() === code && (c.courseId === courseId || c.courseId === 'all')
      );
      if (!match) {
        return sendJson(res, 403, { error: 'Invalid access code for this course.' });
      }

      const maxDevices = Number(match.maxDevices || 2);
      const redemptions = Array.isArray(match.redemptions) ? match.redemptions : [];
      if (!redemptions.includes(deviceId)) {
        if (redemptions.length >= maxDevices) {
          return sendJson(res, 403, {
            error: `This code reached its ${maxDevices}-device limit (to prevent sharing). Ask Davinder for a fresh code.`,
          });
        }
        match.redemptions = [...redemptions, deviceId];
        writeStore(current);
      }

      const token = signCourseToken(courseId, match.code, match.studentName || 'Student', deviceId);
      return sendJson(res, 200, {
        ok: true,
        courseToken: token,
        deviceId,
        studentLabel: `${match.studentName || 'Student'} · ${match.code}`,
        course: hydrateUnlockedCourse(course),
      });
    }

    if (req.method === 'POST' && pathname === '/api/courses/recover') {
      const ipKey = `recover:${getClientIp(req)}`;
      const rate = checkAuthRateLimit(ipKey);
      if (rate.blocked) {
        return sendJson(res, 429, { error: `Too many recovery attempts. Try again in ${rate.retrySec}s.` });
      }
      const body = await readJsonBody(req);
      const courseId = String(body.courseId || '').trim();
      const contactNorm = normalizePhoneOrEmail(body.contact);
      const refLast4 = String(body.paymentRefLast4 || '').trim().toUpperCase().replace(/[^A-Z0-9]/g, '');
      const deviceId = String(body.deviceId || '').trim().slice(0, 64) || crypto.randomUUID();

      if (!courseId || !contactNorm || refLast4.length < 4) {
        return sendJson(res, 400, {
          error: 'Enter your booking phone/email and at least the last 4 characters of your Payment ID or Code.',
        });
      }

      const current = readStore();
      const course = (current.courses || []).find((c) => c.id === courseId);
      if (!course) {
        return sendJson(res, 404, { error: 'Course not found' });
      }

      const candidates = (current.courseEnrollments || []).filter(
        (enr) =>
          enr.courseId === courseId &&
          normalizePhoneOrEmail(enr.contact) === contactNorm &&
          enr.accessCode
      );
      const matchedEnr = candidates.find((enr) => {
        const paySuffix = String(enr.razorpayPaymentId || '').toUpperCase().slice(-4);
        const orderSuffix = String(enr.razorpayOrderId || '').toUpperCase().slice(-4);
        const codeSuffix = String(enr.accessCode || '').toUpperCase().slice(-4);
        return (
          (paySuffix && paySuffix === refLast4.slice(-4)) ||
          (orderSuffix && orderSuffix === refLast4.slice(-4)) ||
          (codeSuffix && codeSuffix === refLast4.slice(-4))
        );
      });

      if (!matchedEnr) {
        recordAuthFailure(ipKey);
        return sendJson(res, 403, { error: 'No matching purchase found for those details.' });
      }
      if (matchedEnr.status === 'refunded') {
        return sendJson(res, 403, { error: 'This enrollment was refunded and access has been revoked.' });
      }

      const codeObj = (current.courseCodes || []).find(
        (c) => c.code.toUpperCase() === matchedEnr.accessCode.toUpperCase()
      );
      if (!codeObj) {
        return sendJson(res, 403, { error: 'Access code is no longer active. Contact Davinder on WhatsApp.' });
      }

      const maxDevices = Number(codeObj.maxDevices || 2);
      const redemptions = Array.isArray(codeObj.redemptions) ? codeObj.redemptions : [];
      if (!redemptions.includes(deviceId)) {
        if (redemptions.length >= maxDevices) {
          return sendJson(res, 403, {
            error: `This code reached its ${maxDevices}-device limit. Contact Davinder to reset a device.`,
          });
        }
        codeObj.redemptions = [...redemptions, deviceId];
        writeStore(current);
      }

      authAttempts.delete(ipKey);
      const token = signCourseToken(courseId, codeObj.code, codeObj.studentName || matchedEnr.name || 'Student', deviceId);
      notifyLead('Code Recovered', `${matchedEnr.name} recovered ${codeObj.code} for ${course.title}`);
      return sendJson(res, 200, {
        ok: true,
        accessCode: codeObj.code,
        courseToken: token,
        deviceId,
        studentLabel: `${codeObj.studentName || matchedEnr.name || 'Student'} · ${codeObj.code}`,
        course: hydrateUnlockedCourse(course),
      });
    }

    if (req.method === 'GET' && pathname.startsWith('/api/courses/sheet/')) {
      const rest = pathname.slice('/api/courses/sheet/'.length).split('/');
      const [courseId, lessonId] = rest;
      if (!courseId || !lessonId) {
        return sendJson(res, 400, { error: 'Invalid sheet URL' });
      }
      const current = readStore();
      const course = (current.courses || []).find((c) => c.id === courseId);
      const lesson = course ? (course.lessons || []).find((l) => l.id === lessonId) : null;
      if (!course || !lesson || !lesson.sheetFile) {
        return sendJson(res, 404, { error: 'Practice sheet not found' });
      }
      const token = req.headers['x-course-token'] || url.searchParams.get('token') || '';
      const isAllowed =
        Number(course.priceInr || 0) <= 0 ||
        Boolean(lesson.isFreePreview) ||
        verifyToken(req.headers.authorization) ||
        Boolean(verifyCourseToken(token, courseId, current.courseCodes));
      if (!isAllowed) {
        return sendJson(res, 403, { error: 'Purchase or unlock this course to open practice sheets.' });
      }
      const safeFile = path.basename(lesson.sheetFile);
      const targetPath = path.join(COURSE_SHEETS_DIR, safeFile);
      if (!fs.existsSync(targetPath)) {
        return sendJson(res, 404, { error: 'Practice sheet file missing' });
      }
      const ext = path.extname(safeFile).toLowerCase();
      res.writeHead(200, {
        'Content-Type': ALLOWED_SHEET_EXTS[ext] || 'application/octet-stream',
        'Content-Disposition': `inline; filename="${safeFile}"`,
        'Cache-Control': 'no-store',
      });
      return fs.createReadStream(targetPath).pipe(res);
    }

    if (req.method === 'GET' && pathname.startsWith('/api/courses/stream/')) {
      const rest = pathname.slice('/api/courses/stream/'.length).split('/');
      const [courseId, lessonId] = rest;
      if (!courseId || !lessonId) {
        return sendJson(res, 400, { error: 'Invalid stream URL' });
      }
      const current = readStore();
      const course = (current.courses || []).find((c) => c.id === courseId);
      const lesson = course ? (course.lessons || []).find((l) => l.id === lessonId) : null;
      if (!course || !lesson || !lesson.videoFile) {
        return sendJson(res, 404, { error: 'Lesson video not found' });
      }
      const token = url.searchParams.get('token') || '';
      const isAllowed =
        Number(course.priceInr || 0) <= 0 ||
        Boolean(lesson.isFreePreview) ||
        verifyToken(req.headers.authorization) ||
        Boolean(verifyCourseToken(token, courseId, current.courseCodes));
      if (!isAllowed) {
        return sendJson(res, 403, { error: 'Purchase or unlock this course to watch.' });
      }
      const safeFile = path.basename(lesson.videoFile);
      return streamProtectedVideo(req, res, path.join(COURSE_VIDEOS_DIR, safeFile));
    }

    if (req.method === 'GET' && pathname.startsWith('/api/courses/')) {
      const courseId = decodeURIComponent(pathname.slice('/api/courses/'.length));
      const current = readStore();
      const course = (current.courses || []).find((c) => c.id === courseId);
      if (!course) {
        return sendJson(res, 404, { error: 'Course not found' });
      }
      const token = req.headers['x-course-token'] || url.searchParams.get('token') || '';
      const verifiedStudent = verifyCourseToken(token, courseId, current.courseCodes);
      const isAllowed =
        Number(course.priceInr || 0) <= 0 ||
        verifyToken(req.headers.authorization) ||
        Boolean(verifiedStudent);
      if (!isAllowed) {
        return sendJson(res, 200, { unlocked: false, course: redactCourseForPublic(course) });
      }
      return sendJson(res, 200, {
        unlocked: true,
        studentLabel: verifiedStudent ? `${verifiedStudent.studentName} · ${verifiedStudent.code}` : '',
        course: hydrateUnlockedCourse(course),
      });
    }

    if (req.method === 'POST' && pathname === '/api/inquiries') {
      const body = await readJsonBody(req);
      if (!body.name || !body.contact) {
        return sendJson(res, 400, { error: 'Name and contact required' });
      }
      const dayLabel = String(body.dayLabel || '').slice(0, 80);
      const slotLabel = String(body.slotLabel || '').slice(0, 40);
      const current = readStore();
      if (dayLabel && slotLabel) {
        const clash = (current.inquiries || []).some(
          (i) => i.dayLabel === dayLabel && i.slotLabel === slotLabel
        );
        if (clash) {
          return sendJson(res, 409, { error: 'This time slot was just reserved. Please pick another slot.' });
        }
      }
      const entry = {
        id: crypto.randomUUID(),
        createdAt: new Date().toISOString(),
        status: 'new',
        sessionType: String(body.sessionType || ''),
        dayLabel,
        slotLabel,
        duration: Number(body.duration || 30),
        level: String(body.level || ''),
        name: String(body.name).slice(0, 120),
        contact: String(body.contact).slice(0, 120),
        note: String(body.note || '').slice(0, 500),
      };
      current.inquiries = [entry, ...(current.inquiries || [])];
      writeStore(current);
      broadcastUpdate(toPublicSite(current));
      notifyLead('New Booking', `${entry.name} (${entry.contact}) · ${entry.sessionType} · ${dayLabel} ${slotLabel} IST`);
      sendEmailReceipt(
        entry.contact,
        `Slot Confirmed: ${entry.sessionType} (${dayLabel})`,
        `<div style="font-family:sans-serif;line-height:1.6;color:#1c1915">
          <h2>Trial / Class Slot Reserved</h2>
          <p>Hi ${escapeXmlHtml(entry.name)}, your booking with <strong>Sh. Davinder Singh (@Futureguitarist)</strong> is reserved.</p>
          <p><strong>Session:</strong> ${escapeXmlHtml(entry.sessionType)} (${entry.duration} min)<br/><strong>When:</strong> ${escapeXmlHtml(dayLabel)} at ${escapeXmlHtml(slotLabel)} IST<br/><strong>Location:</strong> Sector 70, Mohali / Zoom or Meet</p>
        </div>`
      );
      return sendJson(res, 201, { ok: true, inquiry: entry });
    }

    if (req.method === 'PATCH' && pathname.startsWith('/api/inquiries/')) {
      if (!verifyToken(req.headers.authorization)) {
        return sendJson(res, 401, { error: 'Unauthorized' });
      }
      const id = pathname.slice('/api/inquiries/'.length);
      const body = await readJsonBody(req);
      const allowedStatuses = new Set(['new', 'contacted', 'trial-done', 'enrolled']);
      const nextStatus = allowedStatuses.has(body.status) ? body.status : 'new';
      const current = readStore();
      current.inquiries = (current.inquiries || []).map((item) =>
        item.id === id ? { ...item, status: nextStatus } : item
      );
      writeStore(current);
      return sendJson(res, 200, { ok: true, inquiries: current.inquiries });
    }

    if (req.method === 'DELETE' && pathname.startsWith('/api/inquiries/')) {
      if (!verifyToken(req.headers.authorization)) {
        return sendJson(res, 401, { error: 'Unauthorized' });
      }
      const id = pathname.slice('/api/inquiries/'.length);
      const current = readStore();
      current.inquiries = (current.inquiries || []).filter((item) => item.id !== id);
      writeStore(current);
      broadcastUpdate(toPublicSite(current));
      return sendJson(res, 200, { ok: true, inquiries: current.inquiries });
    }

    if (req.method === 'GET' && pathname === '/robots.txt') {
      const publicBase = String(process.env.PUBLIC_BASE_URL || '').replace(/\/+$/, '');
      const host = req.headers.host || '127.0.0.1:8787';
      const proto = req.headers['x-forwarded-proto'] || 'http';
      const base = publicBase || `${proto}://${host}`;
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end(`User-agent: *\nAllow: /\nDisallow: /api/admin/\nSitemap: ${base}/sitemap.xml\n`);
    }

    if (req.method === 'GET' && pathname === '/sitemap.xml') {
      const publicBase = String(process.env.PUBLIC_BASE_URL || '').replace(/\/+$/, '');
      const host = req.headers.host || '127.0.0.1:8787';
      const proto = req.headers['x-forwarded-proto'] || 'http';
      const base = publicBase || `${proto}://${host}`;
      const xml = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
        `  <url><loc>${base}/</loc><changefreq>weekly</changefreq><priority>1.0</priority></url>`,
        `  <url><loc>${base}/#courses</loc><changefreq>weekly</changefreq><priority>0.9</priority></url>`,
        `  <url><loc>${base}/#classes</loc><changefreq>monthly</changefreq><priority>0.8</priority></url>`,
        `  <url><loc>${base}/#contact</loc><changefreq>weekly</changefreq><priority>0.8</priority></url>`,
        '</urlset>',
      ].join('\n');
      res.writeHead(200, { 'Content-Type': 'application/xml; charset=utf-8' });
      return res.end(xml);
    }

    if (req.method === 'GET') {
      return serveStatic(pathname, res);
    }

    res.writeHead(405);
    res.end('Method Not Allowed');
  } catch (err) {
    sendJson(res, 500, { error: err.message || 'Server error' });
  }
});

bootstrapRemoteStore().then(() => {
  server.listen(PORT, HOST, () => {
    console.log(`Future Guitarist studio server running at http://${HOST}:${PORT}`);
  });
});
