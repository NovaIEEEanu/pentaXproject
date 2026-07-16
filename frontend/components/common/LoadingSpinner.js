import React from 'react';
export default function LoadingSpinner({ size = 'md' }) {
  const classes = `spinner-border text-primary ${size === 'sm' ? 'spinner-border-sm' : ''}`;
  return <div className={classes} role="status"><span className="visually-hidden">Loading...</span></div>
}
