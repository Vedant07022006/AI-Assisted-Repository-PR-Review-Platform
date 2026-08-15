import React from 'react';
import './ui.css';

export default function Toggle({ checked, onChange, label, description, disabled = false }) {
  return (
    <label className={`toggle-wrapper ${disabled ? 'toggle-disabled' : ''}`}>
      <div className="toggle-text">
        {label && <span className="toggle-label">{label}</span>}
        {description && <span className="toggle-description">{description}</span>}
      </div>
      <div className={`toggle-track ${checked ? 'toggle-checked' : ''}`} onClick={() => !disabled && onChange(!checked)}>
        <div className="toggle-thumb" />
      </div>
    </label>
  );
}
