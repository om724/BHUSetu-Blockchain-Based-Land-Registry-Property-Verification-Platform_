import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { pool } from './db.js';
import landsRouter from './routes/lands.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/lands', landsRouter);

// Health check
app.get('/api/health', async (req, res) => {
  try {
    const dbRes = await pool.query('SELECT NOW()');
    res.json({
      status: 'UP',
      database: 'Connected to PostgreSQL (land_registry_db)',
      time: dbRes.rows[0].now
    });
  } catch (err) {
    res.status(500).json({ status: 'ERROR', database: err.message });
  }
});

app.listen(PORT, async () => {
  console.log(` Land Registry Backend Server running on http://localhost:${PORT}`);
  try {
    await pool.query('SELECT NOW()');
    console.log(` PostgreSQL connected successfully to land_registry_db`);
  } catch (err) {
    console.error(`? PostgreSQL connection failed:`, err.message);
  }
});
