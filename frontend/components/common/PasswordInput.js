import React, { useState } from 'react';

export default function PasswordInput({ value, onChange, name = 'password', className = 'form-control', autoComplete = 'current-password' }) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="input-group">
      <input
        type={visible ? 'text' : 'password'}
        name={name}
        className={className}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        required
      />
      <button
        type="button"
        className="btn btn-outline-secondary"
        onClick={() => setVisible(current => !current)}
        aria-pressed={visible}
        aria-label={visible ? 'Hide password' : 'Show password'}
        title={visible ? 'Hide password' : 'Show password'}
      >
        <span aria-hidden="true">{visible ? '◉' : '◌'}</span> {visible ? 'Hide' : 'Show'}
      </button>
    </div>
  );
}
