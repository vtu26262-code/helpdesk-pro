import React from 'react';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';

const STATUS_OPTIONS = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
const PRIORITY_OPTIONS = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

export default function TicketsPage({
  tickets,
  filters,
  loading,
  onFilterChange,
  onResetFilters,
  onNewTicket,
  onEditTicket,
  onQuickStatusChange,
  onDeleteTicket,
}) {
  const hasFilters = Boolean(filters.search || filters.status || filters.priority);

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Support Tickets</h1>
          <p className="page-subtitle">
            Track complaints, prioritize escalations, and update ticket resolution states.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={onNewTicket}>
          + Create Ticket
        </button>
      </div>

      <div className="card">
        <div className="toolbar toolbar--wrap">
          <div className="search-box">
            <input
              type="search"
              value={filters.search}
              onChange={(e) => onFilterChange('search', e.target.value)}
              placeholder="Search tickets by subject..."
              aria-label="Search tickets by subject"
            />
          </div>

          <select
            className="filter-select"
            value={filters.status}
            onChange={(e) => onFilterChange('status', e.target.value)}
            aria-label="Filter by status"
          >
            <option value="">All Statuses</option>
            {STATUS_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt.replace('_', ' ')}
              </option>
            ))}
          </select>

          <select
            className="filter-select"
            value={filters.priority}
            onChange={(e) => onFilterChange('priority', e.target.value)}
            aria-label="Filter by priority"
          >
            <option value="">All Priorities</option>
            {PRIORITY_OPTIONS.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
          </select>

          {hasFilters && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={onResetFilters}>
              Reset Filters
            </button>
          )}

          <div className="toolbar-meta">
            Showing <strong>{tickets.length}</strong> ticket{tickets.length === 1 ? '' : 's'}
          </div>
        </div>

        {loading && tickets.length === 0 ? (
          <div className="empty-state">Loading tickets...</div>
        ) : tickets.length === 0 ? (
          <div className="empty-state">
            {hasFilters
              ? 'No tickets match your current search or filter criteria.'
              : 'No support tickets yet. Click "+ Create Ticket" to open one.'}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Subject & Description</th>
                  <th>Customer</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Quick Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {tickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td className="mono">#{ticket.id}</td>
                    <td>
                      <div className="cell-title">{ticket.subject}</div>
                      <div className="cell-sub">{ticket.description}</div>
                    </td>
                    <td>
                      <div className="cell-title">{ticket.customer_name}</div>
                      <div className="cell-sub">{ticket.customer_email}</div>
                    </td>
                    <td>
                      <StatusBadge status={ticket.status} />
                    </td>
                    <td>
                      <PriorityBadge priority={ticket.priority} />
                    </td>
                    <td>
                      <select
                        className="inline-select"
                        value={ticket.status}
                        onChange={(e) => onQuickStatusChange(ticket, e.target.value)}
                        aria-label={`Change status for ticket ${ticket.id}`}
                      >
                        {STATUS_OPTIONS.map((opt) => (
                          <option key={opt} value={opt}>
                            {opt.replace('_', ' ')}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="text-right actions-cell">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onEditTicket(ticket)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => onDeleteTicket(ticket)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
