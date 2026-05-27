import React, { useState, useEffect } from 'react';
import { api } from '../services/api';

function AuditLog() {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({});
  const [total, setTotal] = useState(0);

  useEffect(() => { fetchLogs(); }, [filters]);
  const fetchLogs = async () => {
    try { setLoading(true); const data = await api.getAuditLog(filters); setLogs(data.logs||[]); setTotal(data.total||0); }
    catch(e){ console.error(e); } finally { setLoading(false); }
  };

  const formatChanges = (s) => {
    try { const c=JSON.parse(s); if(c.action) return c.action; if(c.deleted) return 'Deleted: '+c.deleted; return Object.entries(c).map(([k,v])=>v.from!==undefined?k+': '+v.from+' -> '+v.to:k+': '+JSON.stringify(v)).join(', '); }
    catch{ return s||'-'; }
  };

  return (
    <div className="audit-log-page">
      <div className="page-header"><div><h2>Audit Trail</h2><p className="subtitle">{total} entries - Complete change history</p></div></div>
      <div className="filters-bar">
        <select value={filters.action||''} onChange={(e)=>setFilters({...filters,action:e.target.value||undefined})}><option value="">All Actions</option><option value="CREATE">Create</option><option value="UPDATE">Update</option><option value="DELETE">Delete</option><option value="EXPORT">Export</option></select>
        <select value={filters.entity_type||''} onChange={(e)=>setFilters({...filters,entity_type:e.target.value||undefined})}><option value="">All Entities</option><option value="device">Device</option><option value="project">Project</option><option value="export">Export</option></select>
      </div>
      {loading ? <div className="loading">Loading...</div> : logs.length===0 ? <div className="empty-state"><h3>No audit entries</h3></div> :
        <div className="audit-table-container"><table className="audit-table"><thead><tr><th>Timestamp</th><th>Action</th><th>Entity</th><th>User</th><th>Changes</th></tr></thead><tbody>
          {logs.map(l=>(<tr key={l.id}><td className="mono">{new Date(l.timestamp).toLocaleString()}</td><td><span className="action-badge">{l.action}</span></td><td>{l.entity_type}</td><td>{l.user_name}</td><td className="changes-cell">{formatChanges(l.changes)}</td></tr>))}
        </tbody></table></div>}
    </div>
  );
}
export default AuditLog;
