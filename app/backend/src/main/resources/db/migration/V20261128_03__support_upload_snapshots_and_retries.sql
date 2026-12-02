BEGIN;

ALTER TABLE public.media
    ADD COLUMN IF NOT EXISTS upload_object_key varchar(1024),
    ADD COLUMN IF NOT EXISTS validation_retry_at timestamptz;

UPDATE public.media
SET upload_object_key = object_key
WHERE upload_object_key IS NULL;

COMMIT;
