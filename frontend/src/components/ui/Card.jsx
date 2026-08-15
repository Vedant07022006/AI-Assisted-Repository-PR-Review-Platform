import React from 'react';
import './ui.css';

export default function Card({ children, className = '', hover = false, padding = true, ...props }) {
  const classes = ['card', hover && 'card-hover', padding && 'card-padded', className].filter(Boolean).join(' ');
  return <div className={classes} {...props}>{children}</div>;
}

export function CardHeader({ children, className = '' }) {
  return <div className={`card-header ${className}`}>{children}</div>;
}

export function CardTitle({ children, className = '' }) {
  return <h3 className={`card-title ${className}`}>{children}</h3>;
}

export function CardContent({ children, className = '' }) {
  return <div className={`card-content ${className}`}>{children}</div>;
}
