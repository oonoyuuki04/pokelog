---
description: Guide for implementing SaaS multi-tenancy architecture and tenant isolation
---

# SaaS Architecture & Multi-tenancy Guide

## 1. Core Philosophy: Tenant-First Design
Every line of code, every database query, and every API endpoint MUST be aware of the "Current Tenant".
Data leakage between tenants is the single most critical failure mode in a SaaS application.

## 2. Database Schema Strategy (PostgreSQL)

### 2.1 Mandatory Tenant Column
**Rule:** Every table that stores tenant-specific data MUST have a `tenant_id` column.

```sql
CREATE TABLE invoices (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  tenant_id UUID NOT NULL REFERENCES tenants(id), -- MUST BE NOT NULL
  customer_id UUID NOT NULL,
  amount DECIMAL(12,2),
  -- ... other columns
  
  -- Foreign key constraint is mandatory
  CONSTRAINT fk_tenant FOREIGN KEY (tenant_id) REFERENCES tenants(id)
);

-- Index is mandatory for performance
CREATE INDEX idx_invoices_tenant_id ON invoices(tenant_id);
```

### 2.2 Row Level Security (RLS) or Equivalent
For PostgreSQL (including Supabase or AWS RDS), prefer RLS to enforce isolation at the database engine level.

```sql
-- Enable RLS
ALTER TABLE invoices ENABLE ROW LEVEL SECURITY;

-- Create Policy
CREATE POLICY tenant_isolation_policy ON invoices
    USING (tenant_id = current_setting('app.current_tenant')::uuid);
```

*If not using RLS (e.g., pure application-level isolation), every WHERE clause MUST include `tenant_id = ?`.*

## 3. API & Context Handling

### 3.1 Tenant Context Middleware
Never trust the client to send the `tenant_id` in the request body for security.
Extract it from the Authentication Token (JWT) or Subdomain.

```typescript
// Middleware Example (NestJS/Express)
export class TenantMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    const user = req.user; // Extracted from JWT
    
    if (!user || !user.tenantId) {
        throw new ForbiddenException('Tenant context missing');
    }

    // Set context for the duration of the request
    RequestContext.set('tenantId', user.tenantId);
    next();
  }
}
```

### 3.2 Repository Pattern
Repositories must automatically inject the tenant ID.

```typescript
// BAD
async findAll() {
  return this.db.query('SELECT * FROM invoices'); // LEAKS DATA!
}

// GOOD
async findAll() {
  const tenantId = RequestContext.get('tenantId');
  return this.db.query('SELECT * FROM invoices WHERE tenant_id = $1', [tenantId]);
}
```

## 4. Onboarding & Provisioning
Tenant creation is a privileged operation usually triggered by a sign-up flow or admin action.

1.  **Create Tenant Record**: Insert into `tenants` table.
2.  **Create Admin User**: Create the initial user linked to that tenant.
3.  **Seed Data**: (Optional) Populate default settings, templates, or master data for the new tenant.

## 5. Testing for SaaS
**Critical Rule:** QA must include "Cross-Tenant Access Tests".
*   *Scenario:* User A (Tenant X) attempts to access Invoice 123 (Tenant Y) via API ID guessing.
*   *Expected Result:* 404 Not Found (preferred) or 403 Forbidden.
