import { Request, Response } from 'express';
import { query } from '../config/database';
import { AppError, asyncHandler, parsePositiveInt } from '../middleware/errorHandler';
import { Customer, Ticket } from '../types';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface CustomerWithCount extends Customer {
  ticket_count: number;
}

const normalizeEmail = (value: unknown): string => {
  if (typeof value !== 'string') {
    throw new AppError('Email must be a string.', 400, 'VALIDATION_ERROR');
  }
  const normalized = value.trim().toLowerCase();
  if (!normalized || normalized.length > 255 || !EMAIL_REGEX.test(normalized)) {
    throw new AppError('Please provide a valid email address.', 400, 'VALIDATION_ERROR');
  }
  return normalized;
};

const normalizeName = (value: unknown): string => {
  if (typeof value !== 'string' || !value.trim()) {
    throw new AppError('Customer name is required.', 400, 'VALIDATION_ERROR');
  }
  const trimmed = value.trim();
  if (trimmed.length > 150) {
    throw new AppError('Customer name must be 150 characters or fewer.', 400, 'VALIDATION_ERROR');
  }
  return trimmed;
};

const normalizePhone = (value: unknown): string => {
  if (value === undefined || value === null) {
    return '';
  }
  if (typeof value !== 'string') {
    throw new AppError('Phone number must be a string.', 400, 'VALIDATION_ERROR');
  }
  const trimmed = value.trim();
  if (trimmed.length > 30) {
    throw new AppError('Phone number must be 30 characters or fewer.', 400, 'VALIDATION_ERROR');
  }
  return trimmed;
};

/**
 * POST /api/customers
 * Creates a new customer record.
 */
export const createCustomer = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const { name, email, phone } = req.body ?? {};

  const validName = normalizeName(name);
  const validEmail = normalizeEmail(email);
  const validPhone = normalizePhone(phone);

  const result = await query<Customer>(
    `INSERT INTO customers (name, email, phone)
     VALUES ($1, $2, $3)
     RETURNING id, name, email, phone, created_at`,
    [validName, validEmail, validPhone]
  );

  res.status(201).json({
    success: true,
    message: 'Customer created successfully.',
    data: result.rows[0],
  });
});

/**
 * GET /api/customers
 * Lists all customers, optionally filtered by ?search= matching name or email.
 */
export const getAllCustomers = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const search = typeof req.query.search === 'string' ? req.query.search.trim() : '';

  const params: unknown[] = [];
  let whereClause = '';

  if (search) {
    params.push(`%${search}%`);
    whereClause = 'WHERE c.name ILIKE $1 OR c.email ILIKE $1';
  }

  const result = await query<CustomerWithCount>(
    `SELECT
       c.id,
       c.name,
       c.email,
       c.phone,
       c.created_at,
       COUNT(t.id)::int AS ticket_count
     FROM customers c
     LEFT JOIN tickets t ON t.customer_id = c.id
     ${whereClause}
     GROUP BY c.id
     ORDER BY c.id DESC`,
    params
  );

  res.status(200).json({
    success: true,
    count: result.rows.length,
    data: result.rows,
  });
});

/**
 * GET /api/customers/:id
 * Fetches a single customer by ID along with their associated tickets.
 */
export const getCustomerById = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const id = parsePositiveInt(req.params.id, 'customer id');

  const customerResult = await query<Customer>(
    `SELECT id, name, email, phone, created_at
     FROM customers
     WHERE id = $1`,
    [id]
  );

  if (customerResult.rows.length === 0) {
    throw new AppError(`Customer with ID ${id} not found.`, 404, 'CUSTOMER_NOT_FOUND');
  }

  const ticketsResult = await query<Ticket>(
    `SELECT id, customer_id, subject, description, status, priority, created_at, updated_at
     FROM tickets
     WHERE customer_id = $1
     ORDER BY updated_at DESC, id DESC`,
    [id]
  );

  res.status(200).json({
    success: true,
    data: {
      ...customerResult.rows[0],
      tickets: ticketsResult.rows,
    },
  });
});

/**
 * PUT /api/customers/:id
 * Updates customer name, email, or phone.
 */
export const updateCustomer = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const id = parsePositiveInt(req.params.id, 'customer id');
  const { name, email, phone } = req.body ?? {};

  const updates: string[] = [];
  const params: unknown[] = [];

  if (name !== undefined) {
    params.push(normalizeName(name));
    updates.push(`name = $${params.length}`);
  }

  if (email !== undefined) {
    params.push(normalizeEmail(email));
    updates.push(`email = $${params.length}`);
  }

  if (phone !== undefined) {
    params.push(normalizePhone(phone));
    updates.push(`phone = $${params.length}`);
  }

  if (updates.length === 0) {
    throw new AppError(
      'Provide at least one field to update (name, email, or phone).',
      400,
      'VALIDATION_ERROR'
    );
  }

  params.push(id);

  const result = await query<Customer>(
    `UPDATE customers
     SET ${updates.join(', ')}
     WHERE id = $${params.length}
     RETURNING id, name, email, phone, created_at`,
    params
  );

  if (result.rows.length === 0) {
    throw new AppError(`Customer with ID ${id} not found.`, 404, 'CUSTOMER_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    message: 'Customer updated successfully.',
    data: result.rows[0],
  });
});

/**
 * DELETE /api/customers/:id
 * Deletes a customer and cascades deletion to their tickets.
 */
export const deleteCustomer = asyncHandler(async (req: Request, res: Response): Promise<void> => {
  const id = parsePositiveInt(req.params.id, 'customer id');

  const result = await query<Customer>(
    `DELETE FROM customers
     WHERE id = $1
     RETURNING id, name, email, phone, created_at`,
    [id]
  );

  if (result.rows.length === 0) {
    throw new AppError(`Customer with ID ${id} not found.`, 404, 'CUSTOMER_NOT_FOUND');
  }

  res.status(200).json({
    success: true,
    message: 'Customer deleted successfully.',
    data: result.rows[0],
  });
});
