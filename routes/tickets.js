import express from 'express';
import pool from '../db.js';

const router = express.Router();

// Get all tickets
router.get('/', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM tickets ORDER BY submitted_at DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Create new ticket / grievance
router.post('/', async (req, res) => {
  try {
    const { title, department, priority, location, gps, details, photoUrl } = req.body;
    if (!title || !department || !location) {
      return res.status(400).json({ error: 'Title, department, and location are required' });
    }
    const id = `CP-2026-${Math.floor(1150 + Math.random() * 8800)}`;
    const result = await pool.query(
      `INSERT INTO tickets (id, title, department, priority, location, gps, details, photo_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [id, title, department, priority || 'Normal', location, gps || '', details || '', photoUrl || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Mohalla Pulse (+1 I See This Too)
router.patch('/:id/plus-one', async (req, res) => {
  try {
    const result = await pool.query(
      'UPDATE tickets SET plus_ones = plus_ones + 1 WHERE id = $1 RETURNING *',
      [req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Ticket not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 5-Star Citizen Rating
router.patch('/:id/rate', async (req, res) => {
  try {
    const { rating } = req.body;
    const result = await pool.query(
      'UPDATE tickets SET rating = $1 WHERE id = $2 RETURNING *',
      [rating, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Ticket not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;