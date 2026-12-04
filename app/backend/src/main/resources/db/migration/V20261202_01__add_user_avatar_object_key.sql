BEGIN;

ALTER TABLE user_account
    ADD COLUMN IF NOT EXISTS avatar_object_key VARCHAR(500);

COMMIT;
