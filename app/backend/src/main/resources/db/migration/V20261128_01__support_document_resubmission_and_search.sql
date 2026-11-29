BEGIN;

ALTER TABLE public.document_submission
    ADD COLUMN IF NOT EXISTS media_id uuid,
    ADD COLUMN IF NOT EXISTS submission_title text,
    ADD COLUMN IF NOT EXISTS submission_description text,
    ADD COLUMN IF NOT EXISTS submission_slug text;

UPDATE public.document_submission AS submission
SET media_id = document.media_id,
    submission_title = document.title,
    submission_description = document.description,
    submission_slug = document.slug
FROM public.document AS document
WHERE document.id = submission.document_id
  AND (submission.media_id IS NULL OR submission.submission_title IS NULL OR submission.submission_slug IS NULL);

ALTER TABLE public.document_submission
    ALTER COLUMN media_id SET NOT NULL,
    ALTER COLUMN submission_title SET NOT NULL,
    ALTER COLUMN submission_slug SET NOT NULL;

DO $migration$
BEGIN
    IF NOT EXISTS (
        SELECT 1 FROM pg_constraint WHERE conname = 'fk_document_submission_media'
    ) THEN
        ALTER TABLE public.document_submission
            ADD CONSTRAINT fk_document_submission_media
            FOREIGN KEY (media_id) REFERENCES public.media (id);
    END IF;
END
$migration$;

CREATE INDEX IF NOT EXISTS idx_document_title_fts
    ON public.document USING gin (to_tsvector('simple', coalesce(title, '')));

CREATE INDEX IF NOT EXISTS idx_agent_classification_ocr_fts
    ON public.agent_classification USING gin (to_tsvector('simple', coalesce(ocr_text, '')));

CREATE INDEX IF NOT EXISTS idx_document_tag_tag_document
    ON public.document_tag (tag_id, document_id);

CREATE INDEX IF NOT EXISTS idx_document_collection_collection_document
    ON public.document_collection (collection_id, document_id);

CREATE INDEX IF NOT EXISTS idx_document_submission_document_latest
    ON public.document_submission (document_id, submitted_at DESC, id DESC);

CREATE INDEX IF NOT EXISTS idx_agent_classification_submission
    ON public.agent_classification (document_submission_id);

COMMIT;
