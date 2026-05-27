import React, { useState, useEffect, useRef, useCallback } from 'react';

const VOICE_FIELDS = [
  { key: 'serial_number', label: 'Serial Number', commands: ['serial number', 'serial'] },
  { key: 'device_name', label: 'Device Name', commands: ['device name', 'device', 'name'] },
  { key: 'model', label: 'Model', commands: ['model', 'model number'] },
  { key: 'manufacturer', label: 'Manufacturer', commands: ['manufacturer', 'vendor'] },
  { key: 'delivery_date', label: 'Delivery Date', commands: ['delivery date', 'delivered'] },
  { key: 'received_date', label: 'Received Date', commands: ['received date', 'received'] },
  { key: 'installation_date', label: 'Installation Date', commands: ['installation date', 'installed'] },
  { key: 'site_name', label: 'Site Name', commands: ['site name', 'site'] },
  { key: 'project_name', label: 'Project Name', commands: ['project name', 'project'] },
  { key: 'po_number', label: 'PO Number', commands: ['po number', 'purchase order', 'p.o.'] },
  { key: 'ip_address', label: 'IP Address', commands: ['ip address', 'ip'] },
  { key: 'installer', label: 'Installer', commands: ['installer', 'installed by'] },
  { key: 'location_detail', label: 'Location', commands: ['location', 'rack', 'panel'] },
];

function VoiceInput({ onData, onClose }) {
  const [isListening, setIsListening] = useState(false);
  const [currentField, setCurrentField] = useState(null);
  const [transcript, setTranscript] = useState('');
  const [collectedData, setCollectedData] = useState({});
  const [history, setHistory] = useState([]);
  const [error, setError] = useState('');
  const [mode, setMode] = useState('command');
  const recognitionRef = useRef(null);
  const isSupported = 'webkitSpeechRecognition' in window || 'SpeechRecognition' in window;

  const processVoiceInput = useCallback((text) => {
    if (mode === 'dictation' && currentField) {
      const value = formatValue(currentField, text);
      setCollectedData(prev => ({ ...prev, [currentField]: value }));
      setHistory(prev => [...prev, { field: currentField, value, raw: text }]);
      setCurrentField(null);
      setMode('command');
      return;
    }
    for (const field of VOICE_FIELDS) {
      for (const command of field.commands) {
        if (text.startsWith(command)) {
          const value = text.substring(command.length).trim();
          if (value) {
            const fv = formatValue(field.key, value);
            setCollectedData(prev => ({ ...prev, [field.key]: fv }));
            setHistory(prev => [...prev, { field: field.key, value: fv, raw: text }]);
          } else {
            setCurrentField(field.key);
            setMode('dictation');
          }
          return;
        }
      }
    }
    if (text.includes('done') || text.includes('save')) { handleSave(); return; }
    if (text.includes('clear')) { setCollectedData({}); setHistory([]); return; }
    setHistory(prev => [...prev, { field: 'unknown', value: text, raw: text }]);
  }, [mode, currentField]);

  const startListening = useCallback(() => {
    if (!isSupported) { setError('Speech recognition not supported. Use Chrome or Edge.'); return; }
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
    const recognition = new SR();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    recognition.onstart = () => { setIsListening(true); setError(''); };
    recognition.onresult = (event) => {
      let final = '', interim = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) final += event.results[i][0].transcript;
        else interim += event.results[i][0].transcript;
      }
      setTranscript(interim || final);
      if (final) processVoiceInput(final.trim().toLowerCase());
    };
    recognition.onerror = (e) => { if (e.error !== 'aborted') setError('Error: ' + e.error); setIsListening(false); };
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    recognition.start();
  }, [isSupported, processVoiceInput]);

  const stopListening = () => { if (recognitionRef.current) recognitionRef.current.stop(); setIsListening(false); };
  const handleSave = () => { if (Object.keys(collectedData).length > 0) onData(collectedData); };
  useEffect(() => () => { if (recognitionRef.current) recognitionRef.current.stop(); }, []);

  return (
    <div className="voice-modal-overlay" onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div className="voice-modal">
        <div className="voice-modal-header"><h2>Voice Input</h2><button className="close-btn" onClick={onClose}>X</button></div>
        <div className="voice-instructions">
          <p><strong>Say a field name followed by the value:</strong></p>
          <div className="voice-examples">
            <span className="example">"Serial number AB-2024-001"</span>
            <span className="example">"Model CompactLogix 5380"</span>
            <span className="example">"PO number PO-2024-00123"</span>
            <span className="example">"Site name Houston Plant"</span>
            <span className="example">"Delivery date March 15 2024"</span>
            <span className="example">"Device name PLC-MAIN-001"</span>
            <span className="example">"Project name Plant Automation"</span>
            <span className="example">"Installation date April 1 2024"</span>
          </div>
          <p className="voice-tip">Say "done" to save or "clear" to reset.</p>
        </div>
        {error && <div className="voice-error">{error}</div>}
        <div className="voice-status">
          {isListening ? <div className="listening-indicator"><div className="pulse-ring"></div><span>{currentField ? 'Listening for '+VOICE_FIELDS.find(f=>f.key===currentField)?.label+'...' : 'Listening for command...'}</span></div>
           : <span className="not-listening">Click Start to begin</span>}
        </div>
        {transcript && <div className="voice-transcript"><span className="transcript-label">Hearing:</span> <span className="transcript-text">{transcript}</span></div>}
        <div className="voice-controls">
          {!isListening ? <button className="btn btn-voice-start" onClick={startListening} disabled={!isSupported}>Start Listening</button>
           : <button className="btn btn-voice-stop" onClick={stopListening}>Stop</button>}
        </div>
        {history.length > 0 && <div className="voice-history"><h3>Captured Data</h3><div className="captured-list">{history.map((entry,i)=>(<div key={i} className={'captured-item'+(entry.field==='unknown'?' unknown':'')}><span className="captured-field">{VOICE_FIELDS.find(f=>f.key===entry.field)?.label||'Unrecognized'}</span><span className="captured-value">{entry.value}</span></div>))}</div></div>}
        <div className="voice-modal-footer">
          <button className="btn btn-secondary" onClick={onClose}>Cancel</button>
          <button className="btn btn-primary" onClick={handleSave} disabled={Object.keys(collectedData).length===0}>Apply {Object.keys(collectedData).length} Fields</button>
        </div>
      </div>
    </div>
  );
}

function formatValue(field, value) {
  if (field.includes('date')) {
    const m = value.match(/(\w+)\s+(\d{1,2})(?:st|nd|rd|th)?\s*,?\s*(\d{4})?/);
    if (m) {
      const months = {january:'01',february:'02',march:'03',april:'04',may:'05',june:'06',july:'07',august:'08',september:'09',october:'10',november:'11',december:'12'};
      const mon = months[m[1].toLowerCase()]||'01';
      return (m[3]||new Date().getFullYear())+'-'+mon+'-'+m[2].padStart(2,'0');
    }
  }
  if (field === 'serial_number' || field === 'po_number') return value.toUpperCase().replace(/\s+/g, '-');
  if (field === 'ip_address') return value.replace(/\s+/g,'').replace(/dot/g,'.').replace(/point/g,'.');
  return value;
}

export default VoiceInput;
