import express from 'express';
import pool from '../db.js';

const router = express.Router();

// Get all booked tokens
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM office_tokens ORDER BY booked_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Book a new token
router.post('/', async (req, res) => {
  try {
    const { serviceName, counter, date, slot, citizenName, phone, cnic } = req.body;
    if (!citizenName || !phone || !date) {
      return res.status(400).json({ error: 'Name, phone, and date are required' });
    }
    const tokenId = `TKN-${Math.floor(100 + Math.random() * 899)}`;
    const result = await pool.query(
      `INSERT INTO office_tokens (token_id, service_name, counter, visit_date, slot, citizen_name, phone, cnic)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [
        tokenId,
        serviceName || 'General Service',
        counter || 'Counter 01',
        date,
        slot || '09:00 AM - 01:00 PM',
        citizenName,
        phone,
        cnic || 'Not Provided',
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Cancel a token
router.delete('/:tokenId', async (req, res) => {
  try {
    await pool.query('DELETE FROM office_tokens WHERE token_id = $1', [req.params.tokenId]);
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;