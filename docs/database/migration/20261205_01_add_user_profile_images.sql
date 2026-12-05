-- Add nullable MinIO object keys for user avatar and profile cover image.
ALTER TABLE public.user_account
    ADD COLUMN IF NOT EXISTS avatar_url TEXT,
    ADD COLUMN IF NOT EXISTS cover_image_url TEXT;
