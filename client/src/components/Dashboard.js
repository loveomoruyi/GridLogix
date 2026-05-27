import React from 'react';

function Dashboard({ stats, onNavigate }) {
  if (!stats) return <div className="loading">Loading dashboard...</div>;
  return (
    <div className="dashboard">
      <div className="page-header"><h2>Dashboard Overview</h2><p className="subtitle">Real-time OT/IT inventory status</p></div>
      <div className="stats-grid">
        <div className="stat-card" onClick={() => onNavigate('devices')}><div className="stat-icon">&#128295;</div><div className="stat-info"><span className="stat-value">{stats.totalDevices}</span><span className="stat-label">Total Devices</span></div></div>
        <div className="stat-card active"><div className="stat-icon">&#9989;</div><div className="stat-info"><span className="stat-value">{stats.activeDevices}</span><span className="stat-label">Active</span></div></div>
        <div className="stat-card"><div className="stat-icon">&#128193;</div><div className="stat-info"><span className="stat-value">{stats.projects}</span><span className="stat-label">Projects</span></div></div>
        <div className="stat-card"><div className="stat-icon">&#128205;</div><div className="stat-info"><span className="stat-value">{stats.sites}</span><span className="stat-label">Sites</span></div></div>
        <div className="stat-card warning"><div className="stat-icon">&#9888;&#65039;</div><div className="stat-info"><span className="stat-value">{stats.warrantyExpiring}</span><span className="stat-label">Warranty Expiring</span></div></div>
      </div>
      <div className="dashboard-grid">
        <div className="dashboard-card"><h3>Devices by Type</h3><div className="chart-list">{stats.devicesByType && stats.devicesByType.map((item,i) => (<div key={i} className="chart-item"><span className="chart-label">{item.device_type}</span><div className="chart-bar-container"><div className="chart-bar" style={{width:(item.count/stats.totalDevices*100)+'%'}}/></div><span className="chart-count">{item.count}</span></div>))}</div></div>
        <div className="dashboard-card"><h3>Devices by Status</h3><div className="status-grid">{stats.devicesByStatus && stats.devicesByStatus.map((item,i) => (<div key={i} className="status-item"><span className="status-count">{item.count}</span><span className="status-name">{item.status}</span></div>))}</div></div>
        <div className="dashboard-card full-width"><h3>Recent Activity</h3><div className="activity-list">{stats.recentActivity && stats.recentActivity.map((item,i) => (<div key={i} className="activity-item"><span className={'activity-action '+item.action.toLowerCase()}>{item.action}</span><span className="activity-entity">{item.entity_type}</span><span className="activity-user">{item.user_name}</span><span className="activity-time">{new Date(item.timestamp).toLocaleString()}</span></div>))}</div></div>
      </div>
    </div>
  );
}

export default Dashboard;
