import React from 'react';

const NAV_ITEMS = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'tickets', label: 'Support Tickets', icon: '🎫' },
  { id: 'customers', label: 'Customers', icon: '👥' },
];

export default function Sidebar({ activePage, onNavigate, stats }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <div className="brand-logo">HP</div>
        <div>
          <div className="brand-title">HelpDesk Pro</div>
          <div className="brand-subtitle">Customer Support CRM</div>
        </div>
      </div>

      <nav className="sidebar-nav" aria-label="Main navigation">
        {NAV_ITEMS.map((item) => {
          const isActive = activePage === item.id;
          return (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${isActive ? 'active' : ''}`}
              onClick={() => onNavigate(item.id)}
            >
              <span className="nav-icon" aria-hidden="true">
                {item.icon}
              </span>
              <span className="nav-label">{item.label}</span>
              {item.id === 'tickets' && typeof stats?.openTickets === 'number' && (
                <span className="nav-badge">{stats.openTickets}</span>
              )}
              {item.id === 'customers' && typeof stats?.totalCustomers === 'number' && (
                <span className="nav-badge">{stats.totalCustomers}</span>
              )}
            </button>
          );
        })}
      </nav>

      <div className="sidebar-footer">
        <div className="sidebar-status-dot" />
        <div>
          <div className="sidebar-footer-title">API Connected</div>
          <div className="sidebar-footer-sub">PostgreSQL CRM</div>
        </div>
      </div>
    </aside>
  );
}
