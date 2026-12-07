# Security Specification — Healthy_Brunchy Sol+ Alpha Hormone Portal

## 1. Data Invariants
1. **Identity Ownership**: Every `hormone_daily_logs/{logId}` and `quick_meal_orders/{orderId}` document MUST belong to `request.auth.uid` (`user_id == request.auth.uid`) with `request.auth.token.email_verified == true`.
2. **Path & ID Integrity**: All document IDs (`logId`, `orderId`) MUST match `^[a-zA-Z0-9_\-]+$` and be at most 128 characters. `logId` for daily logs follows `{uid}_{YYYY-MM-DD}`.
3. **Strict Schema Enforcement**: No shadow/ghost fields allowed on `create` or `update` (`keys().hasAll(...)` + `keys().hasOnly(...)` + `affectedKeys().hasOnly(...)`).
4. **Immutable Fields & Server Time**: `user_id`, `log_date`, and `created_at` are immutable after creation. `created_at` and `updated_at` MUST equal `request.time`.
5. **Terminal Order Protection & Packaging Invariant**: `quick_meal_orders` can only be created with `packaging == 'ECO_NO_PLASTIC'`, valid `delivery_mode` (`PICKUP` | `DELIVERY_MILA`), valid `payment_method` (`CASH_ON_DELIVERY` | `BARIDIMOB_EDAHABIA`), and `status == 'PENDING'`. Orders cannot be updated by non-admin clients or modified after reaching `'DELIVERED'`.
6. **Admin & Staff Isolation**: Only the designated bootstrapped restaurant admin (`solkanolk54@gmail.com`, verified email) can read/update all orders in Firestore, and Express staff mutation routes (`PATCH /api/orders/quick-meal/:orderId/status`) require a verified staff Bearer session token.

## 2. The "Dirty Dozen" Adversarial Payloads
1. Unauthenticated read or write to `/hormone_daily_logs/u1_2026-12-07` -> `PERMISSION_DENIED`.
2. Unverified email user (`email_verified: false`) writing `/hormone_daily_logs/u1_2026-12-07` -> `PERMISSION_DENIED`.
3. Identity spoofing: `user_id` set to another user's UID -> `PERMISSION_DENIED`.
4. Shadow field injection: adding `isAdmin: true` or `bonusScore: 999` on create -> `PERMISSION_DENIED`.
5. Score out of bounds: `daily_score: 150` or `daily_score: -5` -> `PERMISSION_DENIED`.
6. Malformed `habits_state` missing required keys or containing non-boolean values -> `PERMISSION_DENIED`.
7. Malformed `log_date` not matching `YYYY-MM-DD` -> `PERMISSION_DENIED`.
8. Client-spoofed `created_at` timestamp (not equal to `request.time`) -> `PERMISSION_DENIED`.
9. Oversized document ID (`> 128` chars) or invalid characters (`../etc`) -> `PERMISSION_DENIED`.
10. Blanket list query (`getDocs(collection(db, 'hormone_daily_logs'))`) without owner filter -> `PERMISSION_DENIED`.
11. Order status shortcutting or invalid delivery/payment tampering: creating a `quick_meal_orders` doc with `status: 'DELIVERED'`, `packaging: 'PLASTIC'`, or negative `delivery_fee_dzd` -> `PERMISSION_DENIED`.
12. Mutating `created_at`, `user_id`, or `total_dzd` during an order update, or updating an already `DELIVERED` order -> `PERMISSION_DENIED`.
