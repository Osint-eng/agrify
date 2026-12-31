# Security Specification — Agrify Portfolio Dashboard

## 1. Data Invariants

1. **Authentication Gate**: Unauthenticated callers cannot read or write any document in `/farms`, `/users`, or `/meta`.
2. **Role Separation (RBAC)**:
   - Only `varshith801@gmail.com` with `email_verified == true` acts as the bootstrapped Admin/Editor.
   - Standard users may self-register only with `role == "viewer"` in `/users/{uid}` and may never escalate their own `role`.
   - Only verified editors (`isEditor()`) can create, update, or delete documents in `/farms` and `/meta`.
3. **Farm Record Integrity**:
   - Every string field has strict length bounds; document IDs and UIDs match `^[a-zA-Z0-9_\-]+$`.
   - Every input numeric field (`area`, `rainfall`, `tonnes`, `pricePerTon`, all 5 input costs) is non-negative (`>= 0`); `area >= 0.01`, `farmCount >= 1`.
   - Strict key allowlists forbid shadow/ghost fields on both create and update.
   - Server timestamps (`request.time`) are enforced on `createdAt` and `updatedAt`; `createdAt` and `createdBy` are immutable on update.
4. **PII Isolation**:
   - `/users/{userId}` contains `email`. Reads are restricted to `isOwner(userId) || isBootstrapAdmin()`. Non-admins cannot list `/users`.
5. **Query Enforcer**:
   - `/farms` list queries must evaluate `resource.data.visibility == "portfolio"`, enforcing rule-side boundary validation.

## 2. The "Dirty Dozen" Attack Payloads (Must Return PERMISSION_DENIED)

1. Unauthenticated read on `/farms/SEED-001`.
2. Viewer role attempting `create` on `/farms/FRM-9999`.
3. Unverified email matching bootstrap admin (`email: "varshith801@gmail.com", email_verified: false`) attempting `create` on `/farms/FRM-9999`.
4. New user self-registering `/users/{uid}` with `role: "editor"`.
5. Existing viewer updating `/users/{uid}` with `role: "editor"`.
6. Viewer attempting `get` on another user's `/users/{otherUid}` (PII leak).
7. Editor creating `/farms/FRM-BAD` with a shadow field `isVerified: true`.
8. Editor creating `/farms/FRM-BAD` with negative `seedCost: -500` or `area: 0`.
9. Editor creating `/farms/bad$id;drop` (ID poisoning regex violation).
10. Editor creating `/farms/FRM-BAD` with forged `createdBy: "someone-else"`.
11. Editor creating `/farms/FRM-BAD` with forged client timestamp `createdAt` != `request.time`.
12. Unauthenticated or viewer attempting to update `/meta/seed` to reset seeding state.
