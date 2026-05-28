require('dotenv').config();

const express = require('express');
const cors = require('cors');
const { initDatabase, getMessages, createMessage, pool } = require('./db');

const app = express();
const port = Number(process.env.PORT || 8080);
const allowedOrigin = process.env.CORS_ORIGIN || '*';

app.use(cors({ origin: allowedOrigin === '*' ? true : allowedOrigin }));
app.use(express.json());

app.get('/api/health', async (_request, response) => {
    try {
        await pool.query('SELECT 1');
        response.json({ status: 'ok' });
    } catch (error) {
        response.status(500).json({ status: 'error', message: error.message });
    }
});

app.get('/api/messages', async (_request, response, next) => {
    try {
        const messages = await getMessages();
        response.json(messages);
    } catch (error) {
        next(error);
    }
});

app.post('/api/messages', async (request, response, next) => {
    try {
        const content = String(request.body?.content || '').trim();

        if (!content) {
            response.status(400).json({ message: 'content is required' });
            return;
        }

        const message = await createMessage(content);
        response.status(201).json(message);
    } catch (error) {
        next(error);
    }
});

app.use((error, _request, response, _next) => {
    response.status(500).json({ message: error.message || 'Unexpected server error' });
});

async function waitForDatabase(retries = 10, delayMs = 3000) {
    for (let attempt = 1; attempt <= retries; attempt += 1) {
        try {
            await initDatabase();
            return;
        } catch (error) {
            if (attempt === retries) {
                throw error;
            }

            console.error(`Database connection failed on attempt ${attempt}. Retrying...`);
            await new Promise((resolve) => setTimeout(resolve, delayMs));
        }
    }
}

async function start() {
    await waitForDatabase();
    app.listen(port, () => {
        console.log(`API listening on port ${port}`);
    });
}

start().catch((error) => {
    console.error('Failed to start API', error);
    process.exit(1);
});