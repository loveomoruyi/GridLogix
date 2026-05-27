const express = require('express');
const router = express.Router();
const { v4: uuidv4 } = require('uuid');
const db = require('../database/connection');

router.get('/', (req, res) => {
  try {
    const { project, site, status, type, criticality, search, sort, order, limit, offset } = req.query;
    let query = 'SELECT * FROM devices WHERE 1=1';
    const params = [];
    if (project) { query += ' AND project_name = ?'; params.push(project); }
    if (site) { query += ' AND site_name = ?'; params.push(site); }
    if (status) { query += ' AND status = ?'; params.push(status); }
    if (type) { query += ' AND device_type = ?'; params.push(type); }
    if (criticality) { query += ' AND criticality = ?'; params.push(criticality); }
    if (search) {
      query += ' AND (device_name LIKE ? OR serial_number LIKE ? OR model LIKE ? OR manufacturer LIKE ? OR ip_address LIKE ? OR notes LIKE ? OR po_number LIKE ?)';
      const s = '%' + search + '%';
      params.push(s, s, s, s, s, s, s);
    }
    const validSorts = ['device_name','device_type','serial_number','project_name','site_name','status','installation_date','warranty_end','criticality','created_at'];
    const sortField = validSorts.includes(sort) ? sort : 'created_at';
    const sortOrder = order === 'asc' ? 'ASC' : 'DESC';
    query += ` ORDER BY ${sortField} ${sortOrder}`;
    const lim = parseInt(limit) || 100;
    const off = parseInt(offset) || 0;
    query += ' LIMIT ? OFFSET ?';
    params.push(lim, off);
    const devices = db.prepare(query).all(...params);
    let countQuery = 'SELECT COUNT(*) as total FROM devices WHERE 1=1';
    const countParams = [];
    if (project) { countQuery += ' AND project_name = ?'; countParams.push(project); }
    if (site) { countQuery += ' AND site_name = ?'; countParams.push(site); }
    if (status) { countQuery += ' AND status = ?'; countParams.push(status); }
    if (type) { countQuery += ' AND device_type = ?'; countParams.push(type); }
    if (criticality) { countQuery += ' AND criticality = ?'; countParams.push(criticality); }
    if (search) {
      countQuery += ' AND (device_name LIKE ? OR serial_number LIKE ? OR model LIKE ? OR manufacturer LIKE ? OR ip_address LIKE ? OR notes LIKE ? OR po_number LIKE ?)';
      const s = '%' + search + '%';
      countParams.push(s, s, s, s, s, s, s);
    }
    const { total } = db.prepare(countQuery).get(...countParams);
    res.json({ devices, total, limit: lim, offset: off });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.get('/:id', (req, res) => {
  try {
    const device = db.prepare('SELECT * FROM devices WHERE id = ?').get(req.params.id);
    if (!device) return res.status(404).json({ error: 'Device not found' });
    const history = db.prepare('SELECT * FROM audit_log WHERE entity_id = ? ORDER BY timestamp DESC').all(req.params.id);
    res.json({ ...device, history });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.post('/', (req, res) => {
  try {
    const id = uuidv4();
    const { device_name, device_type, serial_number, model, manufacturer, ip_address, mac_address, firmware_version, project_name, site_name, location_detail, installation_date, installer, uninstaller, removal_date, warranty_start, warranty_end, rma_link, po_number, received_date, delivery_date, status, criticality, notes } = req.body;
    if (!device_name) return res.status(400).json({ error: 'device_name is required' });
    const stmt = db.prepare('INSERT INTO devices (id, device_name, device_type, serial_number, model, manufacturer, ip_address, mac_address, firmware_version, project_name, site_name, location_detail, installation_date, installer, uninstaller, removal_date, warranty_start, warranty_end, rma_link, po_number, received_date, delivery_date, status, criticality, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)');
    stmt.run(id, device_name, device_type||'Other', serial_number||null, model||null, manufacturer||null, ip_address||null, mac_address||null, firmware_version||null, project_name||null, site_name||null, location_detail||null, installation_date||null, installer||null, uninstaller||null, removal_date||null, warranty_start||null, warranty_end||null, rma_link||null, po_number||null, received_date||null, delivery_date||null, status||'Active', criticality||'Medium', notes||null);
    db.prepare("INSERT INTO audit_log (entity_type, entity_id, action, user_name, changes) VALUES ('device', ?, 'CREATE', 'User', ?)").run(id, JSON.stringify(req.body));
    const device = db.prepare('SELECT * FROM devices WHERE id = ?').get(id);
    res.status(201).json(device);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.put('/:id', (req, res) => {
  try {
    const existing = db.prepare('SELECT * FROM devices WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Device not found' });
    const fields = ['device_name','device_type','serial_number','model','manufacturer','ip_address','mac_address','firmware_version','project_name','site_name','location_detail','installation_date','installer','uninstaller','removal_date','warranty_start','warranty_end','rma_link','po_number','received_date','delivery_date','status','criticality','notes'];
    const updates = []; const values = []; const changes = {};
    for (const field of fields) {
      if (req.body[field] !== undefined) {
        updates.push(field + ' = ?'); values.push(req.body[field]);
        if (existing[field] !== req.body[field]) { changes[field] = { from: existing[field], to: req.body[field] }; }
      }
    }
    if (updates.length === 0) return res.status(400).json({ error: 'No fields to update' });
    updates.push("updated_at = datetime('now')");
    values.push(req.params.id);
    db.prepare('UPDATE devices SET ' + updates.join(', ') + ' WHERE id = ?').run(...values);
    if (Object.keys(changes).length > 0) {
      db.prepare("INSERT INTO audit_log (entity_type, entity_id, action, user_name, changes) VALUES ('device', ?, 'UPDATE', 'User', ?)").run(req.params.id, JSON.stringify(changes));
    }
    const device = db.prepare('SELECT * FROM devices WHERE id = ?').get(req.params.id);
    res.json(device);
  } catch (error) { res.status(500).json({ error: error.message }); }
});

router.delete('/:id', (req, res) => {
  try {
    const existing = db.prepare('SELECT * FROM devices WHERE id = ?').get(req.params.id);
    if (!existing) return res.status(404).json({ error: 'Device not found' });
    db.prepare('DELETE FROM devices WHERE id = ?').run(req.params.id);
    db.prepare("INSERT INTO audit_log (entity_type, entity_id, action, user_name, changes) VALUES ('device', ?, 'DELETE', 'User', ?)").run(req.params.id, JSON.stringify({ deleted: existing.device_name }));
    res.json({ message: 'Device deleted', id: req.params.id });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

module.exports = router;
