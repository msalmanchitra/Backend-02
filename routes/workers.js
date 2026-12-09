import express from 'express';
import pool from '../db.js';

const router = express.Router();

// Admin: Get all worker reports/complaints
router.get('/reports/all', async (req, res) => {
  try {
    const adminPin = req.headers['x-admin-pin'];
    if (adminPin !== (process.env.ADMIN_PIN || '2026')) {
      return res.status(401).json({ error: 'Unauthorized: Invalid Admin PIN' });
    }
    const result = await pool.query(`
      SELECT r.*, w.name AS worker_name, w.skill AS worker_skill, w.phone AS worker_phone
      FROM worker_reports r
      JOIN workers w ON r.worker_id = w.id
      ORDER BY r.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get workers (filter by ?status=approved for public, or all for admin)
router.get('/', async (req, res) => {
  try {
    const { status } = req.query;
    const query = status
      ? 'SELECT * FROM workers WHERE status = $1 ORDER BY created_at DESC'
      : 'SELECT * FROM workers ORDER BY created_at DESC';
    const result = await pool.query(query, status ? [status] : []);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Register new worker (pending approval)
router.post('/', async (req, res) => {
  try {
    const { name, phone, skill, area, experience, fee, photoUrl } = req.body;
    if (!name || !phone || !skill || !area) {
      return res.status(400).json({ error: 'Name, phone, skill, and area are required' });
    }
    const result = await pool.query(
      `INSERT INTO workers (name, phone, skill, area, experience, fee, photo_url, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, 'pending') RETURNING *`,
      [name, phone, skill, area, Number(experience) || 1, Number(fee) || 500, photoUrl || null]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Report a worker
router.post('/:id/report', async (req, res) => {
  try {
    const { reporterName, reporterPhone, reason, details } = req.body;
    if (!reason) {
      return res.status(400).json({ error: 'Report reason is required' });
    }
    const reportRes = await pool.query(
      `INSERT INTO worker_reports (worker_id, reporter_name, reporter_phone, reason, details)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [req.params.id, reporterName || 'Anonymous', reporterPhone || '', reason, details || '']
    );
    await pool.query('UPDATE workers SET reports_count = reports_count + 1 WHERE id = $1', [req.params.id]);
    res.status(201).json(reportRes.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Admin: Approve or Reject worker
router.patch('/:id/status', async (req, res) => {
  try {
    const adminPin = req.headers['x-admin-pin'];
    if (adminPin !== (process.env.ADMIN_PIN || '2026')) {
      return res.status(401).json({ error: 'Unauthorized: Invalid Admin PIN' });
    }
    const { status } = req.body;
    const result = await pool.query(
      'UPDATE workers SET status = $1 WHERE id = $2 RETURNING *',
      [status, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Worker not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get chat messages for a worker
router.get('/:id/chats', async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT * FROM worker_chats WHERE worker_id = $1 ORDER BY created_at ASC',
      [req.params.id]
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Send chat message
router.post('/:id/chats', async (req, res) => {
  try {
    const { sender, message } = req.body;
    if (!message) return res.status(400).json({ error: 'Message is required' });
    const result = await pool.query(
      'INSERT INTO worker_chats (worker_id, sender, message) VALUES ($1, $2, $3) RETURNING *',
      [req.params.id, sender || 'customer', message]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

export default router;