-- Library search only matches title, collection and tag, so extracted document text is no longer stored.
-- The varchar(255) column also rejected real extraction results and left classification runs stuck.
BEGIN;

DROP INDEX IF EXISTS public.idx_agent_classification_ocr_fts;

ALTER TABLE public.agent_classification
    DROP COLUMN IF EXISTS ocr_text;

COMMIT;
