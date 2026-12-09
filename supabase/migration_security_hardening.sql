-- =====================================================================
-- GYM DRIVING SCHOOL - SECURITY & TENANT ISOLATION HARDENING MIGRATION
-- Idempotent migration: run in Supabase SQL Editor.
-- Safe backfill preserves existing school data while closing:
--   1. user_roles self-escalation & client admin signup promotion
--   2. OR admin_id IS NULL cross-tenant exposure on private tables
--   3. Open storage.objects writes on school-videos bucket
--   4. Unvalidated anon inserts on enquiries
-- =====================================================================

-- 1. Safe helper to check whether current authenticated user is a school Admin
CREATE OR REPLACE FUNCTION public.is_school_admin()
RETURNS BOOLEAN AS $$
    SELECT EXISTS (
        SELECT 1
        FROM public.user_roles
        WHERE user_id = auth.uid() AND role = 'admin'
    );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- 2. Backfill any legacy NULL admin_id rows to the primary school admin before locking policies
DO $$
DECLARE
    primary_admin_id UUID;
BEGIN
    SELECT user_id INTO primary_admin_id
    FROM public.user_roles
    WHERE role = 'admin'
    ORDER BY created_at ASC
    LIMIT 1;

    IF primary_admin_id IS NOT NULL THEN
        UPDATE settings SET admin_id = primary_admin_id WHERE admin_id IS NULL;
        UPDATE packages SET admin_id = primary_admin_id WHERE admin_id IS NULL;
        UPDATE candidates SET admin_id = primary_admin_id WHERE admin_id IS NULL;
        UPDATE enrollments SET admin_id = primary_admin_id WHERE admin_id IS NULL;
        UPDATE instructors SET admin_id = primary_admin_id WHERE admin_id IS NULL;
        UPDATE instructor_leaves SET admin_id = primary_admin_id WHERE admin_id IS NULL;
        UPDATE vehicles SET admin_id = primary_admin_id WHERE admin_id IS NULL;
        UPDATE payments SET admin_id = primary_admin_id WHERE admin_id IS NULL;
        UPDATE appointments SET admin_id = primary_admin_id WHERE admin_id IS NULL;
        UPDATE holidays SET admin_id = primary_admin_id WHERE admin_id IS NULL;
        UPDATE rto_tracking SET admin_id = primary_admin_id WHERE admin_id IS NULL;
        UPDATE rto_stage_history SET admin_id = primary_admin_id WHERE admin_id IS NULL;
        UPDATE expenses SET admin_id = primary_admin_id WHERE admin_id IS NULL;
        UPDATE candidate_notes SET admin_id = primary_admin_id WHERE admin_id IS NULL;
        UPDATE activity_log SET admin_id = primary_admin_id WHERE admin_id IS NULL;
        UPDATE renewal_cases SET admin_id = primary_admin_id WHERE admin_id IS NULL;
        UPDATE offers SET admin_id = primary_admin_id WHERE admin_id IS NULL;
        UPDATE school_videos SET admin_id = primary_admin_id WHERE admin_id IS NULL;
    END IF;
END $$;

-- 3. Harden user_roles RLS (prevent Staff or outsiders from promoting themselves to Admin)
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Open user_roles for authenticated" ON public.user_roles;
DROP POLICY IF EXISTS "Users can read own role" ON public.user_roles;
DROP POLICY IF EXISTS "Users can insert own role" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can view all roles" ON public.user_roles;
DROP POLICY IF EXISTS "Admins can manage roles" ON public.user_roles;
DROP POLICY IF EXISTS "Users read own role or school staff" ON public.user_roles;
DROP POLICY IF EXISTS "Staff self-register only as staff" ON public.user_roles;
DROP POLICY IF EXISTS "Admins manage own school staff roles" ON public.user_roles;

CREATE POLICY "Users read own role or school staff" ON public.user_roles
    FOR SELECT TO authenticated
    USING (
        auth.uid() = user_id
        OR (public.is_school_admin() AND school_admin_id = auth.uid())
    );

CREATE POLICY "Staff self-register only as staff" ON public.user_roles
    FOR INSERT TO authenticated
    WITH CHECK (
        auth.uid() = user_id
        AND role = 'staff'
    );

CREATE POLICY "Admins manage own school staff roles" ON public.user_roles
    FOR UPDATE TO authenticated
    USING (
        public.is_school_admin()
        AND school_admin_id = auth.uid()
        AND user_id <> auth.uid()
    )
    WITH CHECK (
        public.is_school_admin()
        AND school_admin_id = auth.uid()
        AND role = 'staff'
    );

-- 4. Lock auth signup trigger so only the very first bootstrap account can become 'admin'
CREATE OR REPLACE FUNCTION public.handle_new_user_signup()
RETURNS TRIGGER AS $$
DECLARE
    admin_exists BOOLEAN;
    admin_mail text;
    target_admin_id UUID;
