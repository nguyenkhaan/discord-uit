-- Add message_type to chat_message for call system events (USER | CALL_STARTED | CALL_ENDED)
-- while preserving existing NOT NULL constraints on sender_user_id and client_request_id.
ALTER TABLE public.chat_message
    ADD COLUMN IF NOT EXISTS message_type VARCHAR(32) NOT NULL DEFAULT 'USER';

-- Index for server-side chat search and full-history media/link listing.
CREATE INDEX IF NOT EXISTS idx_chat_message_server_created_at
    ON public.chat_message (server_id, created_at DESC);
