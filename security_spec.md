# Security Specification — LG&CD District Jhang Firestore Rules

## 1. Data Invariants
1. Zero binary images or base64 photo payloads (`photos`, `tehsilPhotos`, `branding`) may ever be persisted to Firestore; all string fields are strictly length-capped (`<= 300` chars).
2. Every document under `/users/{userId}/configs/{configId}` and `/users/{userId}/dailyHistory/{recordId}` must belong to `request.auth.uid == userId` and store `ownerId == request.auth.uid`.
3. Write operations require a verified Google user (`request.auth != null && request.auth.token.email_verified == true`), strict key allowlists (`hasAll` + `hasOnly`), type checks, numeric bounds (`0..100000000`), and server-enforced `request.time` timestamps.
4. `ownerId` and `createdAt` are immutable across updates.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. Unauthenticated write to `/users/u1/configs/dailyReport`.
2. Authenticated write with `email_verified: false` (spoofed email).
3. Cross-user read or write (`/users/u2/configs/dailyReport` as `u1`).
4. Identity spoofing: creating `/users/u1/configs/dailyReport` with `ownerId: "u2"`.
5. Shadow / ghost field injection: adding `isVerified: true` or `photos: ["data:image/jpeg;base64,..."]` to any document.
6. Oversized / poisoning document ID (`> 128` chars or invalid chars like `bad/id` or `$$$`).
7. String exhaustion attack: `tehsilBreakdownSummary` or `reportTitle` > 300 / 140 chars (e.g., 1MB base64 image string).
8. Negative or invalid numeric count (`prevYearVal: -5` or `todayCount: "10"`).
9. Client-forged timestamp (`updatedAt` set to a client Date instead of `request.time`).
10. Mutating immutable `ownerId` or `createdAt` during an update on `dailyHistory/{recordId}`.
11. Unscoped `list` query by another user or missing owner match on `dailyHistory`.
12. Accessing or writing unknown `configId` (e.g., `/users/u1/configs/arbitraryDoc`).
