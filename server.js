const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();
const app = express();
const PORT = process.env.PORT || 5001;
const db = new sqlite3.Database("./clientflow.db");
app.use(cors());
app.use(express.json());
db.serialize(() => {
  db.run("CREATE TABLE IF NOT EXISTS clients (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, company TEXT NOT NULL, email TEXT, phone TEXT, status TEXT NOT NULL DEFAULT 'Lead', notes TEXT, created_at TEXT DEFAULT CURRENT_TIMESTAMP)");
});
app.get("/api/clients", (req, res) => {
  db.all("SELECT * FROM clients ORDER BY created_at DESC", [], (err, rows) => err ? res.status(500).json({error:"Database error"}) : res.json(rows));
});
app.post("/api/clients", (req, res) => {
  const { name, company, email, phone, status, notes } = req.body;
  if (!name || !company) return res.status(400).json({ error: "Name and company are required" });
  db.run("INSERT INTO clients(name, company, email, phone, status, notes) VALUES (?, ?, ?, ?, ?, ?)", [name, company, email || "", phone || "", status || "Lead", notes || ""], function(err){
    if (err) return res.status(500).json({ error: "Could not create client" });
    res.status(201).json({ id: this.lastID, name, company, email, phone, status, notes });
  });
});
app.patch("/api/clients/:id", (req, res) => {
  const { status, notes } = req.body;
  db.run("UPDATE clients SET status = COALESCE(?, status), notes = COALESCE(?, notes) WHERE id = ?", [status, notes, req.params.id], function(err){
    if (err) return res.status(500).json({ error: "Could not update client" });
    res.json({ updated: this.changes });
  });
});
app.delete("/api/clients/:id", (req, res) => {
  db.run("DELETE FROM clients WHERE id = ?", [req.params.id], function(err){
    if (err) return res.status(500).json({ error: "Could not delete client" });
    res.json({ deleted: this.changes });
  });
});
app.listen(PORT, () => console.log(`ClientFlow API running on port ${PORT}`));
