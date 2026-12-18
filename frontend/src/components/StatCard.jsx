import React from 'react';

export default function StatCard({ label, value, subtitle, accent = 'blue' }) {
  return (
    <div className={`stat-card stat-card--${accent}`}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value ?? 0}</div>
      {subtitle && <div className="stat-subtitle">{subtitle}</div>}
    </div>
  );
}
