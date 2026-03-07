import sqlite3 from 'sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let db = null;

export const getDatabase = () => {
  if (!db) {
    // Ensure data directory exists
    const dataDir = path.join(__dirname, 'data');
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
      console.log('📁 Created data directory');
    }
    
    const dbPath = path.join(dataDir, 'museum-cafe.db');
    db = new sqlite3.Database(dbPath);
  }
  return db;
};

export const query = (sql, params = []) => {
  return new Promise((resolve, reject) => {
    const database = getDatabase();
    
    // For SELECT queries
    if (sql.trim().toUpperCase().startsWith('SELECT')) {
      database.all(sql, params, (err, rows) => {
        if (err) reject(err);
        else resolve(rows);
      });
    } 
    // For INSERT, UPDATE, DELETE
    else {
      database.run(sql, params, function(err) {
        if (err) reject(err);
        else resolve({ lastID: this.lastID, changes: this.changes });
      });
    }
  });
};

export const initializeTables = async () => {
  await query(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password TEXT NOT NULL,
      role TEXT DEFAULT 'staff',
      isActive BOOLEAN DEFAULT 1,
      lastLogin DATETIME,
      canManageMenu BOOLEAN DEFAULT 0,
      canManageReservations BOOLEAN DEFAULT 0,
      canViewReports BOOLEAN DEFAULT 0,
      canManageUsers BOOLEAN DEFAULT 0,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS menu_items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      nameKhmer TEXT,
      description TEXT NOT NULL,
      descriptionKhmer TEXT,
      price REAL NOT NULL,
      category TEXT NOT NULL,
      image TEXT NOT NULL,
      isAvailable BOOLEAN DEFAULT 1,
      isPopular BOOLEAN DEFAULT 0,
      isSeasonal BOOLEAN DEFAULT 0,
      dietaryInfo TEXT,
      preparationTime INTEGER DEFAULT 15,
      calories INTEGER,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS reservations (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      customerName TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT NOT NULL,
      date DATETIME NOT NULL,
      time TEXT NOT NULL,
      partySize INTEGER NOT NULL,
      specialRequests TEXT,
      eventType TEXT DEFAULT 'Regular Dining',
      status TEXT DEFAULT 'pending',
      cartItems TEXT,
      estimatedTotal REAL DEFAULT 0,
      tableNumber TEXT,
      notes TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  await query(`
    CREATE TABLE IF NOT EXISTS contact_messages (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      phone TEXT,
      subject TEXT NOT NULL,
      message TEXT NOT NULL,
      status TEXT DEFAULT 'new',
      adminNotes TEXT,
      createdAt DATETIME DEFAULT CURRENT_TIMESTAMP,
      updatedAt DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  console.log('✅ Database tables initialized');
};
