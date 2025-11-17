const express = require('express');
const cors = require('cors');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const bcrypt = require('bcrypt');
const { getDb } = require('./lib/db');
const { signToken, getUserFromAuthHeader } = require('./lib/auth');
const { simulateGeneration } = require('./lib/generate');

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const PORT = process.env.PORT || 4000;
const UPLOAD_DIR = process.env.VERCEL ? '/tmp/uploads' : path.join(__dirname, 'uploads');

// Ensure upload directory exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

const app = express();
app.use(cors());
app.use(express.json());

// static serve uploads
app.use('/uploads', express.static(UPLOAD_DIR));

const upload = multer({ dest: UPLOAD_DIR });

// helpers
async function findUserByEmail(email) {
  const db = await getDb();
  return db.get('SELECT * FROM users WHERE email = ?', email);
}

// base route - server status
app.get('/', (req, res) => res.json({ 
  status: 'running', 
  service: 'Modelia AI Studio Backend',
  version: '0.1.0',
  timestamp: new Date().toISOString()
}));

// auth routes
app.post('/api/auth/register', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });
  const existing = await findUserByEmail(email);
  if (existing) return res.status(400).json({ error: 'email already used' });
  const hash = await bcrypt.hash(password, 10);
  const db = await getDb();
  const result = await db.run('INSERT INTO users (email, password_hash) VALUES (?, ?)', email, hash);
  const userId = result.lastID;
  const user = { id: userId, email };
  const token = await signToken(user);
  res.json({ token });
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ error: 'email and password required' });
  const user = await findUserByEmail(email);
  if (!user) return res.status(400).json({ error: 'invalid credentials' });
  const ok = await bcrypt.compare(password, user.password_hash);
  if (!ok) return res.status(400).json({ error: 'invalid credentials' });
  const token = await signToken({ id: user.id, email: user.email });
  res.json({ token });
});

// generate endpoint (image upload + prompt)
app.post('/api/generate', upload.single('image'), async (req, res) => {
  try {
    const user = await getUserFromAuthHeader(req);
    if (!user) return res.status(401).json({ error: 'unauthenticated' });
    
    const { prompt } = req.body;
    if (!prompt || !req.file) return res.status(400).json({ error: 'prompt and image are required' });

    const db = await getDb();
    const gen = await simulateGeneration(db, { userId: user.id, prompt, srcFilePath: req.file.path });
    res.json({ generation: gen });
  } catch (e) {
    console.error('generation error', e);
    if (e.code === 'SIMULATED_API_ERROR') return res.status(502).json({ error: e.message });
    return res.status(500).json({ error: 'internal error' });
  }
});

app.get('/api/generations', async (req, res) => {
  const user = await getUserFromAuthHeader(req);
  if (!user) return res.status(401).json({ error: 'unauthenticated' });
  const db = await getDb();
  const gens = await db.all('SELECT id, prompt, input_image, result_image, created_at FROM generations WHERE user_id = ? ORDER BY created_at DESC LIMIT 5', user.id);
  res.json({ generations: gens });
});

// health check with database status
app.get('/api/health', async (req, res) => {
  try {
    const db = await getDb();
    await db.get('SELECT 1');
    res.json({ 
      status: 'ok',
      database: 'connected',
      uptime: process.uptime(),
      timestamp: new Date().toISOString()
    });
  } catch (e) {
    res.status(503).json({ 
      status: 'error',
      database: 'disconnected',
      error: e.message
    });
  }
});

app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
