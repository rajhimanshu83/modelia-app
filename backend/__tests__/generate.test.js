const { getDb } = require('../lib/db');
const { simulateGeneration } = require('../lib/generate');
const fs = require('fs');
const path = require('path');

describe('simulateGeneration', () => {
  let db;
  beforeAll(async () => {
    db = await getDb();
  });

  test('creates a generation record on success', async () => {
    // create a test user
    const email = `t${Date.now()}@example.com`;
    const pwHash = 'x';
    const r = await db.run('INSERT INTO users (email, password_hash) VALUES (?, ?)', email, pwHash);
    const userId = r.lastID;

    const tmpFile = path.join(__dirname, '..', 'uploads', 'test-file.txt');
    await fs.promises.mkdir(path.dirname(tmpFile), { recursive: true });
    await fs.promises.writeFile(tmpFile, 'hello');

    const gen = await simulateGeneration(db, { userId, prompt: 'test prompt', srcFilePath: tmpFile, forceError: false });
    expect(gen).toHaveProperty('id');
    expect(gen.prompt).toBe('test prompt');
    // cleanup
    try { await fs.promises.unlink(path.join(__dirname, '..', gen.result_image.replace('/uploads/', 'uploads/'))); } catch(e) {}
  });

  test('throws simulated API error when forced', async () => {
    const email = `t${Date.now()+1}@example.com`;
    const pwHash = 'x';
    const r = await db.run('INSERT INTO users (email, password_hash) VALUES (?, ?)', email, pwHash);
    const userId = r.lastID;
    const tmpFile = path.join(__dirname, '..', 'uploads', 'test-file2.txt');
    await fs.promises.writeFile(tmpFile, 'hello');
    await expect(simulateGeneration(db, { userId, prompt: 'p', srcFilePath: tmpFile, forceError: true })).rejects.toThrow('Modelia API error');
  });
});
