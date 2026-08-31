// scripts/initDb.js
// Creates the SQLite database file and loads schema.sql + seed.sql.
// Run this ONCE before starting the server:
//    cd backend
//    npm run seed

const fs = require("fs");
const path = require("path");
const Database = require("better-sqlite3");

const dbPath = path.join(__dirname, "..", "..", "database", "kissan.db");
const schemaPath = path.join(__dirname, "..", "..", "database", "schema.sql");
const seedPath = path.join(__dirname, "..", "..", "database", "seed.sql");

// Start fresh every time this script runs, so the demo data is always predictable
if (fs.existsSync(dbPath)) {
  fs.unlinkSync(dbPath);
  console.log("Removed old database/kissan.db");
}

const db = new Database(dbPath);
db.pragma("foreign_keys = ON");

const schema = fs.readFileSync(schemaPath, "utf-8");
const seed = fs.readFileSync(seedPath, "utf-8");

console.log("Creating tables...");
db.exec(schema);

console.log("Inserting demo data...");
db.exec(seed);

console.log("✅ Database ready at database/kissan.db");
db.close();
