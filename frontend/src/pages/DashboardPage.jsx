import React from 'react';
import StatCard from '../components/StatCard';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';

export default function DashboardPage({
  stats,
  loading,
  onNewCustomer,
  onNewTicket,
  onOpenTickets,
  onEditTicket,
}) {
  const recentTickets = stats?.recentTickets || [];

  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>CRM Overview</h1>
          <p className="page-subtitle">
            Monitor customer accounts, active complaints, and ticket resolution velocity.
          </p>
        </div>
        <div className="page-actions">
          <button type="button" className="btn btn-secondary" onClick={onNewCustomer}>
            + Add Customer
          </button>
          <button type="button" className="btn btn-primary" onClick={onNewTicket}>
            + Create Ticket
          </button>
        </div>
      </div>

      <div className="stats-grid">
        <StatCard
          label="Total Customers"
          value={stats?.totalCustomers}
          subtitle="Active accounts"
          accent="navy"
        />
        <StatCard
          label="Total Tickets"
          value={stats?.totalTickets}
          subtitle={`${stats?.closedTickets ?? 0} closed`}
          accent="blue"
        />
        <StatCard
          label="Open Tickets"
          value={stats?.openTickets}
          subtitle="Awaiting triage"
          accent="amber"
        />
        <StatCard
          label="In Progress"
          value={stats?.inProgressTickets}
          subtitle="Being investigated"
          accent="indigo"
        />
        <StatCard
          label="Resolved Tickets"
          value={stats?.resolvedTickets}
          subtitle="Solution delivered"
          accent="green"
        />
        <StatCard
          label="High Priority"
          value={stats?.highPriorityTickets}
          subtitle={`${stats?.urgentTickets ?? 0} urgent`}
          accent="red"
        />
      </div>

      <div className="card">
        <div className="card-header">
          <div>
            <h2>Recent Support Tickets</h2>
            <p className="card-subtitle">Latest updated complaints and service requests</p>
          </div>
          <button type="button" className="btn btn-link" onClick={onOpenTickets}>
            View all tickets →
          </button>
        </div>

        {loading && recentTickets.length === 0 ? (
          <div className="empty-state">Loading dashboard metrics...</div>
        ) : recentTickets.length === 0 ? (
          <div className="empty-state">
            No support tickets found yet. Click <strong>+ Create Ticket</strong> to log your first issue.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Ticket</th>
                  <th>Customer</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Updated</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {recentTickets.map((ticket) => (
                  <tr key={ticket.id}>
                    <td>
                      <div className="cell-title">#{ticket.id} {ticket.subject}</div>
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
                    <td>{new Date(ticket.updated_at).toLocaleDateString()}</td>
                    <td className="text-right">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onEditTicket(ticket)}
                      >
                        Manage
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
