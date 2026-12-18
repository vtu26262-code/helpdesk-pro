import React from 'react';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';

export default function CustomerDetailModal({ customerDetail, onClose, onCreateTicketForCustomer }) {
  if (!customerDetail) return null;

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card modal-card--wide">
        <div className="modal-header">
          <h3>Customer Profile: {customerDetail.name}</h3>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close modal">
            ✕
          </button>
        </div>

        <div className="detail-grid">
          <div>
            <div className="detail-label">Email</div>
            <div className="detail-value">{customerDetail.email}</div>
          </div>
          <div>
            <div className="detail-label">Phone</div>
            <div className="detail-value">{customerDetail.phone || '—'}</div>
          </div>
          <div>
            <div className="detail-label">Customer ID</div>
            <div className="detail-value">#{customerDetail.id}</div>
          </div>
          <div>
            <div className="detail-label">Created</div>
            <div className="detail-value">
              {new Date(customerDetail.created_at).toLocaleDateString()}
            </div>
          </div>
        </div>

        <div className="detail-section-header">
          <h4>Associated Tickets ({customerDetail.tickets?.length || 0})</h4>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={() => onCreateTicketForCustomer(customerDetail.id)}
          >
            + New Ticket for Customer
          </button>
        </div>

        {!customerDetail.tickets || customerDetail.tickets.length === 0 ? (
          <div className="empty-state empty-state--compact">
            No support tickets recorded for this customer yet.
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Subject</th>
                  <th>Status</th>
                  <th>Priority</th>
                  <th>Updated</th>
                </tr>
              </thead>
              <tbody>
                {customerDetail.tickets.map((t) => (
                  <tr key={t.id}>
                    <td>#{t.id}</td>
                    <td>{t.subject}</td>
                    <td>
                      <StatusBadge status={t.status} />
                    </td>
                    <td>
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td>{new Date(t.updated_at).toLocaleDateString()}</td>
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
