CREATE INDEX IF NOT EXISTS idx_document_owner_created_at
    ON public.document (uploaded_by_user_id, created_at DESC, id DESC)
    WHERE removed_at IS NULL AND visibility_status <> 'REMOVED';

CREATE INDEX IF NOT EXISTS idx_document_submission_latest
    ON public.document_submission (document_id, submitted_at DESC, id DESC);
