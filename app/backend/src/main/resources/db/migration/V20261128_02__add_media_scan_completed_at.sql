BEGIN;

ALTER TABLE public.media
    ADD COLUMN IF NOT EXISTS scan_completed_at timestamptz;

COMMIT;
