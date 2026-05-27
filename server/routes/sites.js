const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../database/connection');

router.get('/', (req, res) => {
  try {
    const sites = db.prepare('SELECT * FROM sites ORDER BY name').all();
    res.json(sites);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.post('/', (req, res) => {
  try {
    const id = uuidv4();
    const { name, address, city, state, country, project_id, contact_name, contact_phone, contact_email, notes } = req.body;
    db.prepare('INSERT INTO sites (id, name, address, city, state, country, project_id, contact_name, contact_phone, contact_email, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)').run(id, name, address||null, city||null, state||null, country||null, project_id||null, contact_name||null, contact_phone||null, contact_email||null, notes||null);
    const site = db.prepare('SELECT * FROM sites WHERE id = ?').get(id);
    res.status(201).json(site);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;
