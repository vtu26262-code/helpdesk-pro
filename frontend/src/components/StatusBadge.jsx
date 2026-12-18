import React from 'react';

const STATUS_LABELS = {
  OPEN: 'Open',
  IN_PROGRESS: 'In Progress',
  RESOLVED: 'Resolved',
  CLOSED: 'Closed',
};

export default function StatusBadge({ status }) {
  const key = (status || 'OPEN').toUpperCase();
  return (
    <span className={`badge badge-status badge-status--${key.toLowerCase()}`}>
      {STATUS_LABELS[key] || key}
    </span>
  );
}
