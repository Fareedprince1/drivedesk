-- =====================================================================
-- GYM DRIVING SCHOOL - PUBLIC LANDING PAGE CMS SETTINGS CLOUD SYNC
-- Idempotent migration: run in Supabase SQL Editor.
-- Allows Admin to update public Call number, WhatsApp number, Hero copy,
-- and section toggles in Settings -> Landing Page (CMS) and sync them
-- live across all visitors and devices.
-- =====================================================================

CREATE TABLE IF NOT EXISTS public.landing_settings (
    id TEXT PRIMARY KEY,
    admin_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    config JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_landing_settings_admin_unique
    ON public.landing_settings (admin_id)
    WHERE admin_id IS NOT NULL;

ALTER TABLE public.landing_settings ENABLE ROW LEVEL SECURITY;

-- School Admin & Staff can read their own school CMS settings
DROP POLICY IF EXISTS "School tenant read landing_settings" ON public.landing_settings;
CREATE POLICY "School tenant read landing_settings" ON public.landing_settings
    FOR SELECT TO authenticated
    USING (
        admin_id = public.get_school_admin_id()
        OR admin_id = auth.uid()
    );

-- Only the school Admin can create/update/delete CMS settings
DROP POLICY IF EXISTS "Admin manage landing_settings" ON public.landing_settings;
CREATE POLICY "Admin manage landing_settings" ON public.landing_settings
    FOR ALL TO authenticated
    USING (
        public.is_school_admin()
        AND admin_id = auth.uid()
    )
    WITH CHECK (
        public.is_school_admin()
        AND admin_id = auth.uid()
    );

-- Enable Realtime replication if publication exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
        BEGIN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.landing_settings;
        EXCEPTION WHEN duplicate_object THEN NULL;
        END;
    END IF;
END $$;
