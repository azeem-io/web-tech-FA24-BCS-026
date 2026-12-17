const { randomBytes, createHash } = require('node:crypto');
const pool = require('./db');
const cookieName = 'coursework_session';
const tokenHash = token => createHash('sha256').update(token).digest('hex');
const cookieOptions = {
  httpOnly: true, sameSite: 'strict', path: '/',
  secure: process.env.COOKIE_SECURE === 'true'
};

async function startSession(req, res, userId) {
  const previous = req.cookies[cookieName];
  if (typeof previous === 'string') {
    await pool.query('DELETE FROM coursework.sessions WHERE token_hash = $1', [tokenHash(previous)]);
  }
  const token = randomBytes(32).toString('hex');
  await pool.query(`INSERT INTO coursework.sessions (token_hash, user_id, expires_at)
    VALUES ($1, $2, now() + interval '7 days')`, [tokenHash(token), userId]);
  res.cookie(cookieName, token, { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 });
}

async function sessionUser(req) {
  const token = req.cookies[cookieName];
  if (typeof token !== 'string' || !/^[a-f0-9]{64}$/.test(token)) return null;
  const result = await pool.query(`SELECT u.id, u.name, u.email
    FROM coursework.sessions s JOIN coursework.users u ON u.id = s.user_id
    WHERE s.token_hash = $1 AND s.expires_at > now()`, [tokenHash(token)]);
  return result.rows[0] || null;
}

async function requireAuth(req, res, next) {
  try {
    req.user = await sessionUser(req);
    if (!req.user) return res.status(401).json({ error: 'Please log in to continue.' });
    next();
  } catch (error) { next(error); }
}

async function logout(req, res) {
  const token = req.cookies[cookieName];
  if (typeof token === 'string') {
    await pool.query('DELETE FROM coursework.sessions WHERE token_hash = $1', [tokenHash(token)]);
  }
  res.clearCookie(cookieName, cookieOptions);
  res.status(200).json({ message: 'Logged out.' });
}
module.exports = { startSession, requireAuth, sessionUser, logout };
