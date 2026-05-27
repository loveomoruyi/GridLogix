const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const path = require('path');

const deviceRoutes = require('./routes/devices');
const projectRoutes = require('./routes/projects');
const auditRoutes = require('./routes/audit');
const exportRoutes = require('./routes/export');
const siteRoutes = require('./routes/sites');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(morgan('combined'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/devices', deviceRoutes);
app.use('/api/projects', projectRoutes);
app.use('/api/sites', siteRoutes);
app.use('/api/audit', auditRoutes);
app.use('/api/export', exportRoutes);

app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', version: '1.0.0', name: 'GridLogix API' });
});

app.get('/api/stats', (req, res) => {
  try {
    const db = require('./database/connection');
    const totalDevices = db.prepare('SELECT COUNT(*) as count FROM devices').get().count;
    const activeDevices = db.prepare("SELECT COUNT(*) as count FROM devices WHERE status = \'Active\'").get().count;
    const projects = db.prepare('SELECT COUNT(DISTINCT project_name) as count FROM devices').get().count;
    const sites = db.prepare('SELECT COUNT(DISTINCT site_name) as count FROM devices').get().count;
    const warrantyExpiring = db.prepare("SELECT COUNT(*) as count FROM devices WHERE warranty_end <= date(\'now\', \'+30 days\') AND warranty_end >= date(\'now\') AND status = \'Active\'").get().count;
    const devicesByType = db.prepare('SELECT device_type, COUNT(*) as count FROM devices GROUP BY device_type ORDER BY count DESC').all();
    const devicesByStatus = db.prepare('SELECT status, COUNT(*) as count FROM devices GROUP BY status').all();
    const recentActivity = db.prepare('SELECT * FROM audit_log ORDER BY timestamp DESC LIMIT 10').all();
    res.json({ totalDevices, activeDevices, projects, sites, warrantyExpiring, devicesByType, devicesByStatus, recentActivity });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.use(express.static(path.join(__dirname, '../client/build')));
app.get('*', (req, res) => { res.sendFile(path.join(__dirname, '../client/build/index.html')); });

app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ error: 'Internal server error', message: err.message });
});

app.listen(PORT, () => {
  console.log('GridLogix Server v1.0.0 running on port ' + PORT);
});

module.exports = app;
