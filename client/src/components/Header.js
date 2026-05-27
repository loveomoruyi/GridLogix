import React from 'react';

function Header({ currentView, setCurrentView, darkMode, setDarkMode, onVoiceClick }) {
  return (
    <header className="header">
      <div className="header-left">
        <div className="logo">
          <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
            <rect width="32" height="32" rx="6" fill="#00d4aa"/>
            <path d="M8 8h6v6H8zM18 8h6v6h-6zM8 18h6v6H8zM18 18h6v6h-6z" fill="#1a1a2e" opacity="0.9"/>
            <path d="M14 14h4v4h-4z" fill="#fff"/>
          </svg>
          <h1>GridLogix</h1>
          <span className="version-badge">v1.0</span>
        </div>
      </div>
      <nav className="nav-tabs">
        {[['dashboard','Dashboard'],['devices','Devices'],['add-device','Add Device'],['audit','Audit Log']].map(([key,label]) => (
          <button key={key} className={`nav-tab ${currentView===key?'active':''}`} onClick={() => setCurrentView(key)}>{label}</button>
        ))}
      </nav>
      <div className="header-right">
        <button className="voice-btn" onClick={onVoiceClick} title="Voice Input">&#127908;</button>
        <button className="theme-btn" onClick={() => setDarkMode(!darkMode)}>{darkMode ? '\u2600\uFE0F' : '\u{1F319}'}</button>
      </div>
    </header>
  );
}

export default Header;
