const express = require('express');
const cors = require('cors');
const path = require('path');
const { PORT, UPLOAD_DIR } = require('./lib/config');

const authRoutes = require('./routes/auth');
const generateRoute = require('./routes/generate');
const gensRoute = require('./routes/generations');
const healthRoute = require('./routes/health');

const app = express();
app.use(cors());
app.use(express.json());

// static serve uploads
app.use('/uploads', express.static(UPLOAD_DIR));

// base route - server status
app.get('/', (req, res) => res.json({ 
  status: 'running', 
  service: 'Modelia AI Studio Backend',
  version: '0.1.0',
  timestamp: new Date().toISOString()
}));

// mount modular routes
app.use('/api/auth', authRoutes);
app.use('/api/generate', generateRoute);
app.use('/api/generations', gensRoute);
app.use('/api/health', healthRoute);

// centralized error handler
app.use((err, req, res, next) => {
  console.error(err && err.stack ? err.stack : err);
  if (err && err.code === 'SIMULATED_API_ERROR') return res.status(502).json({ error: err.message });
  res.status(500).json({ error: err && err.message ? err.message : 'internal error' });
});

app.listen(PORT, () => console.log(`Backend running on http://localhost:${PORT}`));
