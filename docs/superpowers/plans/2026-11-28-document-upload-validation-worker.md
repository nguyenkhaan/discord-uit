# Document Upload Validation Worker Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Move verified document uploads from `SCANNING` to `READY` asynchronously and enqueue their existing classification flow.

**Architecture:** A scheduled Spring worker locks one pending media row, rechecks MinIO metadata against the upload record, conditionally copies verified bytes to a server-only stable object key, and finalizes media/submission atomically. Valid objects become `READY` and are enqueued through `ClassificationEventWriter`; missing or mismatched objects become rejected submissions, while transient storage errors receive a retry time so they do not block newer uploads.

**Tech Stack:** Spring Boot 4, Java 17, Spring Data JPA, PostgreSQL, MinIO, React/TypeScript.

**Spec:** `docs/superpowers/specs/2026-11-28-document-upload-validation-worker-design.md`

## Global Constraints

- Do not add an antivirus scanner or external service in this iteration.
- Preserve the existing upload API and MinIO bucket; store original and canonical object keys for retention.
- Do not delete stored objects when verification fails.
- Keep frontend layout unchanged; poll existing submission data only while a media item is `SCANNING`.
- The generated API contract already includes `SCANNING`; no new API route is introduced.

## Review Focus

- A MinIO outage must leave a row retryable rather than falsely marking it ready or rejected.
- Missing or changed objects must never reach classification.
- A still-valid presigned PUT must not be able to change the bytes used by classification after verification.
- Two backend instances must not finalize the same row concurrently.
- A persistent failure on an old row must not starve newer submissions.
- A failed verification must be visible as a rejected submission and remain eligible for the existing resubmit flow.

---

### Task 1: Finalize uploads through a scheduled integrity worker

**Files:**
- Create: `app/backend/src/main/java/com/cloudian/backend/modules/document/DocumentUploadValidationWorker.java`
- Create or modify: `app/backend/src/main/java/com/cloudian/backend/modules/document/DocumentUploadIntegrityValidator.java`
- Create: `app/backend/src/main/java/com/cloudian/backend/exceptions/StorageObjectNotFoundException.java`
- Create: `app/backend/src/main/java/com/cloudian/backend/exceptions/StorageObjectChangedException.java`
- Create: `app/backend/src/main/resources/db/migration/V20261128_02__add_media_scan_completed_at.sql`
- Create: `app/backend/src/main/resources/db/migration/V20261128_03__support_upload_snapshots_and_retries.sql`
- Modify: `app/backend/src/main/java/com/cloudian/backend/repositories/MediaRepository.java`
- Modify: `app/backend/src/main/java/com/cloudian/backend/repositories/DocumentSubmissionRepository.java`
- Modify: `app/backend/src/main/java/com/cloudian/backend/models/Media.java`
- Modify: `app/backend/src/main/java/com/cloudian/backend/services/StorageService.java`
- Modify: `app/backend/src/main/resources/application-classification.properties`
- Modify: `app/backend/src/main/java/com/cloudian/backend/modules/document/DocumentService.java`
- Modify: `app/backend/src/main/java/com/cloudian/backend/modules/document/DocumentResubmissionService.java`

**Interfaces:**
- Consumes: `MediaStatus.SCANNING`, `DocumentSubmissionStatus.PENDING_PROCESSING`, `StorageService.statObject`, and `ClassificationEventWriter.enqueue`.
- Produces: a scheduled transition `SCANNING → READY` plus classification outbox creation, or a terminal verification rejection that can be resubmitted.

**Acceptance Criteria:**
- A matching object is marked `READY`, gets `scan_completed_at`, and is enqueued for classification once.
- Classification reads a server-only snapshot whose source ETag was conditionally matched; the original upload key is retained for phase 8 cleanup.
- An object that is absent or whose size, MIME type, ETag, or signature differs is rejected and is not enqueued.
- Transient storage failures leave state `SCANNING` with a retry time so newer rows can proceed.
- A row lock with `SKIP LOCKED` prevents concurrent workers from processing the same media row.
- Concurrent completion requests cannot overwrite a state already changed by the worker.
- Verification rejections receive `purge_at = rejection_time + 90 days`.

- [x] Add a reusable integrity validator for size, MIME type, and PDF/Office signatures; use it in both `completeUpload` and the worker.
- [x] Add a repository query that locks the next `SCANNING` media row with `FOR UPDATE SKIP LOCKED`, plus a query to find its pending submission.
- [x] Preserve a distinct not-found storage exception from `StorageService.statObject`; keep other storage exceptions retryable.
- [x] Add a conditional `QUARANTINED → SCANNING` transition so duplicate completion cannot overwrite worker state.
- [x] Add the nullable `media.scan_completed_at` migration; the entity already maps the completion timestamp.
- [x] Add persisted retry time and original upload key fields, backfilling existing media keys for retention.
- [x] Conditionally copy verified source bytes to a server-only stable object key before moving media to `READY`.
- [x] Set a retry time on transient storage errors so a failing old row does not starve other submissions.
- [x] Implement a scheduled transactional worker that rechecks object metadata and ETag, snapshots verified bytes, marks media `READY`, sets completion time, and enqueues classification in the same transaction.
- [x] On permanent verification failure, mark media and submission `REJECTED`, store a generic reason, set scan completion time and a 90-day purge deadline, without deleting the object.
- [x] Read the storage prefix with `readNBytes` to avoid rejecting valid short reads.
- [x] Configure the polling delay in `application-classification.properties`.
- [x] Run `./gradlew compileJava`.

### Task 2: Show processing and verification failure accurately

**Files:**
- Modify: `app/frontend/src/features/documents/document.type.ts`
- Modify: `app/frontend/src/features/documents/document.hooks.ts`
- Modify: `app/frontend/src/features/documents/pages/DocumentUploadPage.tsx`

**Interfaces:**
- Consumes: existing submission response fields `mediaStatus`, `submissionStatus`, and `rejectionReason`.
- Produces: a status label that distinguishes scanning and verified upload from verification rejection, and polls while a submission is scanning.

**Acceptance Criteria:**
- `SCANNING` is represented by the frontend media type.
- A verification-rejected submission displays the existing rejection reason and can use the existing resubmit flow.
- No frontend API endpoint or layout is added.

- [x] Add `SCANNING` to the frontend media status union.
- [x] Poll the existing contributor submissions query every five seconds while any media remains `SCANNING`.
- [x] Show a neutral verified-file label after validation without claiming classification is still running.
- [x] Adjust the existing submission status label for scanning and verification rejection.
- [x] Run `bun run type-check`, `bun run build`, and targeted ESLint for the changed frontend files.

### Task 3: Update the phase checkpoint and commit

**Files:**
- Modify: `docs/plans/phase_05.md`
- Include: both implementation tasks above.

- [x] Replace the checkpoint that says no upload worker exists with the implemented integrity-worker behavior and state clearly that this worker does not scan for malware.
- [x] Update phase 8 retention notes to purge both canonical and retained upload object keys when they differ.
- [x] Record that malware scanning remains deferred by the user's chosen scope, despite the phase 5.2 malware-scanning requirement.
- [x] Run `git diff --check` and review the staged file list, preserving unrelated changes.
- [x] Commit as `feat(document): add upload integrity worker` under the configured Git identity; do not push.
