const express = require('express');
const router = express.Router();
const db = require('../database/connection');

router.get('/csv', (req, res) => {
  try {
    const { project, site, status } = req.query;
    let query = 'SELECT * FROM devices WHERE 1=1';
    const params = [];
    if (project) { query += ' AND project_name = ?'; params.push(project); }
    if (site) { query += ' AND site_name = ?'; params.push(site); }
    if (status) { query += ' AND status = ?'; params.push(status); }
    query += ' ORDER BY device_name';
    const devices = db.prepare(query).all(...params);
    if (devices.length === 0) return res.status(404).json({ error: 'No devices found' });
    const headers = Object.keys(devices[0]);
    const csvRows = [headers.join(',')];
    for (const device of devices) {
      const row = headers.map(h => { const v = device[h]||''; return '"'+String(v).replace(/"/g,'""')+'"'; });
      csvRows.push(row.join(','));
    }
    db.prepare("INSERT INTO audit_log (entity_type, entity_id, action, user_name, changes) VALUES ('export','csv','EXPORT','User','exported '+devices.length+' devices')").run();
    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=gridlogix-export.csv');
    res.send(csvRows.join('
'));
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.get('/json', (req, res) => {
  try {
    const { project, site, status } = req.query;
    let query = 'SELECT * FROM devices WHERE 1=1';
    const params = [];
    if (project) { query += ' AND project_name = ?'; params.push(project); }
    if (site) { query += ' AND site_name = ?'; params.push(site); }
    if (status) { query += ' AND status = ?'; params.push(status); }
    const devices = db.prepare(query).all(...params);
    res.setHeader('Content-Disposition', 'attachment; filename=gridlogix-export.json');
    res.json({ exported_at: new Date().toISOString(), total: devices.length, devices });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;
