const express = require("express");
const mysql = require("mysql2");
const path = require("path");
require("dotenv").config();
const app = express();

app.use(express.static(path.join(__dirname)));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

const db = mysql.createConnection({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

db.connect((err) => {
  if (err) throw err;
  console.log("Connected to MySQL Database!");
});

// Serve index.html
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "index.html"));
});

//  Get all clients
app.get("/api/clients", (req, res) => {
  db.query("SELECT * FROM clients", (err, results) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json(results);
  });
});

// Add new client
app.post("/api/clients", (req, res) => {
  const { name, address, phone, national_id } = req.body;
  const sql =
    "INSERT INTO clients (name, address, phone, national_id) VALUES (?, ?, ?, ?)";
  db.query(sql, [name, address, phone, national_id], (err, result) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ id: result.insertId, message: "Client added" });
  });
});

//  Update client
app.put("/api/clients/:id", (req, res) => {
  const { name, address, phone, national_id } = req.body;
  const sql =
    "UPDATE clients SET name = ?, address = ?, phone = ?, national_id = ? WHERE id = ?";
  db.query(sql, [name, address, phone, national_id, req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Client updated" });
  });
});

// Delete client
app.delete("/api/clients/:id", (req, res) => {
  db.query("DELETE FROM clients WHERE id = ?", [req.params.id], (err) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ message: "Client deleted" });
  });
});

const PORT = process.env.PORT || 2000;

app.listen(PORT, () =>
  console.log(`Server running on http://localhost:${PORT}`),
);
