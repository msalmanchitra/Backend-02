import pg from 'pg';
import dotenv from 'dotenv';

dotenv.config();

const { Pool } = pg;

const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: process.env.DATABASE_URL?.includes('localhost')
    ? false
    : { rejectUnauthorized: false }
});

export async function initDb() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS tickets (
      id VARCHAR(30) PRIMARY KEY,
      title TEXT NOT NULL,
      department TEXT NOT NULL,
      priority VARCHAR(20) DEFAULT 'Normal',
      location TEXT NOT NULL,
      gps TEXT,
      details TEXT,
      photo_url TEXT,
      status_step INT DEFAULT 1,
      status_label VARCHAR(30) DEFAULT 'Submitted',
      officer_note TEXT DEFAULT 'Ticket received by central dispatch.',
      plus_ones INT DEFAULT 1,
      rating INT,
      submitted_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS workers (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      phone VARCHAR(30) NOT NULL,
      skill VARCHAR(60) NOT NULL,
      area TEXT NOT NULL,
      experience INT DEFAULT 1,
      fee INT DEFAULT 500,
      photo_url TEXT,
      status VARCHAR(20) DEFAULT 'pending',
      available BOOLEAN DEFAULT true,
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS worker_chats (
      id SERIAL PRIMARY KEY,
      worker_id INT REFERENCES workers(id) ON DELETE CASCADE,
      sender VARCHAR(20) NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS paid_bills (
      txn_id VARCHAR(30) PRIMARY KEY,
      utility_name TEXT NOT NULL,
      provider TEXT NOT NULL,
      consumer_id VARCHAR(60) NOT NULL,
      consumer_name TEXT,
      amount INT NOT NULL,
      method VARCHAR(40) NOT NULL,
      paid_at TIMESTAMP DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS office_tokens (
      token_id VARCHAR(20) PRIMARY KEY,
      service_name TEXT NOT NULL,
      counter VARCHAR(30) NOT NULL,
      visit_date VARCHAR(20) NOT NULL,
      slot VARCHAR(40) NOT NULL,
      citizen_name TEXT NOT NULL,
      phone VARCHAR(30) NOT NULL,
      cnic VARCHAR(30),
      booked_at TIMESTAMP DEFAULT NOW()
    );
  `);
  console.log('PostgreSQL Tables Ready!');
}

export default pool;