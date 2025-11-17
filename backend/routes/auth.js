const express = require('express');
const bcrypt = require('bcrypt');
const { getDb } = require('../lib/db');
const { signToken } = require('../lib/auth');

const router = express.Router();

router.post('/register', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'email and password required' });
    const db = await getDb();
    const existing = await db.get('SELECT * FROM users WHERE email = ?', email);
    if (existing) return res.status(400).json({ error: 'email already used' });
    const hash = await bcrypt.hash(password, 10);
    const result = await db.run('INSERT INTO users (email, password_hash) VALUES (?, ?)', email, hash);
    const userId = result.lastID;
    const token = await signToken({ id: userId, email });
    res.json({ token });
  } catch (e) { next(e); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) return res.status(400).json({ error: 'email and password required' });
    const db = await getDb();
    const user = await db.get('SELECT * FROM users WHERE email = ?', email);
    if (!user) return res.status(400).json({ error: 'invalid credentials' });
    const ok = await bcrypt.compare(password, user.password_hash);
    if (!ok) return res.status(400).json({ error: 'invalid credentials' });
    const token = await signToken({ id: user.id, email: user.email });
    res.json({ token });
  } catch (e) { next(e); }
});

module.exports = router;
