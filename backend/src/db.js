const { Pool } = require('pg');

const requiredEnv = ['DB_HOST', 'DB_PORT', 'DB_NAME', 'DB_USER', 'DB_PASSWORD'];

for (const name of requiredEnv) {
    if (!process.env[name]) {
        throw new Error(`Missing required environment variable: ${name}`);
    }
}

const pool = new Pool({
    host: process.env.DB_HOST,
    port: Number(process.env.DB_PORT),
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    max: 10,
    idleTimeoutMillis: 30000,
});

async function initDatabase() {
    await pool.query(`
    CREATE TABLE IF NOT EXISTS messages (
      id SERIAL PRIMARY KEY,
      content TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);

    const { rows } = await pool.query('SELECT COUNT(*)::int AS count FROM messages');

    if (rows[0].count === 0) {
        await pool.query(
            'INSERT INTO messages (content) VALUES ($1), ($2), ($3)',
            [
                'Frontend reaches the backend through /api.',
                'Backend persists data in PostgreSQL.',
                'This stack is ready for Kubernetes deployment.',
            ],
        );
    }
}

async function getMessages() {
    const { rows } = await pool.query(
        'SELECT id, content, created_at FROM messages ORDER BY created_at DESC',
    );

    return rows;
}

async function createMessage(content) {
    const { rows } = await pool.query(
        'INSERT INTO messages (content) VALUES ($1) RETURNING id, content, created_at',
        [content],
    );

    return rows[0];
}

module.exports = {
    pool,
    initDatabase,
    getMessages,
    createMessage,
};