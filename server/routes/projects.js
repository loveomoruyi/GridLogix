const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../database/connection');

router.get('/', (req, res) => {
  try {
    const projects = db.prepare('SELECT p.*, (SELECT COUNT(*) FROM devices d WHERE d.project_name = p.name) as device_count FROM projects p ORDER BY p.created_at DESC').all();
    res.json(projects);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.get('/:id', (req, res) => {
  try {
    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
    const devices = db.prepare('SELECT * FROM devices WHERE project_name = ?').all(project.name);
    res.json({ ...project, devices });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.post('/', (req, res) => {
  try {
    const id = uuidv4();
    const { name, description, client, start_date, end_date, status } = req.body;
    db.prepare('INSERT INTO projects (id, name, description, client, start_date, end_date, status) VALUES (?, ?, ?, ?, ?, ?, ?)').run(id, name, description||null, client||null, start_date||null, end_date||null, status||'Active');
    const project = db.prepare('SELECT * FROM projects WHERE id = ?').get(id);
    res.status(201).json(project);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.delete('/:id', (req, res) => {
  try {
    const existing = db.prepare('SELECT * FROM projects WHERE id = ?').get(req.params.id);
    db.prepare('DELETE FROM projects WHERE id = ?').run(req.params.id);
    res.json({ message: 'Project deleted' });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;
