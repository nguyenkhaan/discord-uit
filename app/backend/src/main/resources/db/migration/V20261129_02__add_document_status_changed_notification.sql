-- Allow notification.kind = 'DOCUMENT_STATUS_CHANGED' whether the column is guarded by a CHECK
-- constraint or backed by a Postgres enum type; the base schema predates these migrations.
DO $migration$
DECLARE
    kind_type text;
    kind_udt text;
    constraint_name text;
BEGIN
    SELECT data_type, udt_name
    INTO kind_type, kind_udt
    FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'notification' AND column_name = 'kind';

    IF kind_type = 'USER-DEFINED' THEN
        EXECUTE format('ALTER TYPE public.%I ADD VALUE IF NOT EXISTS %L',
                kind_udt, 'DOCUMENT_STATUS_CHANGED');
        RETURN;
    END IF;

    FOR constraint_name IN
        SELECT con.conname
        FROM pg_constraint con
        JOIN pg_class rel ON rel.oid = con.conrelid
        JOIN pg_namespace nsp ON nsp.oid = rel.relnamespace
        WHERE nsp.nspname = 'public'
          AND rel.relname = 'notification'
          AND con.contype = 'c'
          AND pg_get_constraintdef(con.oid) ILIKE '%kind%'
    LOOP
        EXECUTE format('ALTER TABLE public.notification DROP CONSTRAINT %I', constraint_name);
    END LOOP;

    ALTER TABLE public.notification
        ADD CONSTRAINT chk_notification_kind
        CHECK (kind IN (
            'SERVER_INVITATION',
            'ADMIN_MESSAGE',
            'DOCUMENT_REJECTED',
            'DOCUMENT_STATUS_CHANGED',
            'DOCUMENT_REPORTED',
            'FORUM_POST_APPROVED'
        ));
END
$migration$;
