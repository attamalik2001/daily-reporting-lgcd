# Security Specification — LG&CD District Jhang Direct-Save Firestore Rules

## 1. Data Invariants
1. Direct sign-in-free saving is explicitly permitted ONLY for the bounded District Jhang portal path (`/portals/lgcd_district_jhang/configs/{configId}` for `dailyReport`, `tehsilReport`, `suthraPunjabReport`, and `/portals/lgcd_district_jhang/dailyHistory/{recordId}` for `'single'`, `'tehsil'`, `'suthra'`), with zero PII stored.
2. Zero binary images or base64 photo payloads (`photos`, `tehsilPhotos`, `branding`) may ever be persisted to Firestore; all string fields are strictly length-capped (`<= 300` chars).
3. Every write enforces strict key allowlists (`hasAll` + `hasOnly`), type checks, numeric bounds (`0..100000000`), enum allowlists, ISO date regex, and server-enforced `request.time` timestamps.
4. `portalId` and `createdAt` are immutable across updates.

## 2. Adversarial "Dirty Dozen" Payloads (All Must Return PERMISSION_DENIED)
1. Write to any root collection outside `/portals/lgcd_district_jhang/...` (e.g., `/users/u1`, `/admin/settings`).
2. Write to any unknown portal ID (`portalId != 'lgcd_district_jhang'`).
3. Mismatched payload `portalId` (e.g., `portalId: "other"`).
4. Shadow / ghost field injection: adding `isVerified: true` or `photos: ["data:image/jpeg;base64,..."]` to any document.
5. Oversized / poisoning document ID (`> 128` chars or invalid chars like `bad/id` or `$$$`).
6. String exhaustion attack: `tehsilBreakdownSummary` or `reportTitle` > 300 / 140 chars (e.g., 1MB base64 image string).
7. Negative or invalid numeric count (`prevYearVal: -5` or `todayCount: "10"`).
8. Client-forged timestamp (`updatedAt` set to a client Date instead of `request.time`).
9. Mutating immutable `portalId` or `createdAt` during an update on `dailyHistory/{recordId}`.
10. Unscoped `list` query missing `portalId == 'lgcd_district_jhang'` filter on `dailyHistory`.
11. Accessing or writing unknown `configId` (e.g., `/portals/lgcd_district_jhang/configs/arbitraryDoc`).
12. Creating `dailyHistory` with forged past `createdAt != request.time`, or unsupported `reportType`.
