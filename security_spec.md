# UR INVERSE Firestore Security Specification (Phase 0)

## Data Invariants
1. A `/users/{userId}` document belongs strictly to `request.auth.uid == userId`, must carry a verified email (`email_verified == true`), and users cannot self-assign `role: 'admin'`.
2. User PII (`email`, `name`) is readable only by the owning user or an admin (`isAdmin()`). Blanket `list` on `/users` is restricted to admins only.
3. `/admins/{adminId}` can only be created, updated, listed, or deleted by existing verified admins (bootstrapped primary admins `shivam.ambekar.001@gmail.com` and `shivam.ambekar.003@gmail.com` with `email_verified == true` or existing `/admins/{uid}`).
4. `/cmsSections/{sectionKey}` contains non-PII website configuration/directory overrides, requires `sectionKey` to match the 17 allowlisted CMS keys, and permits `create`/`update`/`delete` solely by `isAdmin()` with `updatedAt == request.time`.
5. Every `create` and `update` enforces `keys().hasAll(...)` + `keys().hasOnly(...)` and `affectedKeys().hasOnly(...)` on user updates to prevent shadow/ghost field injection.

## Dirty Dozen Payloads (Must All Return PERMISSION_DENIED)
1. Unauthenticated `get` on `/users/u1`
2. Authenticated non-admin `u2` attempting `get` on `/users/u1` (cross-user PII read)
3. Authenticated non-admin `u2` attempting `list` on `/users` (blanket user scrape)
4. Unverified user (`email_verified: false`) attempting `create` on `/users/u1`
5. Self-escalation: user `u1` creating `/users/u1` with `role: 'admin'`
6. Role tampering: user `u1` updating `/users/u1` changing `role` from `'student'` to `'admin'`
7. Shadow/ghost field injection: user `u1` updating `/users/u1` with `{ name: 'Valid', isVerified: true }`
8. Timestamp spoofing: user `u1` creating `/users/u1` with client-forged `createdAt` (`!= request.time`)
9. ID poisoning: user attempting write to `/users/bad$id..` (fails `isValidId`)
10. Email spoofing on admin: unverified user with `email: 'shivam.ambekar.001@gmail.com'` and `email_verified: false` writing `/cmsSections/siteSettings`
11. Non-admin authenticated student attempting `create`/`update`/`delete` on `/cmsSections/urPortals`
12. Admin attempting write to `/cmsSections/evilSection` (not in allowlisted 17 keys) or `/admins/newAdmin` without matching `isValidId`
