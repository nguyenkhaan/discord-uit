ALTER TABLE public.forum_post
    ADD COLUMN IF NOT EXISTS cover_image_key TEXT;

CREATE TABLE IF NOT EXISTS public.forum_post_media (
    id UUID PRIMARY KEY,
    post_id UUID REFERENCES public.forum_post(id),
    uploader_user_id UUID NOT NULL REFERENCES public.user_account(id),
    object_key TEXT NOT NULL,
    mime_type TEXT NOT NULL,
    size_bytes INTEGER NOT NULL CHECK (size_bytes > 0),
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_forum_post_media_post_id
    ON public.forum_post_media (post_id);
