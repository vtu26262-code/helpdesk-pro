import React, { useCallback, useEffect, useState } from 'react';
import Sidebar from './components/Sidebar';
import CustomerModal from './components/CustomerModal';
import TicketModal from './components/TicketModal';
import CustomerDetailModal from './components/CustomerDetailModal';
import DashboardPage from './pages/DashboardPage';
import CustomersPage from './pages/CustomersPage';
import TicketsPage from './pages/TicketsPage';
import { customerApi, dashboardApi, extractErrorMessage, ticketApi } from './services/api';

export default function App() {
  const [activePage, setActivePage] = useState('dashboard');
  const [stats, setStats] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [allCustomersForSelect, setAllCustomersForSelect] = useState([]);
  const [tickets, setTickets] = useState([]);

  const [customerSearch, setCustomerSearch] = useState('');
  const [ticketFilters, setTicketFilters] = useState({
    search: '',
    status: '',
    priority: '',
  });

  const [loadingStats, setLoadingStats] = useState(false);
  const [loadingCustomers, setLoadingCustomers] = useState(false);
  const [loadingTickets, setLoadingTickets] = useState(false);
  const [toast, setToast] = useState(null);

  // Modal state
  const [customerModalOpen, setCustomerModalOpen] = useState(false);
  const [editingCustomer, setEditingCustomer] = useState(null);
  const [customerDetail, setCustomerDetail] = useState(null);

  const [ticketModalOpen, setTicketModalOpen] = useState(false);
  const [editingTicket, setEditingTicket] = useState(null);
  const [defaultTicketCustomerId, setDefaultTicketCustomerId] = useState('');

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type });
  }, []);

  useEffect(() => {
    if (!toast) return undefined;
    const timer = setTimeout(() => setToast(null), 4000);
    return () => clearTimeout(timer);
  }, [toast]);

  const fetchStats = useCallback(async () => {
    setLoadingStats(true);
    try {
      const data = await dashboardApi.getStats();
      setStats(data);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load dashboard stats.'), 'error');
    } finally {
      setLoadingStats(false);
    }
  }, [showToast]);

  const fetchCustomers = useCallback(
    async (searchTerm = customerSearch) => {
      setLoadingCustomers(true);
      try {
        const data = await customerApi.getAll(searchTerm);
        setCustomers(data);
        if (!searchTerm.trim()) {
          setAllCustomersForSelect(data);
        }
      } catch (err) {
        showToast(extractErrorMessage(err, 'Failed to load customers.'), 'error');
      } finally {
        setLoadingCustomers(false);
      }
    },
    [customerSearch, showToast]
  );

  const fetchAllCustomersForDropdown = useCallback(async () => {
    try {
      const data = await customerApi.getAll('');
      setAllCustomersForSelect(data);
    } catch {
      // Handled by primary customer fetch
    }
  }, []);

  const fetchTickets = useCallback(
    async (filtersToUse = ticketFilters) => {
      setLoadingTickets(true);
      try {
        const data = await ticketApi.getAll(filtersToUse);
        setTickets(data);
      } catch (err) {
        showToast(extractErrorMessage(err, 'Failed to load tickets.'), 'error');
      } finally {
        setLoadingTickets(false);
      }
    },
    [ticketFilters, showToast]
  );

  const refreshAll = useCallback(async () => {
    await Promise.all([
      fetchStats(),
      fetchCustomers(customerSearch),
      fetchTickets(ticketFilters),
      fetchAllCustomersForDropdown(),
    ]);
  }, [
    fetchStats,
    fetchCustomers,
    fetchTickets,
    fetchAllCustomersForDropdown,
    customerSearch,
    ticketFilters,
  ]);

  useEffect(() => {
    void fetchStats();
    void fetchAllCustomersForDropdown();
  }, [fetchStats, fetchAllCustomersForDropdown]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchCustomers(customerSearch);
    }, 180);
    return () => clearTimeout(timer);
  }, [customerSearch, fetchCustomers]);

  useEffect(() => {
    const timer = setTimeout(() => {
      void fetchTickets(ticketFilters);
    }, 180);
    return () => clearTimeout(timer);
  }, [ticketFilters, fetchTickets]);

  // Customer handlers
  const handleOpenAddCustomer = () => {
    setEditingCustomer(null);
    setCustomerModalOpen(true);
  };

  const handleOpenEditCustomer = (customer) => {
    setEditingCustomer(customer);
    setCustomerModalOpen(true);
  };

  const handleSaveCustomer = async (payload) => {
    try {
      if (editingCustomer) {
        await customerApi.update(editingCustomer.id, payload);
        showToast(`Customer "${payload.name}" updated.`);
      } else {
        await customerApi.create(payload);
        showToast(`Customer "${payload.name}" created.`);
      }
      await refreshAll();
    } catch (err) {
      throw new Error(extractErrorMessage(err, 'Failed to save customer.'));
    }
  };

  const handleDeleteCustomer = async (customer) => {
    const confirmed = window.confirm(
      `Delete "${customer.name}"? This will also delete all support tickets belonging to this customer.`
    );
    if (!confirmed) return;

    try {
      await customerApi.remove(customer.id);
      showToast(`Customer "${customer.name}" deleted.`);
      await refreshAll();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to delete customer.'), 'error');
    }
  };

  const handleViewCustomer = async (customerId) => {
    try {
      const detail = await customerApi.getById(customerId);
      setCustomerDetail(detail);
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to load customer details.'), 'error');
    }
  };

  // Ticket handlers
  const handleOpenCreateTicket = (customerId = '') => {
    setEditingTicket(null);
    setDefaultTicketCustomerId(customerId ? String(customerId) : '');
    setTicketModalOpen(true);
  };

  const handleOpenEditTicket = (ticket) => {
    setEditingTicket(ticket);
    setDefaultTicketCustomerId('');
    setTicketModalOpen(true);
  };

  const handleSaveTicket = async (payload) => {
    try {
      if (editingTicket) {
        await ticketApi.update(editingTicket.id, payload);
        showToast(`Ticket #${editingTicket.id} updated.`);
      } else {
        const created = await ticketApi.create(payload);
        showToast(`Ticket #${created.id} created.`);
      }
      await refreshAll();
    } catch (err) {
      throw new Error(extractErrorMessage(err, 'Failed to save ticket.'));
    }
  };

  const handleQuickStatusChange = async (ticket, nextStatus) => {
    try {
      await ticketApi.update(ticket.id, { status: nextStatus });
      showToast(`Ticket #${ticket.id} marked as ${nextStatus.replace('_', ' ')}.`);
      await refreshAll();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to update ticket status.'), 'error');
    }
  };

  const handleDeleteTicket = async (ticket) => {
    const confirmed = window.confirm(`Delete ticket #${ticket.id} ("${ticket.subject}")?`);
    if (!confirmed) return;

    try {
      await ticketApi.remove(ticket.id);
      showToast(`Ticket #${ticket.id} deleted.`);
      await refreshAll();
    } catch (err) {
      showToast(extractErrorMessage(err, 'Failed to delete ticket.'), 'error');
    }
  };

  const handleFilterChange = (field, value) => {
    setTicketFilters((prev) => ({ ...prev, [field]: value }));
  };

  const handleResetFilters = () => {
    setTicketFilters({ search: '', status: '', priority: '' });
  };

  return (
    <div className="app-shell">
      <Sidebar activePage={activePage} onNavigate={setActivePage} stats={stats} />

      <main className="main-content">
        <header className="topbar">
          <div className="topbar-left">
            <span className="topbar-crumb">HelpDesk Pro</span>
            <span className="topbar-sep">/</span>
            <span className="topbar-current">
              {activePage === 'dashboard'
                ? 'Dashboard'
                : activePage === 'tickets'
                  ? 'Support Tickets'
                  : 'Customers'}
            </span>
          </div>
          <div className="topbar-right">
            <button type="button" className="btn btn-secondary btn-sm" onClick={refreshAll}>
              ↻ Refresh
            </button>
          </div>
        </header>

        {toast && (
          <div className={`toast toast--${toast.type}`} role="status">
            <span>{toast.message}</span>
            <button type="button" className="toast-close" onClick={() => setToast(null)}>
              ✕
            </button>
          </div>
        )}

        {activePage === 'dashboard' && (
          <DashboardPage
            stats={stats}
            loading={loadingStats}
            onNewCustomer={handleOpenAddCustomer}
            onNewTicket={() => handleOpenCreateTicket()}
            onOpenTickets={() => setActivePage('tickets')}
            onEditTicket={handleOpenEditTicket}
          />
        )}

        {activePage === 'customers' && (
          <CustomersPage
            customers={customers}
            search={customerSearch}
            loading={loadingCustomers}
            onSearchChange={setCustomerSearch}
            onAddCustomer={handleOpenAddCustomer}
            onEditCustomer={handleOpenEditCustomer}
            onDeleteCustomer={handleDeleteCustomer}
            onViewCustomer={handleViewCustomer}
          />
        )}

        {activePage === 'tickets' && (
          <TicketsPage
            tickets={tickets}
            filters={ticketFilters}
            loading={loadingTickets}
            onFilterChange={handleFilterChange}
            onResetFilters={handleResetFilters}
            onNewTicket={() => handleOpenCreateTicket()}
            onEditTicket={handleOpenEditTicket}
            onQuickStatusChange={handleQuickStatusChange}
            onDeleteTicket={handleDeleteTicket}
          />
        )}
      </main>

      <CustomerModal
        isOpen={customerModalOpen}
        customer={editingCustomer}
        onClose={() => setCustomerModalOpen(false)}
        onSave={handleSaveCustomer}
      />

      <TicketModal
        isOpen={ticketModalOpen}
        ticket={editingTicket}
        customers={allCustomersForSelect}
        defaultCustomerId={defaultTicketCustomerId}
        onClose={() => setTicketModalOpen(false)}
        onSave={handleSaveTicket}
      />

      <CustomerDetailModal
        customerDetail={customerDetail}
        onClose={() => setCustomerDetail(null)}
        onCreateTicketForCustomer={(cid) => {
          setCustomerDetail(null);
          handleOpenCreateTicket(cid);
        }}
      />
    </div>
  );
}
