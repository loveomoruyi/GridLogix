import React, { useState, useEffect } from 'react';

const DEVICE_TYPES = ['PLC','HMI','RTU','DCS','SCADA Server','Safety Controller','VFD','I/O Module','Network Switch','Firewall','Router','SD-WAN','UPS','PDU','Server','Workstation','Wireless AP','IP Camera','Industrial Gateway','Historian','Panel PC','Media Converter','Terminal Server','Other'];

const INIT = { device_name:'', device_type:'Other', serial_number:'', model:'', manufacturer:'', ip_address:'', mac_address:'', firmware_version:'', project_name:'', site_name:'', location_detail:'', installation_date:'', installer:'', uninstaller:'', removal_date:'', warranty_start:'', warranty_end:'', rma_link:'', po_number:'', received_date:'', delivery_date:'', status:'Active', criticality:'Medium', notes:'' };

function DeviceForm({ device, onSubmit, onCancel, onVoiceInput }) {
  const [form, setForm] = useState(INIT);
  const [errors, setErrors] = useState({});

  useEffect(() => { if (device) setForm({ ...INIT, ...device }); }, [device]);

  const handleChange = (e) => { const {name,value} = e.target; setForm(p=>({...p,[name]:value})); if(errors[name]) setErrors(p=>({...p,[name]:null})); };
  const validate = () => { const e={}; if(!form.device_name.trim()) e.device_name='Required'; setErrors(e); return Object.keys(e).length===0; };
  const handleSubmit = (e) => { e.preventDefault(); if(validate()) onSubmit(form); };

  return (
    <div className="device-form-page">
      <div className="page-header">
        <h2>{device?.id ? 'Edit Device' : 'Add New Device'}</h2>
        <div className="header-actions"><button className="btn btn-voice" onClick={onVoiceInput}>&#127908; Voice Input</button></div>
      </div>
      <form className="device-form" onSubmit={handleSubmit}>
        <fieldset className="form-section"><legend>Basic Information</legend>
          <div className="form-grid">
            <div className={'form-group'+(errors.device_name?' error':'')}><label>Device Name *</label><input name="device_name" value={form.device_name} onChange={handleChange} placeholder="e.g., PLC-MAIN-001"/>{errors.device_name&&<span className="error-msg">{errors.device_name}</span>}</div>
            <div className="form-group"><label>Device Type</label><select name="device_type" value={form.device_type} onChange={handleChange}>{DEVICE_TYPES.map(t=><option key={t} value={t}>{t}</option>)}</select></div>
            <div className="form-group"><label>Serial Number</label><input name="serial_number" value={form.serial_number} onChange={handleChange} placeholder="e.g., AB-2024-PLC-0001" className="mono-input"/></div>
            <div className="form-group"><label>Model</label><input name="model" value={form.model} onChange={handleChange} placeholder="e.g., CompactLogix 5380"/></div>
            <div className="form-group"><label>Manufacturer</label><input name="manufacturer" value={form.manufacturer} onChange={handleChange} placeholder="e.g., Allen-Bradley"/></div>
            <div className="form-group"><label>PO Number</label><input name="po_number" value={form.po_number} onChange={handleChange} placeholder="e.g., PO-2024-00123" className="mono-input"/></div>
          </div>
        </fieldset>
        <fieldset className="form-section"><legend>Network Information</legend>
          <div className="form-grid">
            <div className="form-group"><label>IP Address</label><input name="ip_address" value={form.ip_address} onChange={handleChange} placeholder="192.168.1.10" className="mono-input"/></div>
            <div className="form-group"><label>MAC Address</label><input name="mac_address" value={form.mac_address} onChange={handleChange} placeholder="00:1D:9C:C8:01:A1" className="mono-input"/></div>
            <div className="form-group"><label>Firmware Version</label><input name="firmware_version" value={form.firmware_version} onChange={handleChange} placeholder="v32.011"/></div>
          </div>
        </fieldset>
        <fieldset className="form-section"><legend>Location & Project</legend>
          <div className="form-grid">
            <div className="form-group"><label>Project Name</label><input name="project_name" value={form.project_name} onChange={handleChange} placeholder="Plant Automation Phase 2"/></div>
            <div className="form-group"><label>Site Name</label><input name="site_name" value={form.site_name} onChange={handleChange} placeholder="Houston Manufacturing"/></div>
            <div className="form-group"><label>Location Detail</label><input name="location_detail" value={form.location_detail} onChange={handleChange} placeholder="Panel A - Rack 1"/></div>
          </div>
        </fieldset>
        <fieldset className="form-section"><legend>Dates & Personnel</legend>
          <div className="form-grid">
            <div className="form-group"><label>Delivery Date</label><input type="date" name="delivery_date" value={form.delivery_date} onChange={handleChange}/></div>
            <div className="form-group"><label>Received Date</label><input type="date" name="received_date" value={form.received_date} onChange={handleChange}/></div>
            <div className="form-group"><label>Installation Date</label><input type="date" name="installation_date" value={form.installation_date} onChange={handleChange}/></div>
            <div className="form-group"><label>Installer</label><input name="installer" value={form.installer} onChange={handleChange} placeholder="John Martinez"/></div>
            <div className="form-group"><label>Uninstaller</label><input name="uninstaller" value={form.uninstaller} onChange={handleChange}/></div>
            <div className="form-group"><label>Removal Date</label><input type="date" name="removal_date" value={form.removal_date} onChange={handleChange}/></div>
          </div>
        </fieldset>
        <fieldset className="form-section"><legend>Warranty & RMA</legend>
          <div className="form-grid">
            <div className="form-group"><label>Warranty Start</label><input type="date" name="warranty_start" value={form.warranty_start} onChange={handleChange}/></div>
            <div className="form-group"><label>Warranty End</label><input type="date" name="warranty_end" value={form.warranty_end} onChange={handleChange}/></div>
            <div className="form-group"><label>RMA Link</label><input name="rma_link" value={form.rma_link} onChange={handleChange} type="url" placeholder="https://support.vendor.com/rma"/></div>
          </div>
        </fieldset>
        <fieldset className="form-section"><legend>Status & Notes</legend>
          <div className="form-grid">
            <div className="form-group"><label>Status</label><select name="status" value={form.status} onChange={handleChange}><option value="Active">Active</option><option value="Inactive">Inactive</option><option value="Maintenance">Maintenance</option><option value="RMA">RMA</option><option value="Decommissioned">Decommissioned</option><option value="In Storage">In Storage</option></select></div>
            <div className="form-group"><label>Criticality</label><select name="criticality" value={form.criticality} onChange={handleChange}><option value="Critical">Critical</option><option value="High">High</option><option value="Medium">Medium</option><option value="Low">Low</option></select></div>
            <div className="form-group full-width"><label>Notes</label><textarea name="notes" value={form.notes} onChange={handleChange} rows="3" placeholder="Additional notes..."/></div>
          </div>
        </fieldset>
        <div className="form-actions">
          <button type="button" className="btn btn-secondary" onClick={onCancel}>Cancel</button>
          <button type="submit" className="btn btn-primary">{device?.id ? 'Update Device' : 'Add Device'}</button>
        </div>
      </form>
    </div>
  );
}

export default DeviceForm;
