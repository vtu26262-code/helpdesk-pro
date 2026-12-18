# HelpDesk Pro – Customer Support CRM

A full-stack Customer Support CRM application built with **Node.js**, **Express**, **TypeScript**, **PostgreSQL (`pg`)**, and **React (Vite + JavaScript)**. Designed for managing customer accounts, logging support tickets, tracking priorities, and monitoring resolution metrics.

---

## Project Structure

```text
helpdesk-pro/
  backend/
    src/
      config/
        database.ts
        seed.ts
      controllers/
        customerController.ts
        ticketController.ts
        dashboardController.ts
      routes/
        customerRoutes.ts
        ticketRoutes.ts
        dashboardRoutes.ts
      middleware/
        errorHandler.ts
      types/
        index.ts
      app.ts
      server.ts
    schema.sql
    seed.sql
    .env.example
    package.json
    tsconfig.json
  frontend/
    src/
      components/
        CustomerDetailModal.jsx
        CustomerModal.jsx
        PriorityBadge.jsx
        Sidebar.jsx
        StatCard.jsx
        StatusBadge.jsx
        TicketModal.jsx
      pages/
        CustomersPage.jsx
        DashboardPage.jsx
        TicketsPage.jsx
      services/
        api.js
      App.jsx
      main.jsx
      styles.css
    index.html
    package.json
    vite.config.js
  postman_collection.json
  README.md
```

---

## Prerequisites

- **Node.js** v18+ (tested with Node.js v24)
- **npm** v9+
- **PostgreSQL** 14+ running locally on port `5432`

---

## 1. Database Setup (PostgreSQL)

1. Create the `helpdesk_crm` database:
   ```bash
   psql -U postgres -c "CREATE DATABASE helpdesk_crm;"
   ```
2. Apply the schema (`schema.sql`):
   ```bash
   psql -U postgres -d helpdesk_crm -f backend/schema.sql
   ```
3. (Optional) Insert sample seed data (`seed.sql`):
   ```bash
   psql -U postgres -d helpdesk_crm -f backend/seed.sql
   ```

---

## 2. Backend Setup & Run

1. Navigate to `backend/` and install dependencies:
   ```bash
   cd backend
   npm install
   ```
2. Configure environment variables:
   ```bash
   cp .env.example .env
   ```
   Update `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`, and `DB_NAME=helpdesk_crm` in `backend/.env` to match your local PostgreSQL credentials.
3. (Alternative seed method) Run the built-in schema + seed script:
   ```bash
   npm run seed
   ```
4. Start the backend server:
   - Development mode:
     ```bash
     npm run dev
     ```
   - Production build & run:
     ```bash
     npm run build
     npm start
     ```

The backend API runs at **`http://localhost:5000`**.

---

## 3. Frontend Setup & Run

1. Open a new terminal, navigate to `frontend/`, and install dependencies:
   ```bash
   cd frontend
   npm install
   ```
2. Start the Vite React development server:
   ```bash
   npm run dev
   ```

The frontend CRM dashboard runs at **`http://localhost:5173`** and proxies `/api/*` requests to `http://localhost:5000`.

---

## 4. REST API Endpoints

### Health Check
- `GET /api/health`

### Dashboard
- `GET /api/dashboard/stats` — Returns `totalCustomers`, `totalTickets`, `openTickets`, `inProgressTickets`, `resolvedTickets`, `closedTickets`, `highPriorityTickets`, `urgentTickets`, and `recentTickets`.

### Customers
- `POST /api/customers` — Create a customer (`name`, `email`, optional `phone`)
- `GET /api/customers` — List all customers (supports `?search=` by name or email)
- `GET /api/customers/:id` — Get customer by ID with their tickets
- `PUT /api/customers/:id` — Update customer fields
- `DELETE /api/customers/:id` — Delete customer (cascades to their tickets)

### Support Tickets
- `POST /api/tickets` — Create a ticket (`customer_id`, `subject`, `description`, `status`, `priority`)
- `GET /api/tickets` — List tickets (supports `?search=`, `?status=`, `?priority=`, `?customer_id=`)
- `GET /api/tickets/:id` — Get ticket by ID with customer details
- `PUT /api/tickets/:id` — Update ticket fields
- `DELETE /api/tickets/:id` — Delete a ticket

Allowed ticket `status` values: `OPEN`, `IN_PROGRESS`, `RESOLVED`, `CLOSED`  
Allowed ticket `priority` values: `LOW`, `MEDIUM`, `HIGH`, `URGENT`

---

## 5. Postman Testing Examples

Import `postman_collection.json` directly into Postman, or test with these sample payloads:

### Create Customer
- **POST** `http://localhost:5000/api/customers`
```json
{
  "name": "Acme Corporation",
  "email": "support@acmecorp.com",
  "phone": "+1-555-0101"
}
```

### Create Ticket
- **POST** `http://localhost:5000/api/tickets`
```json
{
  "customer_id": 1,
  "subject": "SSO login failing for EU workspace",
  "description": "Users receive 403 Invalid SAML Assertion after IdP cert rotation.",
  "status": "OPEN",
  "priority": "URGENT"
}
```

### Filter Tickets
- **GET** `http://localhost:5000/api/tickets?search=SSO&status=OPEN&priority=URGENT`

### Update Ticket Status
- **PUT** `http://localhost:5000/api/tickets/1`
```json
{
  "status": "IN_PROGRESS",
  "priority": "HIGH"
}
```

### Dashboard Stats
- **GET** `http://localhost:5000/api/dashboard/stats`

---

## 6. GitHub Upload Instructions

```bash
cd helpdesk-pro
git init
git add .
git commit -m "Initial commit: HelpDesk Pro Customer Support CRM"
git branch -M main
git remote add origin https://github.com/<your-username>/helpdesk-pro.git
git push -u origin main
```
