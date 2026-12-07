BEGIN;

ALTER TABLE public.classification_run
    DROP CONSTRAINT IF EXISTS chk_classification_run_status;

ALTER TABLE public.classification_run
    ADD CONSTRAINT chk_classification_run_status
    CHECK (status IN ('QUEUED', 'RUNNING', 'SUCCEEDED', 'FAILED', 'DEAD_LETTER', 'CANCELLED'));

ALTER TABLE public.classification_job
    DROP CONSTRAINT IF EXISTS chk_classification_job_status;

ALTER TABLE public.classification_job
    ADD CONSTRAINT chk_classification_job_status
    CHECK (status IN ('PROCESSING', 'RESULT_PENDING', 'PUBLISHED', 'CANCELLED'));

COMMIT;
