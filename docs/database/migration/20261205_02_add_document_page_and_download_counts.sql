-- Add nullable page_count to media (extracted by AI worker) and download_count to document.
ALTER TABLE public.media
    ADD COLUMN IF NOT EXISTS page_count INTEGER;

ALTER TABLE public.document
    ADD COLUMN IF NOT EXISTS download_count BIGINT NOT NULL DEFAULT 0;
