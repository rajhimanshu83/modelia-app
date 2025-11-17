const express = require('express');
const { upload } = require('../lib/upload');
const { simulateGeneration } = require('../lib/generate');
const { getUserFromAuthHeader } = require('../lib/auth');
const { getDb } = require('../lib/db');

const router = express.Router();

router.post('/', upload.single('image'), async (req, res, next) => {
  try {
    const user = await getUserFromAuthHeader(req);
    if (!user) return res.status(401).json({ error: 'unauthenticated' });
    const { prompt } = req.body;
    if (!prompt || !req.file) return res.status(400).json({ error: 'prompt and image are required' });
    const db = await getDb();
    const gen = await simulateGeneration(db, { userId: user.id, prompt, srcFilePath: req.file.path });
    res.json({ generation: gen });
  } catch (e) {
    if (e.code === 'SIMULATED_API_ERROR') return res.status(502).json({ error: e.message });
    next(e);
  }
});

module.exports = router;
