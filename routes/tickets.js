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

// Create new ticket / grievance / overpricing report
router.post('/', async (req, res) => {
  try {
    const { title, department, priority, location, gps, details, photoUrl, citizenName, citizenPhone } = req.body;
    if (!title || !department || !location) {
      return res.status(400).json({ error: 'Title, department, and location are required' });
    }
    const id = `CP-2026-${Math.floor(1150 + Math.random() * 8800)}`;
    const result = await pool.query(
      `INSERT INTO tickets (id, title, department, priority, location, gps, details, photo_url, citizen_name, citizen_phone)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10) RETURNING *`,
      [
        id,
        title,
        department,
        priority || 'Normal',
        location,
        gps || '',
        details || '',
        photoUrl || null,
        citizenName || 'Citizen',
        citizenPhone || '',
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Update ticket status & note
router.patch('/:id/status', async (req, res) => {
  try {
    const adminPin = req.headers['x-admin-pin'];
    if (adminPin !== (process.env.ADMIN_PIN || '2026')) {
      return res.status(401).json({ error: 'Unauthorized: Invalid Admin PIN' });
    }
    const { status, adminNote } = req.body;
    const result = await pool.query(
      'UPDATE tickets SET status = COALESCE($1, status), admin_note = COALESCE($2, admin_note) WHERE id = $3 RETURNING *',
      [status, adminNote, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Ticket not found' });
    res.json(result.rows[0]);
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