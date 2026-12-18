# Security Specification — Studio Garasi Kosong ERP (Phase 0 TDD)

## 1. Data Invariants

1. **Default-Deny & Authentication**: No unauthenticated client may read or write any document across all 32 collections (`business_settings`, `users`, `staff_directory`, `roles`, `permissions`, `customers`, `products`, `product_categories`, `materials`, `material_categories`, `suppliers`, `machines`, `invoices`, `orders`, `order_items`, `payments`, `production_jobs`, `production_status_history`, `design_files`, `material_purchases`, `material_purchase_items`, `material_usage`, `stock_movements`, `stock_opname`, `expenses`, `cash_transactions`, `financial_categories`, `notifications`, `audit_logs`, `backup_logs`, `counters`, `idempotency_keys`).
2. **Tenant Scoping (Query Enforcer)**: Every operational document belongs to `tenantId == 'sgk-main'`, and every `allow list` rule explicitly enforces both role authorization and `resource.data.tenantId == 'sgk-main'`.
3. **Strict RBAC & No Self-Escalation**: Only the verified bootstrapped Owner (`garasikosong2205@gmail.com` with `email_verified == true`) may self-bootstrap `users/{uid}` as `Owner`. All other accounts in `users/{uid}` may only be created by an active `Owner`. Staff cannot modify their own `role`, `isActive`, `authEmail`, `authProvider`, or `createdByOwner`.
4. **PII Isolation**: Staff emails, phones, and recovery emails reside exclusively in `users/{uid}` (readable only by the user themselves, `Owner`, or `Admin`). Non-sensitive display names for dropdown assignments live in `staff_directory/{uid}`.
5. **Immutable Audit & Financial Ledgers**: `audit_logs`, `payments`, `cash_transactions`, `stock_movements`, `material_usage`, `production_status_history`, and `idempotency_keys` are append-only for real operational records (`allow update: if false`, `allow delete: if false` except Owner removing explicitly flagged `isDemoData == true` seed records).
6. **Terminal State Locking**: `orders` and `invoices` with status `Dibatalkan`, and `production_jobs` with status `Selesai` or `Dibatalkan`, cannot be mutated by non-Owner/Admin roles.
7. **Temporal Integrity & Creator Integrity**: Every `create` verifies `createdBy == request.auth.uid`, `createdAt == request.time`, and `updatedAt == request.time`. Every `update` preserves immutable `createdAt`, `createdBy`, `tenantId`, and sets `updatedAt == request.time`, `updatedBy == request.auth.uid`.
8. **Strict Schema & Bounds**: Every write validates document ID (`^[a-zA-Z0-9_\-]{1,128}$`), exact allowed keys (`hasAll` + `hasOnly` on create, `affectedKeys().hasOnly(...)` on update), and `.size()` caps on every string field.
9. **Atomic Idempotency**: `idempotency_keys/{key}` may only be created once and never updated, preventing double-submit duplicate invoices and payments.
10. **Financial Accuracy**: DP and partial payments never mark an invoice as `Lunas`; `paidAmount <= grandTotal` on invoices; `remainingDebt == grandTotal - paidAmount` enforced in calculation and validated in rules (`>= 0`).
11. **Non-Negative Stock Guard**: Material stock updates enforce finite non-negative stock unless `business_settings/main.allowNegativeStock == true` and caller is `Owner`.
12. **Safe URLs**: External design file URLs and logo URLs reject `javascript:`, `vbscript:`, and unsafe schemes; `https://` is required for external links.

## 2. The "Dirty Dozen" Adversarial Payloads (Must Return PERMISSION_DENIED)

1. **Unauthenticated Customer Read**: `GET /customers/cust-1` with `auth == null`.
2. **Self-Assigned Owner Escalation**: Non-owner user `POST /users/{uid}` with `{ role: "Owner", isActive: true, createdByOwner: true }`.
3. **Self-Role Update**: `Kasir` user `PATCH /users/{kasirUid}` with `{ role: "Owner" }`.
4. **Email Spoofing Attack**: `auth.token.email == "garasikosong2205@gmail.com"` with `email_verified: false` attempting `GET /business_settings/main`.
5. **Shadow Ghost Field Injection**: `Kasir` `POST /customers/c1` including undocumented field `{ isVerifiedAdmin: true }`.
6. **ID Poisoning**: `POST /orders/` with 200-character ID or slashes/special chars `../../etc/passwd`.
7. **Audit Log Tampering**: `Admin` or `Finance` attempting `UPDATE` or `DELETE` on `/audit_logs/log-1` (`isDemoData: false`).
8. **Payment Ledger Erasure**: `Kasir` attempting `DELETE /payments/pay-1`.
9. **Unauthorized Expense Creation by Desainer**: `Desainer` attempting `POST /expenses/exp-1`.
10. **Terminal Production Job Mutation**: `Operator Produksi` attempting `PATCH /production_jobs/job-1` when `existing.status == "Selesai"`.
11. **Backdated Timestamp Spoofing**: `Kasir` creating `/orders/ord-1` with client-supplied `createdAt` instead of `request.time`.
12. **Value Poisoning / Cross-Tenant List**: `Desainer` attempting `LIST /users` without `Admin`/`Owner` role, or updating a `production_jobs` `productionNotes` field with a 50,000-character string.