BEGIN
    SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE role = 'admin') INTO admin_exists;
    admin_mail := LOWER(TRIM(COALESCE(NEW.raw_user_meta_data->>'admin_email', '')));

    IF NOT admin_exists THEN
        -- First account bootstrap becomes the school Admin
        INSERT INTO public.user_roles (user_id, role, school_admin_id, email, admin_email)
        VALUES (NEW.id, 'admin', NEW.id, NEW.email, NEW.email)
        ON CONFLICT (user_id) DO NOTHING;

        INSERT INTO public.settings (
            admin_id, school_name, address, phone, gst_number,
            receipt_footer_text, slot_length, cancellation_cutoff_hours,
            absent_consumes_class, default_package_validity_days
        ) VALUES (
            NEW.id, 'Gym Driving School', 'Ballari, Karnataka',
            '+91 98765 43210', '',
            'Thank you for choosing Gym Driving School. Safe driving begins here! Terms & conditions apply.',
            30, 3, true, 90
        )
        ON CONFLICT DO NOTHING;
    ELSE
        -- Subsequent signups are always provisioned as 'staff' linked to their school admin
        SELECT user_id INTO target_admin_id
        FROM public.user_roles
        WHERE LOWER(email) = admin_mail AND role = 'admin'
        LIMIT 1;

        IF target_admin_id IS NULL THEN
            SELECT user_id INTO target_admin_id
            FROM public.user_roles
            WHERE role = 'admin'
            ORDER BY created_at ASC
            LIMIT 1;
        END IF;

        INSERT INTO public.user_roles (user_id, role, school_admin_id, email, admin_email)
        VALUES (NEW.id, 'staff', COALESCE(target_admin_id, NEW.id), NEW.email, admin_mail)
        ON CONFLICT (user_id) DO NOTHING;
    END IF;

    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user_signup();

-- 5. Tighten tenant isolation on private operational tables (no cross-tenant admin_id IS NULL read/write)
DO $$
DECLARE
    tbl TEXT;
    tables TEXT[] := ARRAY[
        'settings', 'candidates', 'enrollments', 'instructors', 'instructor_leaves',
        'vehicles', 'payments', 'appointments', 'holidays', 'rto_tracking',
        'rto_stage_history', 'expenses', 'candidate_notes', 'activity_log',
        'renewal_cases', 'offers', 'school_videos', 'packages'
    ];
BEGIN
    FOREACH tbl IN ARRAY tables LOOP
        EXECUTE format('DROP POLICY IF EXISTS "School tenant access" ON %I', tbl);
        EXECUTE format('DROP POLICY IF EXISTS "School tenant access %s" ON %I', tbl, tbl);
        EXECUTE format(
            'CREATE POLICY "School tenant access %s" ON %I FOR ALL TO authenticated ' ||
            'USING (admin_id = public.get_school_admin_id() OR admin_id = auth.uid()) ' ||
            'WITH CHECK (admin_id = public.get_school_admin_id() OR admin_id = auth.uid())',
            tbl, tbl
        );
    END LOOP;
END $$;

-- 6. Validate anonymous public enquiry submissions (force status = 'new' and non-empty name/phone)
DROP POLICY IF EXISTS "Public anonymous insert enquiries" ON enquiries;
CREATE POLICY "Public anonymous insert enquiries" ON enquiries
    FOR INSERT TO anon, authenticated
    WITH CHECK (
        status = 'new'
        AND service_type IN ('training', 'licence_renewal')
        AND full_name IS NOT NULL
        AND length(trim(full_name)) >= 2
        AND phone IS NOT NULL
        AND length(regexp_replace(phone, '[^0-9]', '', 'g')) >= 10
    );

-- Keep authenticated school staff/admin able to claim unowned public enquiries (admin_id IS NULL)
DROP POLICY IF EXISTS "School tenant access enquiries" ON enquiries;
CREATE POLICY "School tenant access enquiries" ON enquiries
    FOR ALL TO authenticated
    USING (
        admin_id = public.get_school_admin_id()
        OR admin_id = auth.uid()
        OR admin_id IS NULL
    )
    WITH CHECK (
        admin_id = public.get_school_admin_id()
        OR admin_id = auth.uid()
        OR admin_id IS NULL
    );

-- 7. Restrict school-videos Storage bucket mutations to Admins only (public reads remain enabled)
DROP POLICY IF EXISTS "Authenticated upload school-videos storage" ON storage.objects;
CREATE POLICY "Authenticated upload school-videos storage" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (
        bucket_id = 'school-videos'
        AND public.is_school_admin()
    );

DROP POLICY IF EXISTS "Authenticated update school-videos storage" ON storage.objects;
CREATE POLICY "Authenticated update school-videos storage" ON storage.objects
    FOR UPDATE TO authenticated
    USING (
        bucket_id = 'school-videos'
        AND public.is_school_admin()
    )
    WITH CHECK (
        bucket_id = 'school-videos'
        AND public.is_school_admin()
    );

DROP POLICY IF EXISTS "Authenticated delete school-videos storage" ON storage.objects;
CREATE POLICY "Authenticated delete school-videos storage" ON storage.objects
    FOR DELETE TO authenticated
    USING (
        bucket_id = 'school-videos'
        AND public.is_school_admin()
    );
