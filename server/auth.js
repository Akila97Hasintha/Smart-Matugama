import crypto from 'node:crypto';

const AUTH_SECRET = process.env.AUTH_SECRET || 'smart-mathugama-dev-secret-change-in-prod';
const TOKEN_TTL_MS = 7 * 24 * 60 * 60 * 1000;
const OTP_TTL_MS = 5 * 60 * 1000;

// In-memory OTP store: normalizedPhone -> { hash, expiresAt, attempts }
const otpStore = new Map();

export const normalizePhone = (raw = '') => {
  const digits = String(raw).replace(/\D/g, '');
  if (digits.startsWith('94') && digits.length === 11) {
    return `0${digits.slice(2)}`;
  }
  if (digits.length === 9 && digits.startsWith('7')) {
    return `0${digits}`;
  }
  return digits;
};

export const isValidSriLankanMobile = (raw = '') => /^07\d{8}$/.test(normalizePhone(raw));

export const formatDisplayPhone = (raw = '') => {
  const norm = normalizePhone(raw);
  if (/^0\d{9}$/.test(norm)) {
    return `${norm.slice(0, 3)} ${norm.slice(3, 6)} ${norm.slice(6)}`;
  }
  return String(raw).trim();
};

export const maskPhone = (raw = '') => {
  const norm = normalizePhone(raw);
  if (norm.length < 7) return norm;
  return `${norm.slice(0, 3)} *** *${norm.slice(-3)}`;
};

export const hashPassword = (password) => {
  const salt = crypto.randomBytes(16).toString('hex');
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return `${salt}:${hash}`;
};

export const verifyPassword = (password, stored = '') => {
  const [salt, expectedHex] = String(stored).split(':');
  if (!salt || !expectedHex) return false;
  const actualBuf = crypto.scryptSync(String(password), salt, 64);
  const expectedBuf = Buffer.from(expectedHex, 'hex');
  if (actualBuf.length !== expectedBuf.length) return false;
  return crypto.timingSafeEqual(actualBuf, expectedBuf);
};

const toBase64Url = (input) =>
  Buffer.from(typeof input === 'string' ? input : JSON.stringify(input)).toString('base64url');

export const signToken = (payload) => {
  const header = toBase64Url({ alg: 'HS256', typ: 'JWT' });
  const body = toBase64Url({
    ...payload,
    iat: Date.now(),
    exp: Date.now() + TOKEN_TTL_MS
  });
  const sig = crypto
    .createHmac('sha256', AUTH_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');
  return `${header}.${body}.${sig}`;
};

export const verifyToken = (token) => {
  if (!token || typeof token !== 'string') return null;
  const parts = token.split('.');
  if (parts.length !== 3) return null;
  const [header, body, sig] = parts;
  const expectedSig = crypto
    .createHmac('sha256', AUTH_SECRET)
    .update(`${header}.${body}`)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (!payload.exp || Date.now() > payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
};

export const issueOtp = (rawPhone) => {
  const phone = normalizePhone(rawPhone);
  const code = String(crypto.randomInt(100000, 1000000));
  const hash = crypto.createHash('sha256').update(`${phone}:${code}:${AUTH_SECRET}`).digest('hex');
  otpStore.set(phone, {
    hash,
    expiresAt: Date.now() + OTP_TTL_MS,
    attempts: 0
  });
  return {
    phone,
    code,
    expiresInSeconds: Math.floor(OTP_TTL_MS / 1000)
  };
};

export const verifyOtpCode = (rawPhone, code) => {
  const phone = normalizePhone(rawPhone);
  const entry = otpStore.get(phone);
  if (!entry) {
    return { ok: false, reason: 'OTP_NOT_FOUND' };
  }
  if (Date.now() > entry.expiresAt) {
    otpStore.delete(phone);
    return { ok: false, reason: 'OTP_EXPIRED' };
  }
  if (entry.attempts >= 5) {
    otpStore.delete(phone);
    return { ok: false, reason: 'OTP_TOO_MANY_ATTEMPTS' };
  }

  const candidateHash = crypto
    .createHash('sha256')
    .update(`${phone}:${String(code).trim()}:${AUTH_SECRET}`)
    .digest('hex');

  const valid = crypto.timingSafeEqual(
    Buffer.from(candidateHash, 'hex'),
    Buffer.from(entry.hash, 'hex')
  );

  if (!valid) {
    entry.attempts += 1;
    return { ok: false, reason: 'OTP_INVALID' };
  }

  otpStore.delete(phone);
  return { ok: true, phone };
};
