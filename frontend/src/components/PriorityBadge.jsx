import React from 'react';

const PRIORITY_LABELS = {
  LOW: 'Low',
  MEDIUM: 'Medium',
  HIGH: 'High',
  URGENT: 'Urgent',
};

export default function PriorityBadge({ priority }) {
  const key = (priority || 'MEDIUM').toUpperCase();
  return (
    <span className={`badge badge-priority badge-priority--${key.toLowerCase()}`}>
      <span className="priority-dot" aria-hidden="true" />
      {PRIORITY_LABELS[key] || key}
    </span>
  );
}
