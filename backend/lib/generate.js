const fs = require('fs');
const path = require('path');
const { v4: uuidv4 } = require('uuid');

async function simulateGeneration(db, { userId, prompt, srcFilePath, forceError=false }) {
  // simulate occasional API failure
  if (forceError || Math.random() < 0.2) {
    const err = new Error('Modelia API error (simulated). Please try again.');
    err.code = 'SIMULATED_API_ERROR';
    throw err;
  }

  const { UPLOAD_DIR } = require('./config');
  const uploadsDir = UPLOAD_DIR;
  await fs.promises.mkdir(uploadsDir, { recursive: true });
  const resultFilename = `${uuidv4()}-${path.basename(srcFilePath)}`;
  const dest = path.join(uploadsDir, resultFilename);
  // if srcFilePath exists, copy it; otherwise create a tiny placeholder
  try {
    await fs.promises.copyFile(srcFilePath, dest);
  } catch (e) {
    // create placeholder file
    await fs.promises.writeFile(dest, 'placeholder');
  }

  const inputPath = `/uploads/${resultFilename}`;
  const resultPath = `/uploads/${resultFilename}`;

  const r = await db.run('INSERT INTO generations (user_id, prompt, input_image, result_image) VALUES (?, ?, ?, ?)', userId, prompt, inputPath, resultPath);
  const gen = await db.get('SELECT id, prompt, input_image, result_image, created_at FROM generations WHERE id = ?', r.lastID);

  // cleanup older than 5
  const rows = await db.all('SELECT id FROM generations WHERE user_id = ? ORDER BY created_at DESC', userId);
  if (rows.length > 5) {
    const toDelete = rows.slice(5).map(r => r.id);
    if (toDelete.length) {
      const placeholders = toDelete.map(() => '?').join(',');
      const delRows = await db.all(`SELECT result_image FROM generations WHERE id IN (${placeholders})`, ...toDelete);
      for (const dr of delRows) {
        try {
          const { UPLOAD_DIR } = require('./config');
          const filePath = path.join(UPLOAD_DIR, dr.result_image.replace('/uploads/', ''));
          await fs.promises.unlink(filePath);
        } catch (e) {}
      }
      await db.run(`DELETE FROM generations WHERE id IN (${placeholders})`, ...toDelete);
    }
  }

  return gen;
}

module.exports = { simulateGeneration };
