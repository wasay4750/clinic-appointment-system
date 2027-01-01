require("dotenv").config();
const express = require("express");
const cors = require("cors");
const mysql = require("mysql2/promise");
const { initializeApp, cert } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");

initializeApp({ credential: cert(require("./serviceAccountKey.json")) });

const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: process.env.DB_PASSWORD,
  database: "clinic",
});

const app = express();
app.use(cors({ origin: "http://localhost:5173" }));
app.use(express.json());

async function checkLogin(req, res, next) {
  try {
    const token = (req.headers.authorization || "").replace("Bearer ", "");
    req.firebaseUser = await getAuth().verifyIdToken(token);
    next();
  } catch {
    res.status(401).json({ error: "Please sign in" });
  }
}

app.post("/api/register", checkLogin, async (req, res) => {
  const name = (req.body.name || "").trim();
  const phone = (req.body.phone || "").trim();
  if (!name) return res.status(400).json({ error: "Name is required" });

  let conn;
  try {
    conn = await db.getConnection();
    await conn.beginTransaction();
    const [user] = await conn.execute(
      "INSERT INTO users (firebase_uid, name, email, phone) VALUES (?, ?, ?, ?)",
      [req.firebaseUser.uid, name, req.firebaseUser.email, phone]
    );
    await conn.execute("INSERT INTO patients (user_id) VALUES (?)", [user.insertId]);
    await conn.commit();
    res.status(201).json({ message: "Account created" });
  } catch (err) {
    if (conn) await conn.rollback();
    console.error(err);
    res.status(500).json({ error: "Could not create account" });
  } finally {
    if (conn) conn.release();
  }
});

app.get("/api/me", checkLogin, async (req, res) => {
  try {
    const [rows] = await db.execute(
      "SELECT id, name, email, phone, role FROM users WHERE firebase_uid = ?",
      [req.firebaseUser.uid]
    );
    if (!rows.length) return res.status(404).json({ error: "User not found" });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Could not load profile" });
  }
});

app.listen(5000, () => console.log("Server running on port 5000"));