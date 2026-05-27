const express = require('express');
const router = express.Router();
const db = require('../database/connection');

router.get('/', (req, res) => {
  try {
    const { entity_type, entity_id, action, user_name, limit, offset } = req.query;
    let query = 'SELECT * FROM audit_log WHERE 1=1';
    const params = [];
    if (entity_type) { query += ' AND entity_type = ?'; params.push(entity_type); }
    if (entity_id) { query += ' AND entity_id = ?'; params.push(entity_id); }
    if (action) { query += ' AND action = ?'; params.push(action); }
    if (user_name) { query += ' AND user_name LIKE ?'; params.push('%'+user_name+'%'); }
    query += ' ORDER BY timestamp DESC';
    const lim = parseInt(limit) || 50;
    const off = parseInt(offset) || 0;
    query += ' LIMIT ? OFFSET ?';
    params.push(lim, off);
    const logs = db.prepare(query).all(...params);
    let countQuery = 'SELECT COUNT(*) as total FROM audit_log WHERE 1=1';
    const countParams = [];
    if (entity_type) { countQuery += ' AND entity_type = ?'; countParams.push(entity_type); }
    if (action) { countQuery += ' AND action = ?'; countParams.push(action); }
    const { total } = db.prepare(countQuery).get(...countParams);
    res.json({ logs, total, limit: lim, offset: off });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;
