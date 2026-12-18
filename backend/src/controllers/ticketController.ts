import { Request, Response } from 'express';
import { query } from '../config/database';
import { AppError, asyncHandler, parsePositiveInt } from '../middleware/errorHandler';
import {
  TICKET_PRIORITIES,
  TICKET_STATUSES,
  TicketPriority,
  TicketStatus,
  TicketWithCustomer,
} from '../types';

const normalizeText = (value: unknown, fieldName: string, maxLength?: number): string => {
  if (typeof value !== 'string' || !value.trim()) {
    throw new AppError(`${fieldName} is required.`, 400, 'VALIDATION_ERROR');
  }
  const trimmed = value.trim();
  if (maxLength && trimmed.length > maxLength) {
    throw new AppError(`${fieldName} must be ${maxLength} characters or fewer.`, 400, 'VALIDATION_ERROR');
  }
  return trimmed;
};

const parseEnum = <T extends string>(
  value: unknown,
  allowed: readonly T[],
  fieldName: string
): T => {
  if (typeof value !== 'string') {
    throw new AppError(
      `Invalid ${fieldName}. Allowed values: ${allowed.join(', ')}.`,
      400,
      'VALIDATION_ERROR'
    );
  }
  const upper = value.trim().toUpperCase() as T;
  if (!allowed.includes(upper)) {
    throw new AppError(
      `Invalid ${fieldName} "${value}". Allowed values: ${allowed.join(', ')}.`,
      400,
      'VALIDATION_ERROR'
    );
  }
  return upper;
};

const ensureCustomerExists = async (customerId: number): Promise<void> => {
  const existing = await query<{ id: number }>('SELECT id FROM customers WHERE id = $1', [customerId]);
  if (existing.rows.length === 0) {
    throw new AppError(`Customer with ID ${customerId} not found.`, 404, 'CUSTOMER_NOT_FOUND');
  }
};

const TICKET_SELECT_SQL = `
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
`;

/**
 * POST /api/tickets
 * Creates a support ticket linked to an existing customer.
 */
