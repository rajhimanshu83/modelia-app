const express = require('express');
const { getUserFromAuthHeader } = require('../lib/auth');
const { getDb } = require('../lib/db');

const router = express.Router();

router.get('/', async (req, res, next) => {
  try {
    const user = await getUserFromAuthHeader(req);
    if (!user) return res.status(401).json({ error: 'unauthenticated' });
    const db = await getDb();
    const gens = await db.all('SELECT id, prompt, input_image, result_image, created_at FROM generations WHERE user_id = ? ORDER BY created_at DESC LIMIT 5', user.id);
    res.json({ generations: gens });
  } catch (e) { next(e); }
});

module.exports = router;
