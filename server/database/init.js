const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');

const DB_PATH = path.join(__dirname, '../../data/gridlogix.db');
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) { fs.mkdirSync(dataDir, { recursive: true }); }

console.log('Initializing GridLogix database...');
const db = new Database(DB_PATH);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8');
db.exec(schema);

const sampleDevices = [
  { id: uuidv4(), device_name: 'PLC-MAIN-001', device_type: 'PLC', serial_number: 'AB-2024-PLC-0001', model: 'CompactLogix 5380', manufacturer: 'Allen-Bradley', ip_address: '192.168.1.10', mac_address: '00:1D:9C:C8:01:A1', firmware_version: 'v32.011', project_name: 'Plant Automation Phase 2', site_name: 'Houston Manufacturing', location_detail: 'Panel A - Rack 1, Slot 0', installation_date: '2024-03-15', installer: 'John Martinez', warranty_start: '2024-03-01', warranty_end: '2027-03-01', po_number: 'PO-2024-00145', received_date: '2024-02-28', delivery_date: '2024-02-28', status: 'Active', criticality: 'Critical', notes: 'Main process controller for Line 1' },
  { id: uuidv4(), device_name: 'SW-IND-002', device_type: 'Network Switch', serial_number: 'SIE-SW-2024-0042', model: 'SCALANCE XC208', manufacturer: 'Siemens', ip_address: '192.168.1.1', mac_address: '00:0E:8C:A2:03:B5', firmware_version: 'V5.5.2', project_name: 'Plant Automation Phase 2', site_name: 'Houston Manufacturing', location_detail: 'Panel A - DIN Rail', installation_date: '2024-03-14', installer: 'Sarah Chen', warranty_start: '2024-03-01', warranty_end: '2026-03-01', po_number: 'PO-2024-00145', received_date: '2024-02-28', delivery_date: '2024-02-27', status: 'Active', criticality: 'High', notes: 'Industrial managed switch for OT network segment' },
  { id: uuidv4(), device_name: 'FW-OT-001', device_type: 'Firewall', serial_number: 'FGT-60F-2024-1234', model: 'FortiGate 60F', manufacturer: 'Fortinet', ip_address: '192.168.1.254', mac_address: '08:5B:0E:C1:22:F0', firmware_version: 'v7.4.1', project_name: 'Plant Automation Phase 2', site_name: 'Houston Manufacturing', location_detail: 'MDF Cabinet - Shelf 2', installation_date: '2024-03-10', installer: 'Mike Johnson', warranty_start: '2024-03-01', warranty_end: '2025-03-01', rma_link: 'https://support.fortinet.com/rma', po_number: 'PO-2024-00132', received_date: '2024-03-05', delivery_date: '2024-03-04', status: 'Active', criticality: 'Critical', notes: 'OT/IT DMZ firewall' },
  { id: uuidv4(), device_name: 'HMI-OP-003', device_type: 'HMI', serial_number: 'SIEM-HMI-2023-0078', model: 'SIMATIC HMI TP1500', manufacturer: 'Siemens', ip_address: '192.168.1.50', mac_address: '00:0E:8C:B1:04:C2', firmware_version: 'WinCC V18', project_name: 'Plant Automation Phase 2', site_name: 'Houston Manufacturing', location_detail: 'Operator Station 3', installation_date: '2024-04-01', installer: 'John Martinez', warranty_start: '2024-03-15', warranty_end: '2026-03-15', po_number: 'PO-2024-00156', received_date: '2024-03-10', delivery_date: '2024-03-09', status: 'Active', criticality: 'High', notes: 'Operator touchscreen panel for Line 1' },
  { id: uuidv4(), device_name: 'UPS-PANEL-A', device_type: 'UPS', serial_number: 'APC-SRT-2024-5567', model: 'Smart-UPS SRT 5000VA', manufacturer: 'APC/Schneider Electric', ip_address: '192.168.1.200', mac_address: '00:C0:B7:5A:01:12', firmware_version: 'UPS 11.0', project_name: 'Plant Automation Phase 2', site_name: 'Houston Manufacturing', location_detail: 'Panel A - Bottom', installation_date: '2024-03-12', installer: 'Sarah Chen', warranty_start: '2024-03-01', warranty_end: '2027-03-01', po_number: 'PO-2024-00130', received_date: '2024-02-20', delivery_date: '2024-02-19', status: 'Active', criticality: 'Critical', notes: 'Powers all OT equipment in Panel A' },
  { id: uuidv4(), device_name: 'SDWAN-EDGE-01', device_type: 'SD-WAN', serial_number: 'VELO-EDGE-2024-8890', model: 'Edge 620', manufacturer: 'VMware SD-WAN', ip_address: '10.0.1.1', mac_address: '00:50:56:A1:02:33', firmware_version: '5.4.0.0', project_name: 'WAN Modernization', site_name: 'Dallas Data Center', location_detail: 'Rack 12 - U15', installation_date: '2024-05-20', installer: 'David Park', warranty_start: '2024-05-01', warranty_end: '2027-05-01', po_number: 'PO-2024-00210', received_date: '2024-05-10', delivery_date: '2024-05-09', status: 'Active', criticality: 'High', notes: 'Primary SD-WAN edge for Dallas site' }
];

const insertDevice = db.prepare(`INSERT INTO devices (id, device_name, device_type, serial_number, model, manufacturer, ip_address, mac_address, firmware_version, project_name, site_name, location_detail, installation_date, installer, uninstaller, removal_date, warranty_start, warranty_end, rma_link, po_number, received_date, delivery_date, status, criticality, notes) VALUES (@id, @device_name, @device_type, @serial_number, @model, @manufacturer, @ip_address, @mac_address, @firmware_version, @project_name, @site_name, @location_detail, @installation_date, @installer, @uninstaller, @removal_date, @warranty_start, @warranty_end, @rma_link, @po_number, @received_date, @delivery_date, @status, @criticality, @notes)`);

const insertAudit = db.prepare(`INSERT INTO audit_log (entity_type, entity_id, action, user_name, changes) VALUES (@entity_type, @entity_id, @action, @user_name, @changes)`);

const insertMany = db.transaction((devices) => {
  for (const device of devices) {
    const d = { uninstaller: null, removal_date: null, rma_link: null, ...device };
    insertDevice.run(d);
    insertAudit.run({ entity_type: 'device', entity_id: d.id, action: 'CREATE', user_name: 'System (Init)', changes: JSON.stringify({ action: 'Initial seed', device_name: d.device_name }) });
  }
});

const count = db.prepare('SELECT COUNT(*) as count FROM devices').get().count;
if (count === 0) { insertMany(sampleDevices); console.log('Inserted ' + sampleDevices.length + ' sample devices'); }

console.log('Database initialization complete!');
db.close();
