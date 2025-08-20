import Database from 'better-sqlite3';
import path from 'node:path';
import fs from 'node:fs';


const dataDir = path.join(process.cwd(), 'storage');
const dbPath = path.join(process.cwd(), 'storage', 'crm.sqlite');
if (!fs.existsSync(dataDir)) fs.mkdirSync(dataDir, { recursive: true });


export const db = new Database(dbPath);


db.exec(`CREATE TABLE IF NOT EXISTS customers (
id INTEGER PRIMARY KEY AUTOINCREMENT,
name TEXT,
email TEXT,
phone TEXT,
tranzila_token TEXT,
created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS transactions (
id INTEGER PRIMARY KEY AUTOINCREMENT,
customer_id INTEGER,
amount REAL,
currency TEXT,
status TEXT,
tranzila_txn_id TEXT,
tranzila_txnindex TEXT,
details TEXT,
created_at TEXT DEFAULT (datetime('now'))
);
CREATE TABLE IF NOT EXISTS invoices (
id INTEGER PRIMARY KEY AUTOINCREMENT,
transaction_id INTEGER,
provider TEXT,
document_id TEXT,
pdf_path TEXT,
email_sent INTEGER DEFAULT 0,
created_at TEXT DEFAULT (datetime('now'))
);
`);