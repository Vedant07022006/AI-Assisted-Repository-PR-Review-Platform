import React from 'react';
import './ui.css';

export function Skeleton({ width, height, circle = false, className = '' }) {
  return (
    <div
      className={`skeleton ${circle ? 'skeleton-circle' : ''} ${className}`}
      style={{ width: width || '100%', height: height || '16px' }}
    />
  );
}

export function SkeletonCard() {
  return (
    <div className="card card-padded">
      <Skeleton height="20px" width="60%" />
      <div style={{ marginTop: 12 }}><Skeleton height="14px" width="80%" /></div>
      <div style={{ marginTop: 8 }}><Skeleton height="14px" width="40%" /></div>
      <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
        <Skeleton height="28px" width="80px" />
        <Skeleton height="28px" width="60px" />
      </div>
    </div>
  );
}

export function SkeletonList({ rows = 5 }) {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="card card-padded" style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <Skeleton circle width="36px" height="36px" />
          <div style={{ flex: 1 }}>
            <Skeleton height="16px" width="50%" />
            <div style={{ marginTop: 6 }}><Skeleton height="12px" width="30%" /></div>
          </div>
        </div>
      ))}
    </div>
  );
}
