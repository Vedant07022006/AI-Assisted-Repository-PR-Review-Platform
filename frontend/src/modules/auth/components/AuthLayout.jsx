import React from 'react';
import { Sparkles } from 'lucide-react';
import './auth.css';

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="auth-layout">
      <div className="auth-form-side">
        <div className="auth-form-container">
          <div className="auth-brand">
            <div className="auth-brand-icon"><Sparkles size={22} /></div>
            <span className="auth-brand-text">LUMINA</span>
          </div>
          {title && <h1 className="auth-title">{title}</h1>}
          {subtitle && <p className="auth-subtitle">{subtitle}</p>}
          {children}
        </div>
      </div>
      <div className="auth-illustration-side">
        <div className="auth-illustration-content">
          <div className="auth-illustration-glow" />
          <div className="auth-illustration-text">
            <h2>AI-Powered<br />Code Reviews</h2>
            <p>Get intelligent, automated pull request reviews with actionable insights for your team.</p>
          </div>
          <div className="auth-illustration-grid">
            {Array.from({ length: 12 }).map((_, i) => (
              <div key={i} className="auth-grid-dot" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
