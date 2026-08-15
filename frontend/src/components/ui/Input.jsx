import React, { forwardRef } from 'react';
import './ui.css';

const Input = forwardRef(({
  label,
  error,
  icon: Icon,
  className = '',
  ...props
}, ref) => (
  <div className={`input-group ${error ? 'input-error' : ''} ${className}`}>
    {label && <label className="input-label">{label}</label>}
    <div className="input-wrapper">
      {Icon && <Icon size={18} className="input-icon" />}
      <input ref={ref} className={`input-field ${Icon ? 'input-with-icon' : ''}`} {...props} />
    </div>
    {error && <span className="input-error-text">{error}</span>}
  </div>
));

Input.displayName = 'Input';
export default Input;
