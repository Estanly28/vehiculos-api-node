// server.js
import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import dotenv from 'dotenv';
import vehiculosRouter from './routes/vehiculos.routes.js';
import { pool } from './db.js';

dotenv.config();

const app = express();

// Middlewares
app.use(helmet());
app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

// Health check
app.get('/', (req, res) => {
  res.json({ ok: true, name: 'vehiculos-api-node', uptime: process.uptime() });
});

// Rutas
app.use('/api/vehiculos', vehiculosRouter);

// Arranque
const port = Number(process.env.PORT || 8080);
app.listen(port, async () => {
  try {
    const conn = await pool.getConnection();
    await conn.ping();
    conn.release();
    console.log(`✅ DB OK  | Host=${process.env.MYSQL_HOST}:${process.env.MYSQL_PORT}`);
  } catch (e) {
    console.error('❌ DB ERROR:', e?.message || e);
  }
  console.log(`⚡ API escuchando en http://localhost:${port}`);
});
