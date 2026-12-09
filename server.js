import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import pool, { initDb } from './db.js';
import ticketRoutes from './routes/tickets.js';
import workerRoutes from './routes/workers.js';
import billRoutes from './routes/bills.js';
import tokenRoutes from './routes/tokens.js';

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json({ limit: '10mb' }));

// Health check
app.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ ok: true, message: 'CivicPulse Backend & PostgreSQL Live!', time: result.rows[0].now });
  } catch (err) {
    res.status(500).json({ ok: false, error: err.message });
  }
});

// API Routes
app.use('/api/tickets', ticketRoutes);
app.use('/api/workers', workerRoutes);
app.use('/api/bills', billRoutes);
app.use('/api/tokens', tokenRoutes);

const PORT = process.env.PORT || 5000;
app.listen(PORT, async () => {
  console.log(`Server running on http://localhost:${PORT}`);
  try {
    await initDb();
  } catch (err) {
    console.error('Database Init Error:', err.message);
  }
}); 
export default app;