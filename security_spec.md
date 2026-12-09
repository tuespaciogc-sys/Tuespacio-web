# Security Specification — Agencia Tuespacio Firestore Rules

## 1. Data Invariants
1. **Default Deny**: All unspecified paths under `/databases/{database}/documents` are denied for both read and write.
2. **Verified Admin RBAC**: Administrative operations require `request.auth != null`, `request.auth.token.email_verified == true`, and either the bootstrapped owner email (`tuespaciogc@gmail.com`) or an existing document at `/admins/$(request.auth.uid)`.
3. **Public Catalog Scoping**: Unauthenticated visitors can only read (`get`/`list`) documents in `services`, `projects`, and `testimonials` where `resource.data.published == true`, and `get` `/siteConfig/main`. Unpublished drafts are strictly admin-only.
4. **Strict PII Isolation on Leads & CES Leads**: Both `leads` and `cesLeads` contain client names, WhatsApp numbers, and optional emails. Unauthenticated/public users may ONLY `create` a strictly validated document with initial `status == 'nuevo'`, empty `adminNotes == ''`, valid field types/max lengths, `privacyAccepted == true` and `source == '/ces'` (for `cesLeads`), and `createdAt == request.time && updatedAt == request.time`. Public `get`, `list`, `update`, and `delete` are unconditionally forbidden; only verified admins (`isAdmin()`) can read, update (`status`, `adminNotes`, `updatedAt`), or delete.
5. **Immutable Timestamps & Keys**: `createdAt` is immutable on update; `updatedAt` must equal `request.time`. All document IDs must satisfy `^[a-zA-Z0-9_-]{1,128}$`. No shadow fields are permitted (`hasAll` + `hasOnly`), including nested `socials` map keys in `cesLeads`.
6. **Bounded Arrays & Strings**: Every string enforces `.size()` bounds; arrays (`deliverables`, `services`) enforce `.size() <= 8` and element type checks.

## 2. The "Dirty Dozen" Adversarial Payloads (Must All Return PERMISSION_DENIED)
1. **Shadow Field Injection on Lead / CES Lead Create**: Public create including `isAdmin: true`, `priority: "vip"`, or an extra key inside `socials`.
2. **Status Spoofing on Create**: Public create setting `status: "cerrado"` instead of `"nuevo"`, or `source: "/other"` on `cesLeads`.
3. **Admin Notes Spoofing on Create**: Public create setting non-empty `adminNotes: "approved"`.
4. **Client Timestamp Forgery on Create**: Public create with backdated `createdAt` (`!= request.time`).
5. **PII Read Attempt on Leads / CES Leads**: Unauthenticated or non-admin authenticated user calling `get` or `list` on `/leads` or `/cesLeads`.
6. **Unpublished Draft Scraping**: Public `list` query on `/projects` without `published == true` filter (attempting to read draft projects).
7. **ID Poisoning**: Creating a lead or service with a 200-character or invalid-character ID (`lead$../../evil`).
8. **Email Spoofing Attack**: Authenticated user with `email: "tuespaciogc@gmail.com"` but `email_verified: false` attempting to update `/siteConfig/main` or read `/cesLeads`.
9. **Self-Assigned Admin Escalation**: Non-admin authenticated user attempting to create `/admins/{theirUid}`.
10. **Denial of Wallet Payload**: Public create with a 50,000-character string or oversized `socials.instagram` (> 240 chars) or invalid 10-digit WhatsApp.
11. **Immutable Field Mutation**: Admin updating a lead or `cesLead` while altering `createdAt`, `whatsapp`, or `specialty` outside the allowed `['status', 'adminNotes', 'updatedAt']` keys.
12. **Value Poisoning on Update**: Admin attempting to update `cesLeads/{id}` with an invalid `status` outside the 5-value allowlist or non-string `adminNotes`.
