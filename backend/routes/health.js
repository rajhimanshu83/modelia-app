const express = require('express');
const { getDb } = require('../lib/db');

const router = express.Router();

router.get('/', async (req, res) => {
  try {
    const db = await getDb();
    await db.get('SELECT 1');
    res.json({ status: 'ok', database: 'connected', uptime: process.uptime(), timestamp: new Date().toISOString() });
  } catch (e) {
    res.status(503).json({ status: 'error', database: 'disconnected', error: e.message });
  }
});

module.exports = router;
