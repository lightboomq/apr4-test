import express from 'express';
import cors from 'cors';
import pkg from 'pg';
import 'dotenv/config';
import useragent from 'useragent'; // Добавьте этот импорт в самый верх файла к остальным

const { Pool } = pkg;
const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

const pool = new Pool({
    user: process.env.DB_USER,
    host: process.env.DB_HOST,
    database: process.env.DB_NAME,
    password: process.env.DB_PASSWORD,
    port: 5432,
    ssl: {
        rejectUnauthorized: false, // Обязательно для Neon
    },
});

const initDB = async () => {
    try {
        // await pool.query('DROP TABLE IF EXISTS site_visits CASCADE;');
        await pool.query(`
      CREATE TABLE site_visits (
        id SERIAL PRIMARY KEY,
        apr_number VARCHAR(255),
        browser VARCHAR(100),
        os VARCHAR(100),
        ip_address VARCHAR(45),
        visit_date TIMESTAMP DEFAULT NOW()
      );
    `);
        console.log('Таблица "site_visits" проверена/создана успешно.');
    } catch (err) {
        console.error('Ошибка при создании таблицы:', err.stack);
    }
};

pool.connect(async (err, client, release) => {
    if (err) {
        return console.error('Ошибка подключения к PostgreSQL:', err.stack);
    }
    console.log('Успешно подключено к PostgreSQL');
    release();
    await initDB();
});

app.post('/api/visits', async (req, res) => {
    const { apr_number } = req.body;

    const ip_address = req.headers['x-forwarded-for'] || req.socket.remoteAddress;

    const agent = useragent.parse(req.headers['user-agent']);

    const browser = agent.toAgent();
    const os = agent.os.toString();

    try {
        const queryText = `
      INSERT INTO site_visits (browser, os, ip_address, apr_number) 
      VALUES ($1, $2, $3, $4) 
      RETURNING *
    `;
        const result = await pool.query(queryText, [browser, os, ip_address, apr_number || null]);

        res.status(201).json({ success: true, savedVisit: result.rows[0] });
    } catch (err) {
        console.error('Ошибка при сохранении визита:', err.stack);
        res.status(500).json({ error: 'Ошибка сервера при записи в БД' });
    }
});

app.get('/api/visits', async (req, res) => {
    try {
        const result = await pool.query('SELECT * FROM site_visits ORDER BY visit_date DESC');
        res.json(result.rows);
    } catch (err) {
        console.error('Ошибка при получении визитов:', err.stack);
        res.status(500).json({ error: 'Ошибка сервера при чтении из БД' });
    }
});

app.listen(PORT, () => {
    console.log(`Сервер запущен на порту ${PORT}`);
});