export const createTicket = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { customer_id, subject, description, status, priority } = req.body ?? {};

  const customerId = parsePositiveInt(customer_id, 'customer_id');
  const validSubject = normalizeText(subject, 'Subject', 255);
  const validDescription = normalizeText(description, 'Description');
  const validStatus: TicketStatus =
    status !== undefined ? parseEnum(status, TICKET_STATUSES, 'status') : 'OPEN';
  const validPriority: TicketPriority =
    priority !== undefined ? parseEnum(priority, TICKET_PRIORITIES, 'priority') : 'MEDIUM';

  await ensureCustomerExists(customerId);

  const inserted = await query<{ id: number }>(
    `INSERT INTO tickets (customer_id, subject, description, status, priority)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [customerId, validSubject, validDescription, validStatus, validPriority]
  );

  const fullTicket = await query<TicketWithCustomer>(
    `${TICKET_SELECT_SQL} WHERE t.id = $1`,
    [inserted.rows[0].id]
  );

  res.status(201).json({
    success: true,
    message: 'Support ticket created successfully.',
    data: fullTicket.rows[0],
  });
});

/**
 * GET /api/tickets
 * Lists tickets with optional ?search= (subject), ?status=, ?priority=, and ?customer_id= filters.
 */
export const getAllTickets = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const conditions: string[] = [];
  const params: unknown[] = [];

  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';
  if (search) {
    params.push(`%${search}%`);
    conditions.push(`t.subject ILIKE $${params.length}`);
  }

  const rawStatus = typeof req.query.status === 'string' ? req.query.status.trim() : '';
  if (rawStatus) {
    params.push(parseEnum(rawStatus, TICKET_STATUSES, 'status'));
    conditions.push(`t.status = $${params.length}`);
  }

  const rawPriority = typeof req.query.priority === 'string' ? req.query.priority.trim() : '';
  if (rawPriority) {
    params.push(parseEnum(rawPriority, TICKET_PRIORITIES, 'priority'));
    conditions.push(`t.priority = $${params.length}`);
  }

  const rawCustomerId = typeof req.query.customer_id === 'string' ? req.query.customer_id.trim() : '';
  if (rawCustomerId) {
    params.push(parsePositiveInt(rawCustomerId, 'customer_id'));
    conditions.push(`t.customer_id = $${params.length}`);
  }

  const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

  const result = await query<TicketWithCustomer>(
    `${TICKET_SELECT_SQL}
     ${whereClause}
     ORDER BY t.updated_at DESC, t.id DESC`,
    params
  );

  res.status(200).json({
    success: true,
    count: result.rows.length,
    data: result.rows,
  });
});

/**
 * GET /api/tickets/:id
 * Fetches a single ticket by ID along with customer metadata.
 */
export const getTicketById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const id = parsePositiveInt(req.params.id, 'ticket id');

  const result = await query<TicketWithCustomer>(
    `${TICKET_SELECT_SQL} WHERE t.id = $1`,
    [id]
  );

  if (result.rows.length === 0) {
    throw new AppError(`Ticket with ID ${id} not found.`, 404, 'TICKET_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    data: result.rows[0],
  });
});

/**
 * PUT /api/tickets/:id
 * Updates ticket details, status, priority, or assigned customer.
 */
export const updateTicket = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const id = parsePositiveInt(req.params.id, 'ticket id');
  const { customer_id, subject, description, status, priority } = req.body ?? {};

  const updates: string[] = [];
  const params: unknown[] = [];

  if (customer_id !== undefined) {
    const validCustomerId = parsePositiveInt(customer_id, 'customer_id');
    await ensureCustomerExists(validCustomerId);
    params.push(validCustomerId);
    updates.push(`customer_id = $${params.length}`);
  }

  if (subject !== undefined) {
    params.push(normalizeText(subject, 'Subject', 255));
    updates.push(`subject = $${params.length}`);
  }

  if (description !== undefined) {
    params.push(normalizeText(description, 'Description'));
    updates.push(`description = $${params.length}`);
  }

  if (status !== undefined) {
    params.push(parseEnum(status, TICKET_STATUSES, 'status'));
    updates.push(`status = $${params.length}`);
  }

  if (priority !== undefined) {
    params.push(parseEnum(priority, TICKET_PRIORITIES, 'priority'));
    updates.push(`priority = $${params.length}`);
  }

  if (updates.length === 0) {
    throw new AppError(
      'Provide at least one field to update (customer_id, subject, description, status, or priority).',
      400,
      'VALIDATION_ERROR'
    );
  }

  updates.push('updated_at = CURRENT_TIMESTAMP');
  params.push(id);

  const updated = await query<{ id: number }>(
    `UPDATE tickets
     SET ${updates.join(', ')}
     WHERE id = $${params.length}
     RETURNING id`,
    params
  );

  if (updated.rows.length === 0) {
    throw new AppError(`Ticket with ID ${id} not found.`, 404, 'TICKET_NOT_FOUND');
  }

  const fullTicket = await query<TicketWithCustomer>(
    `${TICKET_SELECT_SQL} WHERE t.id = $1`,
    [updated.rows[0].id]
  );

  res.status(200).json({
    success: true,
    message: 'Ticket updated successfully.',
    data: fullTicket.rows[0],
  });
});

/**
 * DELETE /api/tickets/:id
 * Deletes a support ticket by ID.
 */
export const deleteTicket = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const id = parsePositiveInt(req.params.id, 'ticket id');

  const result = await query(
    `DELETE FROM tickets
     WHERE id = $1
     RETURNING id, customer_id, subject, description, status, priority, created_at, updated_at`,
    [id]
  );

  if (result.rows.length === 0) {
    throw new AppError(`Ticket with ID ${id} not found.`, 404, 'TICKET_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    message: 'Ticket deleted successfully.',
    data: result.rows[0],
  });
});
