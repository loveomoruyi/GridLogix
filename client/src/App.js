import React, { useState, useEffect, useCallback } from 'react';
import Header from './components/Header';
import Dashboard from './components/Dashboard';
import DeviceList from './components/DeviceList';
import DeviceForm from './components/DeviceForm';
import AuditLog from './components/AuditLog';
import VoiceInput from './components/VoiceInput';
import { api } from './services/api';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [devices, setDevices] = useState([]);
  const [stats, setStats] = useState(null);
  const [editingDevice, setEditingDevice] = useState(null);
  const [showVoiceModal, setShowVoiceModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({});
  const [darkMode, setDarkMode] = useState(true);

  const fetchDevices = useCallback(async () => {
    try {
      setLoading(true);
      const params = { ...filters };
      if (searchTerm) params.search = searchTerm;
      const data = await api.getDevices(params);
      setDevices(data.devices || []);
    } catch (err) { console.error('Failed to fetch devices:', err); }
    finally { setLoading(false); }
  }, [filters, searchTerm]);

  const fetchStats = useCallback(async () => {
    try { const data = await api.getStats(); setStats(data); }
    catch (err) { console.error('Failed to fetch stats:', err); }
  }, []);

  useEffect(() => { fetchDevices(); fetchStats(); }, [fetchDevices, fetchStats]);

  const handleCreateDevice = async (deviceData) => {
    try { await api.createDevice(deviceData); fetchDevices(); fetchStats(); setCurrentView('devices'); }
    catch (err) { alert('Error: ' + err.message); }
  };

  const handleUpdateDevice = async (id, deviceData) => {
    try { await api.updateDevice(id, deviceData); fetchDevices(); fetchStats(); setEditingDevice(null); setCurrentView('devices'); }
    catch (err) { alert('Error: ' + err.message); }
  };

  const handleDeleteDevice = async (id) => {
    if (!window.confirm('Delete this device? This will be logged.')) return;
    try { await api.deleteDevice(id); fetchDevices(); fetchStats(); }
    catch (err) { console.error(err); }
  };

  const handleVoiceData = (voiceData) => {
    setEditingDevice(prev => ({ ...prev, ...voiceData }));
    setShowVoiceModal(false);
    if (currentView !== 'add-device') setCurrentView('add-device');
  };

  return (
    <div className={`app ${darkMode ? 'dark' : 'light'}`}>
      <Header currentView={currentView} setCurrentView={setCurrentView} darkMode={darkMode} setDarkMode={setDarkMode} onVoiceClick={() => setShowVoiceModal(true)} />
      <main className="main-content">
        {currentView === 'dashboard' && <Dashboard stats={stats} onNavigate={setCurrentView} />}
        {currentView === 'devices' && <DeviceList devices={devices} loading={loading} searchTerm={searchTerm} setSearchTerm={setSearchTerm} filters={filters} setFilters={setFilters} onEdit={(d) => { setEditingDevice(d); setCurrentView('add-device'); }} onDelete={handleDeleteDevice} onExport={(f) => window.open('/api/export/'+f+'?'+new URLSearchParams(filters))} onAdd={() => { setEditingDevice(null); setCurrentView('add-device'); }} />}
        {currentView === 'add-device' && <DeviceForm device={editingDevice} onSubmit={editingDevice?.id ? (data) => handleUpdateDevice(editingDevice.id, data) : handleCreateDevice} onCancel={() => { setEditingDevice(null); setCurrentView('devices'); }} onVoiceInput={() => setShowVoiceModal(true)} />}
        {currentView === 'audit' && <AuditLog />}
      </main>
      {showVoiceModal && <VoiceInput onData={handleVoiceData} onClose={() => setShowVoiceModal(false)} />}
    </div>
  );
}

export default App;
