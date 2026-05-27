CREATE TABLE IF NOT EXISTS devices (
  id TEXT PRIMARY KEY,
  device_name TEXT NOT NULL,
  device_type TEXT NOT NULL DEFAULT 'Other',
  serial_number TEXT,
  model TEXT,
  manufacturer TEXT,
  ip_address TEXT,
  mac_address TEXT,
  firmware_version TEXT,
  project_name TEXT,
  site_name TEXT,
  location_detail TEXT,
  installation_date TEXT,
  installer TEXT,
  uninstaller TEXT,
  removal_date TEXT,
  warranty_start TEXT,
  warranty_end TEXT,
  rma_link TEXT,
  po_number TEXT,
  received_date TEXT,
  delivery_date TEXT,
  status TEXT DEFAULT 'Active' CHECK(status IN ('Active', 'Inactive', 'Maintenance', 'RMA', 'Decommissioned', 'In Storage')),
  criticality TEXT DEFAULT 'Medium' CHECK(criticality IN ('Critical', 'High', 'Medium', 'Low')),
  notes TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS projects (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL UNIQUE,
  description TEXT,
  client TEXT,
  start_date TEXT,
  end_date TEXT,
  status TEXT DEFAULT 'Active' CHECK(status IN ('Active', 'Completed', 'On Hold', 'Cancelled')),
  created_at TEXT DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS sites (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  address TEXT,
  city TEXT,
  state TEXT,
  country TEXT,
  project_id TEXT,
  contact_name TEXT,
  contact_phone TEXT,
  contact_email TEXT,
  notes TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  FOREIGN KEY (project_id) REFERENCES projects(id)
);

CREATE TABLE IF NOT EXISTS audit_log (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  entity_type TEXT NOT NULL,
  entity_id TEXT NOT NULL,
  action TEXT NOT NULL CHECK(action IN ('CREATE', 'UPDATE', 'DELETE', 'EXPORT', 'VIEW')),
  user_name TEXT DEFAULT 'System',
  changes TEXT,
  timestamp TEXT DEFAULT (datetime('now')),
  ip_address TEXT
);

CREATE INDEX IF NOT EXISTS idx_devices_project ON devices(project_name);
CREATE INDEX IF NOT EXISTS idx_devices_site ON devices(site_name);
CREATE INDEX IF NOT EXISTS idx_devices_status ON devices(status);
CREATE INDEX IF NOT EXISTS idx_devices_type ON devices(device_type);
CREATE INDEX IF NOT EXISTS idx_devices_serial ON devices(serial_number);
CREATE INDEX IF NOT EXISTS idx_audit_entity ON audit_log(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS idx_audit_timestamp ON audit_log(timestamp);

CREATE TABLE IF NOT EXISTS device_types (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL UNIQUE,
  category TEXT NOT NULL CHECK(category IN ('OT', 'IT', 'Hybrid')),
  description TEXT
);

INSERT OR IGNORE INTO device_types (name, category, description) VALUES
  ('PLC', 'OT', 'Programmable Logic Controller'),
  ('HMI', 'OT', 'Human-Machine Interface'),
  ('RTU', 'OT', 'Remote Terminal Unit'),
  ('DCS', 'OT', 'Distributed Control System'),
  ('SCADA Server', 'OT', 'SCADA Server/Workstation'),
  ('Safety Controller', 'OT', 'Safety Instrumented System Controller'),
  ('VFD', 'OT', 'Variable Frequency Drive'),
  ('I/O Module', 'OT', 'Input/Output Module'),
  ('Network Switch', 'IT', 'Managed/Unmanaged Network Switch'),
  ('Firewall', 'IT', 'Network Firewall/UTM'),
  ('Router', 'IT', 'Network Router'),
  ('SD-WAN', 'IT', 'SD-WAN Edge Device'),
  ('UPS', 'Hybrid', 'Uninterruptible Power Supply'),
  ('PDU', 'Hybrid', 'Power Distribution Unit'),
  ('Server', 'IT', 'Physical/Virtual Server'),
  ('Workstation', 'IT', 'Engineering Workstation'),
  ('Wireless AP', 'IT', 'Wireless Access Point'),
  ('IP Camera', 'Hybrid', 'IP Security Camera'),
  ('Industrial Gateway', 'OT', 'Protocol Gateway/Converter'),
  ('Historian', 'OT', 'Data Historian Server'),
  ('Panel PC', 'OT', 'Industrial Panel PC'),
  ('Media Converter', 'IT', 'Fiber/Copper Media Converter'),
  ('Terminal Server', 'IT', 'Serial-to-Ethernet Terminal Server'),
  ('Other', 'Hybrid', 'Other Device Type');
