const sqlite3 = require('sqlite3').verbose();
const path = require('node:path');
const fs = require('node:fs');
const filename = process.env.DB_PATH || path.join(__dirname, 'maintenance.sqlite');
if (filename !== ':memory:') fs.mkdirSync(path.dirname(path.resolve(filename)), { recursive: true });
const db = new sqlite3.Database(filename);
const ready = new Promise((resolve, reject) => {
  db.run(`CREATE TABLE IF NOT EXISTS repairs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    product TEXT, model TEXT, modelNumber TEXT, purchaseDate TEXT, receiptNumber TEXT,
    warranty TEXT, faultDescription TEXT, leaseBike TEXT, customerDetails TEXT,
    serviceReceptionDate TEXT, serviceExecutionDate TEXT, performedProcedures TEXT,
    serviceAmount REAL, spareParts TEXT, work REAL, totalAmount REAL
  )`, err => err ? reject(err) : resolve());
});
function run(sql, params = []) {
  return new Promise((resolve, reject) => db.run(sql, params, function(err) {
    if (err) reject(err); else resolve({ id: this.lastID, changes: this.changes });
  }));
}
function all(sql, params = []) {
  return new Promise((resolve, reject) => db.all(sql, params, (err, rows) => err ? reject(err) : resolve(rows)));
}
module.exports = { db, ready, run, all };
