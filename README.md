# GridLogix - OT/IT Device Inventory Tracker

![GridLogix](https://img.shields.io/badge/GridLogix-v1.0.0-blue)
![License](https://img.shields.io/badge/license-MIT-green)
![Platform](https://img.shields.io/badge/platform-Web-orange)

## Overview

**GridLogix** is a comprehensive OT/IT device inventory tracking application designed for industrial environments. It provides centralized management of network switches, firewalls, PLCs, HMI servers, UPSs, SD-WAN equipment, and other operational technology devices.

Built after extensive research into existing OT/IT inventory solutions (ServiceNow ITOM, Nozomi Networks, Claroty, Lansweeper, Armis, Tenable.ot) to address their shortcomings - particularly the lack of voice input for field technicians, poor OT device support, and complex deployment requirements.

## Key Features

- **Voice Input** - Hands-free device data entry using Web Speech API (serial numbers, device names, model numbers, PO numbers, delivery dates, site/project names)
- **Comprehensive Tracking** - Device name, model, serial number, PO number, delivery date, installation date, site name, project name, warranty, RMA links, and more
- **Advanced Search & Filtering** - Find devices by any field, filter by site, project, status, or device type
- **Compliance & Audit Trails** - Complete history of all changes with timestamps and user attribution
- **OT-Focused Design** - Built specifically for industrial OT/IT convergence environments
- **Responsive UI** - Works on desktop, tablet, and mobile for field technicians
- **Dark/Light Theme** - Optimized for control rooms and outdoor environments
- **Export & Reporting** - CSV/JSON export for compliance documentation

## Research: Comparison with Existing Solutions

| Feature | GridLogix | ServiceNow | Nozomi | Claroty | Lansweeper |
|---------|-----------|-----------|--------|---------|-----------|
| Voice Input | Yes | No | No | No | No |
| OT Device Types | Full | Limited | Full | Full | Limited |
| Field-Friendly UI | Yes | No | No | No | Partial |
| Self-Hosted | Yes | No | Yes | Yes | Yes |
| PO Tracking | Yes | Partial | No | No | No |
| Audit Trail | Full | Full | Partial | Full | Partial |
| Free/Open Source | Yes | No | No | No | No |
| Easy Deployment | Yes | No | No | No | Partial |

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 18, CSS Variables, Web Speech API |
| Backend | Node.js, Express.js |
| Database | SQLite (better-sqlite3) |
| API | RESTful with full CRUD |

## Quick Start

```bash
git clone https://github.com/loveomoruyi/GridLogix.git
cd GridLogix
npm run install-all
npm run db:init
npm start
```

Server runs at http://localhost:5000

## Voice Input Commands

Say a field name followed by the value:
- "Serial number AB-2024-001"
- "Device name PLC-MAIN-001"
- "Model CompactLogix 5380"
- "PO number PO-2024-00123"
- "Site name Houston Plant"
- "Project name Plant Automation"
- "Delivery date March 15 2024"
- "Installation date April 1 2024"
- "Received date March 10 2024"

Say "done" to apply captured fields, or "clear" to reset.

## Device Fields Tracked

| Field | Description |
|-------|-------------|
| Device Name | Unique identifier/hostname |
| Device Type | PLC, HMI, Switch, Firewall, UPS, SD-WAN, RTU, etc. |
| Serial Number | Manufacturer serial number |
| Model | Device model number |
| Manufacturer | Device manufacturer |
| PO Number | Purchase order number |
| IP Address | Network IP address |
| MAC Address | Hardware MAC address |
| Firmware Version | Current firmware/software version |
| Project Name | Associated project |
| Site Name | Physical site location |
| Location Detail | Rack/panel/room details |
| Delivery Date | When device was delivered |
| Received Date | When device was received |
| Installation Date | When device was installed |
| Installer | Who performed installation |
| Uninstaller | Who performed removal |
| Removal Date | When device was removed |
| Warranty Start/End | Warranty period |
| RMA Link | Return merchandise authorization URL |
| Status | Active, Inactive, Maintenance, RMA, Decommissioned, In Storage |
| Criticality | Critical, High, Medium, Low |

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | /api/devices | List all devices (with filters) |
| POST | /api/devices | Create a device |
| GET | /api/devices/:id | Get device details + history |
| PUT | /api/devices/:id | Update a device |
| DELETE | /api/devices/:id | Delete a device |
| GET | /api/projects | List projects |
| POST | /api/projects | Create project |
| GET | /api/audit | Get audit trail |
| GET | /api/export/csv | Export as CSV |
| GET | /api/export/json | Export as JSON |
| GET | /api/stats | Dashboard statistics |

## License

MIT License - see LICENSE file for details.
