# Play privacy and account-deletion release

28 November 2026. Direct owner-authorized website change and push; not execution of an older numbered prompt. Work isolated from dirty version-2 in tmp/play-privacy-deletion, based on origin/main 47cd8dc5fe330273e2c11567de028fdc59cdb544. Owner explicitly authorized public contact sushenbiswasaga@gmail.com. No Play Console declarations changed.

## Publication and contract

GitHub Pages API verified public HTTPS https://sushen.github.io/book-warehouse/, build_type workflow, main root source. Actual main .github/workflows/pages.yml deploys dist on main push after build and rules tests. Routes: privacy.html and account-deletion.html, explicit Vite entries. Homepage links both.

Shared Android/web Firestore contract:

`accountDeletionRequests/{Firebase Auth UID}` with exactly:

```
uid: authenticated UID
status: "requested"
scope: "account-and-associated-data"
source: "web" or "android"
requestedAt: Firestore serverTimestamp()
```

Reader can get own document (including nonexistent document) and create once. Repeat submission reads existing receipt, preserving its timestamp/source. Readers cannot list, write another UID, update status or delete a request. Active existing supervisor/admin grants can read/list. Library operators do not receive deletion-inbox permission. Browser clients, including admins, cannot assert fulfillment. No free-text or copied email collected in Firestore. Receipt is read from server after transaction; offline failure is never represented as success. Admin inbox shows the first 100 oldest requests on this page; later batches require a trusted administrative query.

Android can link to the page without implementing a native write. If a native form is added, use this same contract, a server-backed transaction/read, and source android. Do not interpret submitted/requested as deleted.

## Data evidence

Inspected Android app/src/shared/.../Backend.kt, app/build.gradle.kts, main AndroidManifest.xml, Warehouse.kt, MainActivity.kt, Reading.kt, Screens.kt and administration/publishing references in C:/Users/user/AndroidStudioProjects/bookwarehousemobile. Shared flavor uses Google Credential Manager/Firebase Auth, memory-only Firestore cache, account names, optional WhatsApp in sparkContacts, borrowing records, payment sender/reference details, wallets/ledger/licenses. PDF export uses private temporary files and a user-selected document destination. Android backup disabled. No advertising/Analytics/Crashlytics dependency or camera/location/contact permission found in inspected source. This is source inspection, not a release-binary SDK traffic audit.

Website evidence: firebase-reader-session.js, spark-store.js, firebase-credit-store.js, main Firebase configuration/rules and publishing modules. Browser session/preferences/pending intent storage may persist locally. Website/Android share actual backend. Provider/network processing disclosed without inventing service-side log retention or international processing guarantees.

## Fulfillment procedure and remaining owner decisions

Request collection is implemented separately from deletion. No account has been deleted by this work, and no automatic fulfillment service is claimed. Responsible contact is the owner-approved mailbox above. The owner needs an operational monitoring cadence, response target and actual justified retention exceptions before claiming a complete Play release process.

1. Owner opens the administrator inbox and reviews the oldest saved requests; email fallback covers users who cannot authenticate. Confirm identity without requesting passwords or unnecessary identity documents. Do not submit a real deletion request merely to test the UI.
2. Using trusted Firebase Admin access, inventory only the requesting UID's Auth record, accounts/{uid}, memberships/adminGrants, sparkRequests/sparkContacts, borrowingSignals, legacy requests/requestContacts/loans/operations, protectedWallets, protectedLedger, protectedTopupRequests, protectedLicenses and payment-reference/operation receipts. Include old and current field names (uid, readerUid, actor/reviewer fields) and nested assets/author attribution where relevant. Inspect actual schema before acting; do not sweep shared book or library records merely because they mention an administrator.
3. Decide any unavoidable retention with the owner before deletion, record its legal/security reason, exact categories and duration, and disclose to the requester. No blanket retention permission or fixed duration is invented here. Resolve shared circulation links and active-copy pointers without deleting another reader's data. Preserve only a specifically justified minimal record; otherwise remove or irreversibly de-identify account-associated records, including name snapshots/contact and payment evidence. Public author/catalogue material needs a separate content-rights decision rather than blind deletion.
4. Execute reviewed, UID-scoped cleanup through trusted Admin access; disable/revoke the account as needed during coordinated cleanup, delete the Firebase Auth user, and verify associated data queries and access revocation. Browser rules deliberately cannot do this privileged multi-collection/Auth job. Deleting Auth alone or marking a request complete is insufficient. Provider-controlled logs/backups require provider handling; do not promise a purge that cannot be verified.
5. Notify the requester through the verified correspondence, state any actual retained exceptions, and remove/minimize the request/audit identifier after fulfillment under the confirmed retention plan. Only a trusted administrative process can update a status; no completed status is advertised until supported by verification. No such privileged process was run in this release.

## Official requirements checked

- https://support.google.com/googleplay/android-developer/answer/10144311?hl=en — public accessible non-PDF privacy policy, named app/developer, contact, data handling and retention/deletion disclosures; in-app policy link and accurate Data safety declarations.
- https://support.google.com/googleplay/android-developer/answer/13327111?hl=en — account-creating apps need both in-app and external deletion-request paths; email is an acceptable external route; associated data is in scope, justified retention must be disclosed, account freezing alone is insufficient.

Publication of these pages does not certify Play compliance. Android must add the in-app privacy and deletion links and verify its shipped behavior. The policy openly states no configured record expiry/fixed deletion deadline; owner operational/retention decisions remain material release gaps.

Pre-deployment read verified active ruleset ae09b304-5e5e-415d-9606-44302e7f32d5 exactly matches root version-2 rules, and differs from main by the existing protectedPublishingOperations block. This block is preserved verbatim in the release to avoid rolling back deployed publisher permissions. No other version-2 feature code is included. Rules tests are rerun against this combined source before deployment.

Validation and publication evidence will be appended after checks actually run.
