const jwt = require('jsonwebtoken');
const { getDb } = require('./db');
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

async function signToken(user) {
  return jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, { expiresIn: '7d' });
}

function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (e) { return null; }
}

async function getUserFromAuthHeader(req) {
  const h = req.headers.authorization;
  if (!h) return null;
  const parts = h.split(' ');
  if (parts.length !== 2) return null;
  const payload = verifyToken(parts[1]);
  if (!payload) return null;
  const db = await getDb();
  return db.get('SELECT id, email FROM users WHERE id = ?', payload.id);
}

module.exports = { signToken, verifyToken, getUserFromAuthHeader };
