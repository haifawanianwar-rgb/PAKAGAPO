# Security Specification & Payload TDD

## 1. Data Invariants
- Every `/users/{userId}` document belongs exclusively to `request.auth.uid == userId` (`userId` matches `^[a-zA-Z0-9_-]+$`, `<= 128` chars).
- No user can list `/users` or read another student's profile or email PII.
- Every `/users/{userId}/lookbook/{lookId}` document requires an existing parent `/users/{userId}` profile document (`exists(...)` Master Gate) and `ownerId == request.auth.uid`.
- `uid`, `ownerId`, `outfitId`, and `createdAt` are immutable once created; `createdAt` and `updatedAt` must equal server `request.time`.

## 2. Adversarial "Dirty Dozen" Payloads (Expected: PERMISSION_DENIED)
1. Unauthenticated write to `/users/uid_1` -> Denied by `isSignedIn()`.
2. Cross-user read `get(/users/other_uid)` as `uid_1` -> Denied by `isOwner(userId)`.
3. Collection scrape `list(/users)` as any authenticated user -> Denied by `allow list: if false`.
4. Identity spoof `create /users/uid_1` with `{ uid: "other_uid" }` -> Denied by `data.uid == request.auth.uid`.
5. Shadow field injection `create /users/uid_1` with extra `{ isAdmin: true }` -> Denied by `data.keys().hasOnly(...)`.
6. Oversized string DoW attack `create /users/uid_1` with 10KB `displayName` -> Denied by `displayName.size() <= 80`.
7. Client timestamp spoofing `create /users/uid_1` with client-forged `createdAt` -> Denied by `incoming().createdAt == request.time`.
8. Invalid enum injection `update /users/uid_1` with `{ tier: "enterprise" }` -> Denied by `data.tier in ['free', 'premium']`.
9. Immutable field mutation `update /users/uid_1` altering `uid` or `createdAt` -> Denied by immutability guards + `affectedKeys().hasOnly(...)`.
10. Orphaned subcollection write `create /users/uid_1/lookbook/outfit-sm-01` before parent profile exists -> Denied by `exists(/databases/$(database)/documents/users/$(userId))`.
11. Cross-user lookbook query `list /users/other_uid/lookbook` -> Denied by `isOwner(userId)` + `resource.data.ownerId == request.auth.uid`.
12. Path ID poisoning `create /users/uid_1/lookbook/bad$id` -> Denied by `isValidId(lookId)`.
