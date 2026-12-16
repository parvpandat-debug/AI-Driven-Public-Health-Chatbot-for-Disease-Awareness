import crypto from 'node:crypto';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import jwt from 'jsonwebtoken';
import { createClient } from '@supabase/supabase-js';
import { findAccurateNearbyHospitals } from './hospitalCore.mjs';

const IS_VERCEL = Boolean(process.env.VERCEL);
const DATA_DIR = IS_VERCEL
  ? path.join(os.tmpdir(), 'health-shield-auth')
  : path.resolve(process.cwd(), '.auth-data');

const USERS_FILE = path.join(DATA_DIR, 'users.json');
const REFRESH_TOKENS_FILE = path.join(DATA_DIR, 'refresh-tokens.json');
const REVOKED_TOKENS_FILE = path.join(DATA_DIR, 'revoked-tokens.json');
const SECRET_FILE = path.join(DATA_DIR, '.jwt-secret');

const MAX_BODY_BYTES = 1_000_000;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

let warnedMissingJwtSecret = false;
let supabaseClient = null;
let supabaseCacheKey = '';

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

export function loadDotEnv(forceReload = false) {
  const envPath = path.resolve(process.cwd(), '.env');
  if (!fs.existsSync(envPath)) {
    return;
  }

  const content = fs.readFileSync(envPath, 'utf8');
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const equalsIndex = trimmed.indexOf('=');
    if (equalsIndex === -1) {
      continue;
    }

    const key = trimmed.slice(0, equalsIndex).trim();
    const rawValue = trimmed.slice(equalsIndex + 1).trim();
    const value = rawValue.replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1');

    if (key && (forceReload || process.env[key] === undefined)) {
      process.env[key] = value;
    }
  }
}

function getSupabaseAdmin() {
  loadDotEnv();
  const url = (process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || '').trim();
  const serviceKey = (process.env.SUPABASE_SERVICE_ROLE_KEY || '').trim();
  if (!url || !serviceKey) {
    return null;
  }

  const cacheKey = `${url}:${serviceKey.slice(0, 12)}`;
  if (!supabaseClient || supabaseCacheKey !== cacheKey) {
    supabaseClient = createClient(url, serviceKey, {
      auth: { autoRefreshToken: false, persistSession: false },
    });
    supabaseCacheKey = cacheKey;
  }
  return supabaseClient;
}

function hasExternalUserStore() {
  return Boolean(getSupabaseAdmin());
}

function getJwtSecrets() {
  loadDotEnv();
  let secret = process.env.JWT_SECRET?.trim();
  if (!secret) {
    if (IS_VERCEL) {
      if (!warnedMissingJwtSecret) {
        warnedMissingJwtSecret = true;
        console.warn('[Auth] JWT_SECRET is not set. Set JWT_SECRET in Vercel Environment Variables for production.');
      }
      const seed =
        process.env.VERCEL_PROJECT_ID ||
        process.env.GEMINI_API_KEY ||
        process.env.VITE_GEMINI_API_KEY ||
        process.env.VERCEL_URL ||
        'health-shield-serverless-secret';
      secret = crypto.createHmac('sha256', 'health-shield-jwt-fallback').update(seed).digest('hex');
    } else {
      ensureDataDir();
      if (fs.existsSync(SECRET_FILE)) {
        secret = fs.readFileSync(SECRET_FILE, 'utf8').trim();
      } else {
        secret = crypto.randomBytes(48).toString('hex');
        fs.writeFileSync(SECRET_FILE, secret, { encoding: 'utf8', mode: 0o600 });
      }
    }
  }

  const refreshSecret = process.env.JWT_REFRESH_SECRET?.trim() || `${secret}:refresh`;
  return {
    accessSecret: secret,
    refreshSecret,
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN?.trim() || '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN?.trim() || '7d',
  };
}

