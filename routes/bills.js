import express from 'express';
import pool from '../db.js';

const router = express.Router();

// Get paid bills history
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM paid_bills ORDER BY paid_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Save a paid bill receipt
router.post('/', async (req, res) => {
  try {
    const { utilityName, provider, consumerId, consumerName, amount, method } = req.body;
    if (!consumerId || !amount) {
      return res.status(400).json({ error: 'Consumer ID and amount are required' });
    }
    const txnId = `TXN-${Math.floor(100000 + Math.random() * 900000)}`;
    const result = await pool.query(
      `INSERT INTO paid_bills (txn_id, utility_name, provider, consumer_id, consumer_name, amount, method)
       VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING *`,
      [txnId, utilityName, provider, consumerId, consumerName || 'Valued Citizen', Number(amount), method]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;