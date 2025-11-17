// Simple migration script to ensure the SQLite schema exists.
// This is primarily useful for local development and tests.

/* eslint-disable no-console */
const { getDb } = require('../lib/db');

async function main() {
  try {
    const db = await getDb();
    await db.get('SELECT 1');
    console.log('Database is ready.');
    process.exit(0);
  } catch (err) {
    console.error('Failed to initialize database', err);
    process.exit(1);
  }
}

main();
