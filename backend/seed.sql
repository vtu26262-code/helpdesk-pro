-- HelpDesk Pro – Sample Seed Data
-- Run after schema.sql:
-- psql -U postgres -d helpdesk_crm -f seed.sql

INSERT INTO customers (name, email, phone) VALUES
    ('Acme Corporation', 'support@acmecorp.com', '+1-555-0101'),
    ('Brightwave Retail', 'ops@brightwaveretail.io', '+1-555-0102'),
    ('Cobalt FinTech', 'it@cobaltfintech.com', '+1-555-0103'),
    ('Delta Logistics', 'help@deltalogistics.net', '+1-555-0104'),
    ('Evergreen Health', 'care@evergreenhealth.org', '+1-555-0105')
ON CONFLICT (email) DO NOTHING;

INSERT INTO tickets (customer_id, subject, description, status, priority)
SELECT c.id, v.subject, v.description, v.status, v.priority
FROM (
    VALUES
        (
            'support@acmecorp.com',
            'SSO SAML login failing for EU workspace',
            'Users in the EU region receive a 403 Invalid SAML Assertion error after our IdP certificate rotation.',
            'OPEN',
            'URGENT'
        ),
        (
            'support@acmecorp.com',
            'Invoice PDF export missing VAT number',
            'Monthly billing PDFs generated from the admin portal omit the company VAT registration field.',
            'IN_PROGRESS',
            'MEDIUM'
        ),
        (
            'ops@brightwaveretail.io',
            'Webhook delivery delayed during flash sale',
            'Order webhook callbacks experienced 12-minute latency spikes between 14:00 and 15:00 UTC.',
            'IN_PROGRESS',
            'HIGH'
        ),
        (
            'it@cobaltfintech.com',
            'API rate limit increase request for Sandbox',
            'Requesting temporary bump from 600 rpm to 2000 rpm for Q4 load testing.',
            'RESOLVED',
            'LOW'
        ),
        (
            'help@deltalogistics.net',
            'CSV bulk import fails on UTF-8 BOM headers',
            'Uploading shipment CSV exports from Excel triggers a column mismatch error on the first header.',
            'OPEN',
            'HIGH'
        ),
        (
            'care@evergreenhealth.org',
            'Audit log retention settings confirmation',
            'Compliance team needs confirmation that audit logs are retained for 365 days on Enterprise tier.',
            'CLOSED',
            'LOW'
        )
) AS v(email, subject, description, status, priority)
JOIN customers c ON c.email = v.email
WHERE NOT EXISTS (
    SELECT 1 FROM tickets t
    WHERE t.customer_id = c.id AND t.subject = v.subject
);
