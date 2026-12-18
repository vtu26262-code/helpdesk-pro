import { Request, Response } from 'express';
import { query } from '../config/database';
import { asyncHandler } from '../middleware/errorHandler';
import { DashboardStats, TicketWithCustomer } from '../types';

interface TicketAggregateRow {
  total_tickets: number;
  open_tickets: number;
  in_progress_tickets: number;
  resolved_tickets: number;
  closed_tickets: number;
  high_priority_tickets: number;
  urgent_tickets: number;
}

/**
 * GET /api/dashboard/stats
 * Returns aggregated CRM KPIs and the 5 most recently updated tickets.
 */
export const getDashboardStats = asyncHandler(async (_req: Request, res: Response): Promise<void> => {
  const [customerCountRes, ticketStatsRes, recentTicketsRes] = await Promise.all([
    query<{ total_customers: number }>('SELECT COUNT(*)::int AS total_customers FROM customers'),
    query<TicketAggregateRow>(`
      SELECT
        COUNT(*)::int AS total_tickets,
        COUNT(*) FILTER (WHERE status = 'OPEN')::int AS open_tickets,
        COUNT(*) FILTER (WHERE status = 'IN_PROGRESS')::int AS in_progress_tickets,
        COUNT(*) FILTER (WHERE status = 'RESOLVED')::int AS resolved_tickets,
        COUNT(*) FILTER (WHERE status = 'CLOSED')::int AS closed_tickets,
        COUNT(*) FILTER (WHERE priority IN ('HIGH', 'URGENT'))::int AS high_priority_tickets,
        COUNT(*) FILTER (WHERE priority = 'URGENT')::int AS urgent_tickets
      FROM tickets
    `),
    query<TicketWithCustomer>(`
      SELECT
        t.id,
        t.customer_id,
        t.subject,
        t.description,
        t.status,
        t.priority,
        t.created_at,
        t.updated_at,
        c.name AS customer_name,
        c.email AS customer_email
      FROM tickets t
      INNER JOIN customers c ON c.id = t.customer_id
      ORDER BY t.updated_at DESC, t.id DESC
      LIMIT 5
    `),
  ]);

  const row = ticketStatsRes.rows[0];
  const stats: DashboardStats = {
    totalCustomers: customerCountRes.rows[0]?.total_customers ?? 0,
    totalTickets: row?.total_tickets ?? 0,
    openTickets: row?.open_tickets ?? 0,
    inProgressTickets: row?.in_progress_tickets ?? 0,
    resolvedTickets: row?.resolved_tickets ?? 0,
    closedTickets: row?.closed_tickets ?? 0,
    highPriorityTickets: row?.high_priority_tickets ?? 0,
    urgentTickets: row?.urgent_tickets ?? 0,
  };

  res.status(200).json({
    success: true,
    data: {
      ...stats,
      recentTickets: recentTicketsRes.rows,
    },
  });
});
