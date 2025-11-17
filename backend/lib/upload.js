const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { UPLOAD_DIR } = require('./config');

// Ensure upload directory exists (config already creates, but be defensive)
try { if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true }); } catch (e) {}

const upload = multer({ dest: UPLOAD_DIR });

module.exports = { upload, uploadsDir: UPLOAD_DIR };
