# Document Upload Validation Worker Design

## Intent

Complete the existing document upload path so media does not remain in `SCANNING` after the upload endpoint has verified the object. A backend worker should confirm the stored object is still the one that was uploaded, then release it to the existing OCR/classification flow.

## Goals

- Process document submissions whose media is `SCANNING` and submission is `PENDING_PROCESSING`.
- Recheck object existence, size, declared MIME type, verified ETag, and supported file signature.
- Copy verified bytes to a server-only stable object key, retaining the original upload key for phase 8 retention, so a still-valid presigned PUT cannot change bytes after verification.
- On success, point media at the stable object, set it to `READY`, set `scan_completed_at`, and enqueue classification in the same database transaction.
- On missing or mismatched content, set media and submission to `REJECTED`, save a generic verification failure reason and a 90-day purge deadline, and do not enqueue classification.
- Retry transient storage errors without marking the file ready or rejected, while allowing other due uploads to proceed.

## Non-goals and constraints

- This worker does not perform malware scanning, sandboxing, document rewriting, or OCR. The selected scope is upload-integrity verification only.
- Keep the existing API and MinIO bucket. Use the current Spring scheduler, MinIO `StorageService`, persisted media state, and `ClassificationEventWriter`.
- Do not modify the frontend layout. Poll the existing submission query only while media is `SCANNING`, and show accurate verification states.
- Keep a rejected object private; do not delete storage objects as part of this worker.
- The selected scope is integrity validation only; this worker does not scan for malware.

## Approaches

- **Selected — scheduled integrity worker:** poll persisted `SCANNING` rows, lock each row while verifying its stored object, snapshot it under a server-only key, then transition and enqueue atomically. This reuses existing infrastructure and does not add a service dependency.
- **ClamAV sidecar:** scan document bytes for known malware before releasing them. This adds meaningful malware detection but requires a daemon, container configuration, and scanner outage handling; it was not selected for this iteration.
- **Synchronous completion:** verify and mark ready in the upload-completion request. This avoids a worker but makes the request responsible for the full processing transition and diverges from the existing `SCANNING` state.

## Behavior

`DocumentService.completeUpload` remains responsible for confirming that the upload exists and passes its initial metadata/signature checks. Its transition to `SCANNING` is conditional on the row still being `QUARANTINED`. The scheduled worker rechecks the source object, conditionally copies it to `documents/verified/<media-id>.<extension>`, verifies the copy, changes the canonical object key, records completion time, and creates the existing classification run/outbox event. The original upload key remains stored for phase 8 retention. Missing or changed content is rejected with a 90-day purge deadline; transient storage errors set a retry time so other uploads can proceed.

## Acceptance

- A valid uploaded object moves from `SCANNING` to `READY` and receives exactly one classification run.
- Classification reads a server-only verified snapshot, not the still-valid presigned upload key.
- Missing or altered objects never reach OCR/classification and are visible to the uploader as a failed submission.
- The uploader page refreshes while a submission remains `SCANNING`, then stops once the media verification reaches a terminal state.
- A temporary MinIO outage leaves the media in `SCANNING` for a later retry.
- Concurrent worker executions do not process the same media row at the same time.
- Concurrent completion requests cannot overwrite a state already advanced by the worker.
