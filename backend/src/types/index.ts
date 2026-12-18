export const TICKET_STATUSES = ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'] as const;
export type TicketStatus = (typeof TICKET_STATUSES)[number];

export const TICKET_PRIORITIES = ['LOW', 'MEDIUM', 'HIGH', 'URGENT'] as const;
export type TicketPriority = (typeof TICKET_PRIORITIES)[number];

export interface Customer {
  id: number;
  name: string;
  email: string;
  phone: string;
  created_at: Date;
}

export interface CreateCustomerDTO {
  name: string;
  email: string;
  phone?: string;
}

export interface UpdateCustomerDTO {
  name?: string;
  email?: string;
  phone?: string;
}

export interface Ticket {
  id: number;
  customer_id: number;
  subject: string;
  description: string;
  status: TicketStatus;
  priority: TicketPriority;
  created_at: Date;
  updated_at: Date;
}

export interface TicketWithCustomer extends Ticket {
  customer_name: string;
  customer_email: string;
}

export interface CreateTicketDTO {
  customer_id: number;
  subject: string;
  description: string;
  status?: TicketStatus;
  priority?: TicketPriority;
}

export interface UpdateTicketDTO {
  customer_id?: number;
  subject?: string;
  description?: string;
  status?: TicketStatus;
  priority?: TicketPriority;
}

export interface DashboardStats {
  totalCustomers: number;
  totalTickets: number;
  openTickets: number;
  inProgressTickets: number;
  resolvedTickets: number;
  closedTickets: number;
  highPriorityTickets: number;
  urgentTickets: number;
}

export interface ApiSuccessResponse<T> {
  success: true;
  data: T;
  count?: number;
  message?: string;
}

export interface ApiErrorResponse {
  success: false;
  error: {
    message: string;
    code?: string;
    details?: unknown;
  };
}
