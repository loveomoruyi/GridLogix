import React from 'react';

function DeviceList({ devices, loading, searchTerm, setSearchTerm, filters, setFilters, onEdit, onDelete, onExport, onAdd }) {
  return (
    <div className="device-list-page">
      <div className="page-header">
        <div><h2>Device Inventory</h2><p className="subtitle">{devices.length} devices tracked</p></div>
        <div className="header-actions">
          <button className="btn btn-primary" onClick={onAdd}>+ Add Device</button>
          <button className="btn btn-secondary" onClick={() => onExport('csv')}>Export CSV</button>
        </div>
      </div>
      <div className="filters-bar">
        <div className="search-box">
          <input type="text" placeholder="Search devices by name, serial, model, IP, PO..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} />
        </div>
        <div className="filter-group">
          <select value={filters.status||''} onChange={(e) => setFilters({...filters, status: e.target.value||undefined})}>
            <option value="">All Status</option>
            <option value="Active">Active</option><option value="Inactive">Inactive</option>
            <option value="Maintenance">Maintenance</option><option value="RMA">RMA</option>
            <option value="Decommissioned">Decommissioned</option><option value="In Storage">In Storage</option>
          </select>
          <select value={filters.type||''} onChange={(e) => setFilters({...filters, type: e.target.value||undefined})}>
            <option value="">All Types</option>
            <option value="PLC">PLC</option><option value="HMI">HMI</option>
            <option value="Network Switch">Network Switch</option><option value="Firewall">Firewall</option>
            <option value="UPS">UPS</option><option value="SD-WAN">SD-WAN</option>
            <option value="RTU">RTU</option><option value="Server">Server</option>
            <option value="Router">Router</option><option value="Industrial Gateway">Gateway</option>
          </select>
          <select value={filters.criticality||''} onChange={(e) => setFilters({...filters, criticality: e.target.value||undefined})}>
            <option value="">All Criticality</option>
            <option value="Critical">Critical</option><option value="High">High</option>
            <option value="Medium">Medium</option><option value="Low">Low</option>
          </select>
        </div>
      </div>
      {loading ? <div className="loading">Loading devices...</div> :
       devices.length === 0 ? <div className="empty-state"><h3>No devices found</h3><p>Try adjusting filters or add a new device.</p><button className="btn btn-primary" onClick={onAdd}>Add First Device</button></div> :
        <div className="device-table-container">
          <table className="device-table">
            <thead><tr><th>Device Name</th><th>Type</th><th>Serial Number</th><th>Model</th><th>Site</th><th>Project</th><th>PO#</th><th>Status</th><th>Criticality</th><th>Actions</th></tr></thead>
            <tbody>
              {devices.map(d => (
                <tr key={d.id}>
                  <td><strong>{d.device_name}</strong>{d.ip_address && <span className="ip-badge">{d.ip_address}</span>}</td>
                  <td><span className="type-badge">{d.device_type}</span></td>
                  <td className="mono">{d.serial_number||'-'}</td>
                  <td>{d.model||'-'}</td>
                  <td>{d.site_name||'-'}</td>
                  <td>{d.project_name||'-'}</td>
                  <td className="mono">{d.po_number||'-'}</td>
                  <td><span className="status-badge">{d.status}</span></td>
                  <td><span className="criticality-badge">{d.criticality}</span></td>
                  <td className="actions-cell">
                    <button className="btn-icon" onClick={() => onEdit(d)}>&#9998;</button>
                    <button className="btn-icon danger" onClick={() => onDelete(d.id)}>&#128465;</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      }
    </div>
  );
}

export default DeviceList;
