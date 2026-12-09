import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

export async function initDb() {
  try {
    await pool.query(`
      CREATE TABLE IF NOT EXISTS tickets (
        id TEXT PRIMARY KEY,
        title TEXT NOT NULL,
        department TEXT NOT NULL,
        priority TEXT DEFAULT 'Normal',
        location TEXT NOT NULL,
        gps TEXT DEFAULT '',
        details TEXT DEFAULT '',
        photo_url TEXT,
        citizen_name TEXT DEFAULT 'Citizen',
        citizen_phone TEXT DEFAULT '',
        status TEXT DEFAULT 'Submitted',
        admin_note TEXT DEFAULT '',
        plus_ones INT DEFAULT 0,
        rating INT,
        submitted_at TIMESTAMPTZ DEFAULT NOW()
      );

      ALTER TABLE tickets ADD COLUMN IF NOT EXISTS citizen_name TEXT DEFAULT 'Citizen';
      ALTER TABLE tickets ADD COLUMN IF NOT EXISTS citizen_phone TEXT DEFAULT '';
      ALTER TABLE tickets ADD COLUMN IF NOT EXISTS status TEXT DEFAULT 'Submitted';
      ALTER TABLE tickets ADD COLUMN IF NOT EXISTS admin_note TEXT DEFAULT '';

      CREATE TABLE IF NOT EXISTS workers (
        id SERIAL PRIMARY KEY,
        name TEXT NOT NULL,
        phone TEXT NOT NULL,
        skill TEXT NOT NULL,
        area TEXT NOT NULL,
        experience INT DEFAULT 1,
        fee INT DEFAULT 500,
        photo_url TEXT,
        status TEXT DEFAULT 'pending',
        reports_count INT DEFAULT 0,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      ALTER TABLE workers ADD COLUMN IF NOT EXISTS reports_count INT DEFAULT 0;

      CREATE TABLE IF NOT EXISTS worker_chats (
        id SERIAL PRIMARY KEY,
        worker_id INT REFERENCES workers(id) ON DELETE CASCADE,
        sender TEXT NOT NULL,
        message TEXT NOT NULL,
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS worker_reports (
        id SERIAL PRIMARY KEY,
        worker_id INT REFERENCES workers(id) ON DELETE CASCADE,
        reporter_name TEXT DEFAULT 'Anonymous',
        reporter_phone TEXT DEFAULT '',
        reason TEXT NOT NULL,
        details TEXT DEFAULT '',
        status TEXT DEFAULT 'open',
        created_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS paid_bills (
        txn_id TEXT PRIMARY KEY,
        utility_name TEXT,
        provider TEXT,
        consumer_id TEXT NOT NULL,
        consumer_name TEXT DEFAULT 'Valued Citizen',
        amount NUMERIC NOT NULL,
        method TEXT,
        paid_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE TABLE IF NOT EXISTS office_tokens (
        token_id TEXT PRIMARY KEY,
        service_name TEXT,
        counter TEXT,
        visit_date TEXT NOT NULL,
        slot TEXT NOT NULL,
        citizen_name TEXT NOT NULL,
        phone TEXT NOT NULL,
        cnic TEXT DEFAULT 'Not Provided',
        booked_at TIMESTAMPTZ DEFAULT NOW()
      );
    `);
    console.log('PostgreSQL Tables Ready!');
  } catch (err) {
    console.error('Database Init Error:', err.message);
  }
}

export default pool;