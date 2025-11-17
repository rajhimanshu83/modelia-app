const { getDb } = require('../lib/db');
const { signToken, verifyToken } = require('../lib/auth');

describe('auth helpers', () => {
  let db;
  beforeAll(async () => { db = await getDb(); });

  test('sign and verify token', async () => {
    const email = `u${Date.now()}@example.com`;
    const r = await db.run('INSERT INTO users (email, password_hash) VALUES (?, ?)', email, 'x');
    const user = { id: r.lastID, email };
    const token = await signToken(user);
    const payload = verifyToken(token);
    expect(payload).toHaveProperty('id', user.id);
    expect(payload).toHaveProperty('email', user.email);
  });
});
