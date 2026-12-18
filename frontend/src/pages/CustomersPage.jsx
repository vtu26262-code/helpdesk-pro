import React from 'react';

export default function CustomersPage({
  customers,
  search,
  loading,
  onSearchChange,
  onAddCustomer,
  onEditCustomer,
  onDeleteCustomer,
  onViewCustomer,
}) {
  return (
    <div className="page">
      <div className="page-header">
        <div>
          <h1>Customers</h1>
          <p className="page-subtitle">
            Manage customer organizations, contact details, and linked support history.
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={onAddCustomer}>
          + Add Customer
        </button>
      </div>

      <div className="card">
        <div className="toolbar">
          <div className="search-box">
            <input
              type="search"
              value={search}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search customers by name or email..."
              aria-label="Search customers by name or email"
            />
          </div>
          {search && (
            <button type="button" className="btn btn-secondary btn-sm" onClick={() => onSearchChange('')}>
              Clear Search
            </button>
          )}
          <div className="toolbar-meta">
            Showing <strong>{customers.length}</strong> customer{customers.length === 1 ? '' : 's'}
          </div>
        </div>

        {loading && customers.length === 0 ? (
          <div className="empty-state">Loading customers...</div>
        ) : customers.length === 0 ? (
          <div className="empty-state">
            {search
              ? `No customers matched "${search}".`
              : 'No customers yet. Click "+ Add Customer" to create one.'}
          </div>
        ) : (
          <div className="table-wrap">
            <table className="data-table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Customer Name</th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>Tickets</th>
                  <th>Joined</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {customers.map((customer) => (
                  <tr key={customer.id}>
                    <td className="mono">#{customer.id}</td>
                    <td>
                      <button
                        type="button"
                        className="link-btn"
                        onClick={() => onViewCustomer(customer.id)}
                      >
                        {customer.name}
                      </button>
                    </td>
                    <td>{customer.email}</td>
                    <td>{customer.phone || '—'}</td>
                    <td>
                      <span className="pill-count">{customer.ticket_count ?? 0}</span>
                    </td>
                    <td>{new Date(customer.created_at).toLocaleDateString()}</td>
                    <td className="text-right actions-cell">
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onViewCustomer(customer.id)}
                      >
                        View
                      </button>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => onEditCustomer(customer)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn btn-danger btn-sm"
                        onClick={() => onDeleteCustomer(customer)}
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