function readJsonFile(filePath, fallback) {
  try {
    if (!fs.existsSync(filePath)) {
      return fallback;
    }
    const raw = fs.readFileSync(filePath, 'utf8');
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

function writeJsonFile(filePath, data) {
  ensureDataDir();
  const tempPath = `${filePath}.${crypto.randomUUID()}.tmp`;
  fs.writeFileSync(tempPath, JSON.stringify(data, null, 2), 'utf8');
  fs.renameSync(tempPath, filePath);
}

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derivedKey = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derivedKey}`;
}

function verifyPassword(password, storedHash) {
  const parts = String(storedHash).split(':');
  if (parts.length !== 2) {
    return false;
  }
  const [salt, keyHex] = parts;
  const keyBuffer = Buffer.from(keyHex, 'hex');
  const derivedBuffer = crypto.scryptSync(password, salt, 64);
  if (keyBuffer.length !== derivedBuffer.length) {
    return false;
  }
  return crypto.timingSafeEqual(keyBuffer, derivedBuffer);
}

function sanitizeUser(user) {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    createdAt: user.createdAt,
  };
}

function pruneExpiredTokenMap(store) {
  const nowSec = Math.floor(Date.now() / 1000);
  const pruned = {};
  for (const [jti, record] of Object.entries(store)) {
    if (record && typeof record.exp === 'number' && record.exp > nowSec) {
      pruned[jti] = record;
    }
  }
  return pruned;
}

async function findUserByEmail(email) {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from('health_users')
      .select('id, name, email, password_hash, created_at')
      .eq('email', email)
      .maybeSingle();

    if (error) {
      throw new Error(`Supabase query failed: ${error.message}`);
    }
    if (!data) return null;
    return {
      id: data.id,
      name: data.name,
      email: data.email,
      passwordHash: data.password_hash,
      createdAt: data.created_at,
    };
  }

  const users = readJsonFile(USERS_FILE, []);
  return users.find(u => u.email === email) || null;
}

async function findUserById(userId) {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from('health_users')
      .select('id, name, email, created_at')
      .eq('id', userId)
      .maybeSingle();

    if (error) {
      throw new Error(`Supabase query failed: ${error.message}`);
    }
    if (!data) return null;
    return {
      id: data.id,
      name: data.name,
      email: data.email,
      createdAt: data.created_at,
    };
  }

  const users = readJsonFile(USERS_FILE, []);
  return users.find(u => u.id === userId) || null;
}

async function saveNewUser(newUser) {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { error } = await supabase.from('health_users').insert({
      id: newUser.id,
      name: newUser.name,
      email: newUser.email,
      password_hash: newUser.passwordHash,
      created_at: newUser.createdAt,
    });
    if (error) {
      throw new Error(`Failed to store user: ${error.message}`);
    }
    return;
  }

  const users = readJsonFile(USERS_FILE, []);
  users.push(newUser);
  writeJsonFile(USERS_FILE, users);
}

async function saveActiveRefreshToken(jti, userId, exp) {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    await supabase.from('health_refresh_tokens').insert({
      jti,
      user_id: userId,
      expires_at: new Date(exp * 1000).toISOString(),
    });
    return;
  }

  const refreshStore = pruneExpiredTokenMap(readJsonFile(REFRESH_TOKENS_FILE, {}));
  refreshStore[jti] = {
    userId,
    exp,
    issuedAt: new Date().toISOString(),
  };
  writeJsonFile(REFRESH_TOKENS_FILE, refreshStore);
}

async function isRefreshTokenAllowed(jti) {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    const { data, error } = await supabase
      .from('health_refresh_tokens')
      .select('jti, expires_at')
      .eq('jti', jti)
      .maybeSingle();

    if (error || !data) return false;
    return new Date(data.expires_at).getTime() > Date.now();
  }

  const revokedStore = pruneExpiredTokenMap(readJsonFile(REVOKED_TOKENS_FILE, {}));
  writeJsonFile(REVOKED_TOKENS_FILE, revokedStore);
  if (revokedStore[jti]) {
    return false;
  }

  const refreshStore = pruneExpiredTokenMap(readJsonFile(REFRESH_TOKENS_FILE, {}));
  writeJsonFile(REFRESH_TOKENS_FILE, refreshStore);
  if (refreshStore[jti]) {
    return true;
  }

  // On ephemeral serverless (Vercel without external DB), allow valid signed refresh tokens across cold starts unless revoked
  return IS_VERCEL && !hasExternalUserStore();
}

async function revokeRefreshToken(jti, expFallback) {
  const supabase = getSupabaseAdmin();
  if (supabase) {
    await supabase.from('health_refresh_tokens').delete().eq('jti', jti);
    return;
  }

  const refreshStore = pruneExpiredTokenMap(readJsonFile(REFRESH_TOKENS_FILE, {}));
  const record = refreshStore[jti];
  delete refreshStore[jti];
  writeJsonFile(REFRESH_TOKENS_FILE, refreshStore);

  const revokedStore = pruneExpiredTokenMap(readJsonFile(REVOKED_TOKENS_FILE, {}));
  revokedStore[jti] = {
    exp: record?.exp || expFallback || Math.floor(Date.now() / 1000) + 7 * 86400,
    revokedAt: new Date().toISOString(),
  };
  writeJsonFile(REVOKED_TOKENS_FILE, revokedStore);
}

async function issueTokensForUser(user) {
  const { accessSecret, refreshSecret, accessExpiresIn, refreshExpiresIn } = getJwtSecrets();

  const accessToken = jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      type: 'access',
    },
    accessSecret,
    {
      expiresIn: accessExpiresIn,
      jwtid: crypto.randomUUID(),
    }
  );

  const refreshJti = crypto.randomUUID();
  const refreshToken = jwt.sign(
    {
      sub: user.id,
      email: user.email,
      name: user.name,
      createdAt: user.createdAt,
      type: 'refresh',
    },
    refreshSecret,
    {
      expiresIn: refreshExpiresIn,
      jwtid: refreshJti,
    }
  );

  const decodedRefresh = jwt.decode(refreshToken);
  const refreshExp =
    decodedRefresh && typeof decodedRefresh === 'object' && typeof decodedRefresh.exp === 'number'
      ? decodedRefresh.exp
      : Math.floor(Date.now() / 1000) + 7 * 86400;

  await saveActiveRefreshToken(refreshJti, user.id, refreshExp);

  const decodedAccess = jwt.decode(accessToken);
  const expiresInSeconds =
    decodedAccess && typeof decodedAccess === 'object' && decodedAccess.exp && decodedAccess.iat
      ? decodedAccess.exp - decodedAccess.iat
      : 900;

  return {
    accessToken,
    refreshToken,
    expiresIn: expiresInSeconds,
    user: sanitizeUser(user),
  };
}

export function verifyAccessToken(token) {
  if (!token || typeof token !== 'string') {
    return null;
  }
  const { accessSecret } = getJwtSecrets();
  try {
    const decoded = jwt.verify(token, accessSecret);
    if (!decoded || typeof decoded !== 'object' || decoded.type !== 'access' || typeof decoded.sub !== 'string') {
      return null;
    }
    return decoded;
  } catch {
    return null;
  }
}

function extractBearerToken(req) {
  const authHeader = req.headers?.authorization || req.headers?.Authorization;
  if (typeof authHeader !== 'string') {
    return null;
  }
  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  return match ? match[1].trim() : null;
}

function sendJson(res, statusCode, payload) {
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    'Cache-Control': 'no-store',
  });
  res.end(JSON.stringify(payload));
}

function readJsonBody(req) {
  if (req.body !== undefined) {
    if (typeof req.body === 'string') {
      return Promise.resolve(req.body.trim() ? JSON.parse(req.body) : {});
    }
    if (typeof req.body === 'object' && req.body !== null) {
      return Promise.resolve(req.body);
    }
  }

  return new Promise((resolve, reject) => {
    let body = '';
    let aborted = false;

    req.on('data', chunk => {
      if (aborted) return;
      body += chunk;
      if (Buffer.byteLength(body, 'utf8') > MAX_BODY_BYTES) {
        aborted = true;
        reject(new Error('Request body too large'));
        req.destroy();
      }
    });

    req.on('end', () => {
      if (aborted) return;
      if (!body.trim()) {
        resolve({});
        return;
      }
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error('Invalid JSON payload'));
      }
    });

    req.on('error', reject);
  });
}

function getGeminiConfig() {
  loadDotEnv(true);
  const rawKey =
    process.env.GEMINI_API_KEY ||
    process.env.VITE_GEMINI_API_KEY ||
    process.env.XAI_API_KEY ||
    process.env.VITE_XAI_API_KEY ||
    '';
  const apiKey = rawKey.trim().replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1').trim();
  const configured = Boolean(
    apiKey &&
      apiKey !== 'YOUR_GEMINI_API_KEY' &&
      apiKey !== 'YOUR_API_KEY' &&
      !apiKey.includes('PASTE_YOUR') &&
      !apiKey.includes('...')
  );
  const rawModel =
    process.env.GEMINI_MODEL ||
    process.env.VITE_GEMINI_MODEL ||
    process.env.XAI_MODEL ||
    process.env.VITE_XAI_MODEL ||
    'gemini-2.5-flash';
  const model = rawModel.trim().replace(/^"(.*)"$/, '$1').replace(/^'(.*)'$/, '$1').trim() || 'gemini-2.5-flash';
  return { apiKey, configured, model };
}

async function handleRegister(req, res) {
  let payload;
  try {
    payload = await readJsonBody(req);
  } catch (err) {
    sendJson(res, 400, { ok: false, error: err instanceof Error ? err.message : 'Invalid request body' });
    return;
  }

  const name = typeof payload.name === 'string' ? payload.name.trim() : '';
  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const password = typeof payload.password === 'string' ? payload.password : '';

  if (name.length < 2 || name.length > 80) {
    sendJson(res, 400, { ok: false, error: 'Name must be between 2 and 80 characters.' });
    return;
  }
  if (!EMAIL_REGEX.test(email)) {
    sendJson(res, 400, { ok: false, error: 'Please enter a valid email address.' });
    return;
  }
  if (password.length < 6 || password.length > 128) {
    sendJson(res, 400, { ok: false, error: 'Password must be at least 6 characters long.' });
    return;
  }

  const existingUser = await findUserByEmail(email);
  if (existingUser) {
    sendJson(res, 409, { ok: false, error: 'An account with this email already exists.' });
    return;
  }

  const newUser = {
    id: crypto.randomUUID(),
    name,
    email,
    passwordHash: hashPassword(password),
    createdAt: new Date().toISOString(),
  };

  await saveNewUser(newUser);
  const session = await issueTokensForUser(newUser);
  sendJson(res, 201, { ok: true, ...session });
}

async function handleLogin(req, res) {
  let payload;
  try {
    payload = await readJsonBody(req);
  } catch (err) {
    sendJson(res, 400, { ok: false, error: err instanceof Error ? err.message : 'Invalid request body' });
    return;
  }

  const email = typeof payload.email === 'string' ? payload.email.trim().toLowerCase() : '';
  const password = typeof payload.password === 'string' ? payload.password : '';

  if (!EMAIL_REGEX.test(email) || !password) {
    sendJson(res, 400, { ok: false, error: 'Email and password are required.' });
    return;
  }

  const user = await findUserByEmail(email);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    sendJson(res, 401, { ok: false, error: 'Invalid email or password.' });
    return;
  }

  const session = await issueTokensForUser(user);
  sendJson(res, 200, { ok: true, ...session });
}

async function handleRefresh(req, res) {
  let payload;
  try {
    payload = await readJsonBody(req);
  } catch (err) {
    sendJson(res, 400, { ok: false, error: err instanceof Error ? err.message : 'Invalid request body' });
    return;
  }

  const refreshToken = typeof payload.refreshToken === 'string' ? payload.refreshToken.trim() : '';
  if (!refreshToken) {
    sendJson(res, 400, { ok: false, error: 'Refresh token is required.' });
    return;
  }

  const { refreshSecret } = getJwtSecrets();
  let decoded;
  try {
    decoded = jwt.verify(refreshToken, refreshSecret);
  } catch {
    sendJson(res, 401, { ok: false, error: 'Invalid or expired refresh token.' });
    return;
  }

  if (!decoded || typeof decoded !== 'object' || decoded.type !== 'refresh' || !decoded.jti || !decoded.sub) {
    sendJson(res, 401, { ok: false, error: 'Invalid refresh token payload.' });
    return;
  }

  const allowed = await isRefreshTokenAllowed(decoded.jti);
  if (!allowed) {
    sendJson(res, 401, { ok: false, error: 'Refresh token has been revoked.' });
    return;
  }

  let user = await findUserById(decoded.sub);
  if (!user) {
    if (IS_VERCEL && !hasExternalUserStore() && typeof decoded.email === 'string' && typeof decoded.name === 'string') {
      user = {
        id: decoded.sub,
        name: decoded.name,
        email: decoded.email,
        createdAt: typeof decoded.createdAt === 'string' ? decoded.createdAt : new Date().toISOString(),
      };
    } else {
      await revokeRefreshToken(decoded.jti, decoded.exp);
      sendJson(res, 401, { ok: false, error: 'User no longer exists.' });
      return;
    }
  }

  // Rotate refresh token: revoke old token before issuing new pair
  await revokeRefreshToken(decoded.jti, decoded.exp);

  const session = await issueTokensForUser(user);
  sendJson(res, 200, { ok: true, ...session });
}

async function handleLogout(req, res) {
  let payload = {};
  try {
    payload = await readJsonBody(req);
  } catch {
    payload = {};
  }

  const refreshToken = typeof payload.refreshToken === 'string' ? payload.refreshToken.trim() : '';
  if (refreshToken) {
    const { refreshSecret } = getJwtSecrets();
    try {
      const decoded = jwt.verify(refreshToken, refreshSecret);
      if (decoded && typeof decoded === 'object' && decoded.jti) {
        await revokeRefreshToken(decoded.jti, decoded.exp);
      }
    } catch {
      // Token already expired or invalid; still clear cleanly
    }
  }

  sendJson(res, 200, { ok: true });
}

async function authenticateRequest(req, res) {
  const token = extractBearerToken(req);
  if (!token) {
    sendJson(res, 401, { ok: false, error: 'Authentication required. Missing Bearer token.' });
    return null;
  }

  const decoded = verifyAccessToken(token);
  if (!decoded) {
    sendJson(res, 401, { ok: false, error: 'Invalid or expired access token.' });
    return null;
  }

  const storedUser = await findUserById(decoded.sub);
  if (storedUser) {
    return storedUser;
  }

  if (IS_VERCEL && !hasExternalUserStore() && typeof decoded.email === 'string' && typeof decoded.name === 'string') {
    return {
      id: decoded.sub,
      name: decoded.name,
      email: decoded.email,
      createdAt: typeof decoded.createdAt === 'string' ? decoded.createdAt : new Date().toISOString(),
    };
  }

  sendJson(res, 401, { ok: false, error: 'Authenticated user not found.' });
  return null;
}

async function handleMe(req, res) {
  const user = await authenticateRequest(req, res);
  if (!user) return;
  sendJson(res, 200, { ok: true, user: sanitizeUser(user) });
}

async function handleProtectedChat(req, res) {
  const user = await authenticateRequest(req, res);
  if (!user) return;

  let payload;
  try {
    payload = await readJsonBody(req);
  } catch (err) {
    sendJson(res, 400, { ok: false, error: err instanceof Error ? err.message : 'Invalid request body' });
    return;
  }

  const { apiKey, configured, model: defaultModel } = getGeminiConfig();
  if (!configured) {
    sendJson(res, 200, { ok: false, configured: false, reason: 'no_api_key' });
    return;
  }

  const query = typeof payload.query === 'string' ? payload.query.trim() : '';
  const systemPrompt = typeof payload.systemPrompt === 'string' ? payload.systemPrompt : '';
  const requestedModel = typeof payload.model === 'string' && payload.model.trim() ? payload.model.trim() : defaultModel;

  if (!query) {
    sendJson(res, 400, { ok: false, error: 'Query is required.' });
    return;
  }

  const modelsToTry = [requestedModel];
  for (const fallbackModel of ['gemini-2.5-flash', 'gemini-flash-latest', 'gemini-flash-lite-latest', 'gemini-3-flash-preview']) {
    if (!modelsToTry.includes(fallbackModel)) {
      modelsToTry.push(fallbackModel);
    }
  }

  let lastError = 'Gemini request failed';

  for (const model of modelsToTry) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 45000);
    try {
      const generationConfig = {
        temperature: 0.2,
        maxOutputTokens: 2048,
      };
      if (model.includes('2.5')) {
        generationConfig.thinkingConfig = { thinkingBudget: 0 };
      }

      const response = await fetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            ...(systemPrompt ? { systemInstruction: { parts: [{ text: systemPrompt }] } } : {}),
            contents: [{ role: 'user', parts: [{ text: query }] }],
            generationConfig,
          }),
          signal: controller.signal,
        }
      );

      clearTimeout(timeout);

      if (!response.ok) {
        const errPayload = await response.json().catch(() => ({}));
        const errMessage =
          errPayload?.error?.message ||
          (Array.isArray(errPayload) ? errPayload[0]?.error?.message : undefined) ||
          `HTTP ${response.status}`;
        lastError = errMessage;
        console.warn(`[Gemini] Model ${model} failed (${response.status}):`, errMessage);

        if (
          (response.status === 404 || response.status === 429 || response.status === 503 || response.status === 400) &&
          model !== modelsToTry[modelsToTry.length - 1]
        ) {
          continue;
        }
        sendJson(res, 200, { ok: false, configured: true, status: response.status, error: errMessage });
        return;
      }

      const data = await response.json();
      const parts = data?.candidates?.[0]?.content?.parts;
      const text = Array.isArray(parts)
        ? parts.map(part => (typeof part?.text === 'string' ? part.text : '')).join('').trim()
        : '';

      if (text.length > 0) {
        sendJson(res, 200, {
          ok: true,
          configured: true,
          model,
          response: text,
        });
        return;
      }

      lastError = 'Empty response from Gemini';
    } catch (err) {
      clearTimeout(timeout);
      lastError = err instanceof Error ? err.message : 'Network error';
      console.warn(`[Gemini] Network error with model ${model}:`, lastError);
    }
  }

  sendJson(res, 200, { ok: false, configured: true, reason: 'upstream_error', error: lastError });
}

async function handleNearbyHospitals(req, res) {
  const user = await authenticateRequest(req, res);
  if (!user) return;

  let payload;
  try {
    payload = await readJsonBody(req);
  } catch (err) {
    sendJson(res, 400, { ok: false, error: err instanceof Error ? err.message : 'Invalid request body' });
    return;
  }

  const lat = typeof payload.lat === 'number' ? payload.lat : undefined;
  const lon = typeof payload.lon === 'number' ? payload.lon : undefined;
  const query = typeof payload.query === 'string' ? payload.query.trim() : undefined;

  const result = await findAccurateNearbyHospitals({
    lat,
    lon,
    query,
    geminiConfig: getGeminiConfig(),
  });

  if (!result.ok) {
    sendJson(res, result.notFound ? 404 : 400, result);
    return;
  }

  sendJson(res, 200, result);
}

export async function handleApiRequest(req, res, forcedPath) {
  const urlPath = forcedPath || (req.url || '/').split('?')[0];
  const method = (req.method || 'GET').toUpperCase();

  if (method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
    });
    res.end();
    return true;
  }

  try {
    if (method === 'GET' && urlPath === '/api/auth/health') {
      const { configured, model } = getGeminiConfig();
      sendJson(res, 200, {
        ok: true,
        service: 'health-shield-auth',
        aiConfigured: configured,
        model,
        storage: hasExternalUserStore() ? 'supabase' : IS_VERCEL ? 'serverless-tmp' : 'local-file',
      });
      return true;
    }

    if (method === 'POST' && urlPath === '/api/auth/register') {
      await handleRegister(req, res);
      return true;
    }

    if (method === 'POST' && urlPath === '/api/auth/login') {
      await handleLogin(req, res);
      return true;
    }

    if (method === 'POST' && urlPath === '/api/auth/refresh') {
      await handleRefresh(req, res);
      return true;
    }

    if (method === 'POST' && urlPath === '/api/auth/logout') {
      await handleLogout(req, res);
      return true;
    }

    if (method === 'GET' && urlPath === '/api/auth/me') {
      await handleMe(req, res);
      return true;
    }

    if (method === 'POST' && urlPath === '/api/chat') {
      await handleProtectedChat(req, res);
      return true;
    }

    if (method === 'POST' && urlPath === '/api/hospitals') {
      await handleNearbyHospitals(req, res);
      return true;
    }
  } catch (err) {
    console.error('[AuthCore] Error handling', urlPath, err);
    if (!res.headersSent) {
      sendJson(res, 500, { ok: false, error: 'Internal server error.' });
    }
    return true;
  }

  return false;
}
