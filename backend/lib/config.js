const path = require('path');
const fs = require('fs');

const isVercel = !!process.env.VERCEL;
const PORT = process.env.PORT || 4000;
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';
const BASE_DIR = isVercel ? '/tmp' : path.join(__dirname, '..');
const UPLOAD_DIR = process.env.UPLOAD_DIR || (isVercel ? '/tmp/uploads' : path.join(__dirname, '..', 'uploads'));

// Ensure upload dir exists
try {
  if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });
} catch (e) {}

module.exports = { isVercel, PORT, JWT_SECRET, BASE_DIR, UPLOAD_DIR };
