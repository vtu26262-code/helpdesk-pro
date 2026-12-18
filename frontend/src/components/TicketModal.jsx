import React, { useEffect, useState } from 'react';

const STATUS_OPTIONS = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
const PRIORITY_OPTIONS = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'];

export default function TicketModal({ isOpen, ticket, customers, defaultCustomerId, onClose, onSave }) {
  const [customerId, setCustomerId] = useState('');
  const [subject, setSubject] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState('OPEN');
  const [priority, setPriority] = useState('MEDIUM');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (ticket) {
      setCustomerId(String(ticket.customer_id));
      setSubject(ticket.subject || '');
      setDescription(ticket.description || '');
      setStatus(ticket.status || 'OPEN');
      setPriority(ticket.priority || 'MEDIUM');
    } else {
      const initialCustomer = defaultCustomerId || (customers[0]?.id ? String(customers[0].id) : '');
      setCustomerId(initialCustomer);
      setSubject('');
      setDescription('');
      setStatus('OPEN');
      setPriority('MEDIUM');
    }
    setError('');
  }, [ticket, customers, defaultCustomerId, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!customerId) {
      setError('Please select a customer.');
      return;
    }
    if (!subject.trim() || !description.trim()) {
      setError('Subject and description are required.');
      return;
    }

    setSubmitting(true);
    setError('');
    try {
      await onSave({
        customer_id: Number(customerId),
        subject: subject.trim(),
        description: description.trim(),
        status,
        priority,
      });
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save ticket.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true">
      <div className="modal-card modal-card--wide">
        <div className="modal-header">
          <h3>{ticket ? `Edit Ticket #${ticket.id}` : 'Create Support Ticket'}</h3>
          <button type="button" className="btn-icon" onClick={onClose} aria-label="Close modal">
            ✕
          </button>
        </div>

        <form onSubmit={handleSubmit} className="modal-form">
          {error && <div className="alert alert-error">{error}</div>}

          <div className="form-group">
            <label htmlFor="ticket-customer">Customer *</label>
            <select
              id="ticket-customer"
              value={customerId}
              onChange={(e) => setCustomerId(e.target.value)}
              required
            >
              <option value="" disabled>
                Select a customer...
              </option>
              {customers.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name} ({c.email})
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label htmlFor="ticket-subject">Subject *</label>
            <input
              id="ticket-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="e.g., Unable to export billing CSV"
              required
              maxLength={255}
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label htmlFor="ticket-status">Status</label>
              <select id="ticket-status" value={status} onChange={(e) => setStatus(e.target.value)}>
                {STATUS_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt.replace('_', ' ')}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="ticket-priority">Priority</label>
              <select id="ticket-priority" value={priority} onChange={(e) => setPriority(e.target.value)}>
                {PRIORITY_OPTIONS.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="form-group">
            <label htmlFor="ticket-description">Description *</label>
            <textarea
              id="ticket-description"
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the customer issue, steps to reproduce, and impact..."
              required
            />
          </div>

          <div className="modal-actions">
            <button type="button" className="btn btn-secondary" onClick={onClose} disabled={submitting}>
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || customers.length === 0}
            >
              {submitting ? 'Saving...' : ticket ? 'Update Ticket' : 'Create Ticket'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
