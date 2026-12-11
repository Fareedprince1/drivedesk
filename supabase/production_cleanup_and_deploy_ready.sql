-- =====================================================================
-- GYM DRIVING SCHOOL - PRODUCTION CLEANUP & DEPLOY-READY SCRIPT
-- Idempotent script: run in Supabase Dashboard -> SQL Editor -> Run.
--
-- What this script does safely:
--   1. Detects the primary school Admin account (owner of school_videos
--      / earliest admin in public.user_roles).
--   2. Deletes all orphaned test-tenant junk created by older signup
--      triggers (e.g. duplicate package sets under throwaway accounts).
--   3. Deduplicates legacy packages (merging old 'Basic Car Training'
--      into 'Basic Car Training (10 Days Refresher)' if both exist) and
--      enforces idx_packages_tenant_name_unique.
--   4. Removes redundant global (admin_id IS NULL) offers when the
--      primary school already manages its own offer rows.
--   5. Locks anonymous public catalog reads (packages, offers,
--      school_videos) strictly to the primary school Admin so test
--      accounts can never leak onto the public landing page.
--   6. Prints a post-cleanup audit summary of table counts & auth users.
-- =====================================================================

-- 1. Purge test-tenant rows, dedupe legacy packages, clean orphan roles,
--    and lock anonymous public catalog reads to the primary Admin UUID.
DROP FUNCTION IF EXISTS public.get_primary_school_admin_id() CASCADE;

DO $$
DECLARE
    primary_admin_id UUID;
    legacy_basic_id UUID := 'e507a7af-314c-4aff-afd1-ca0b37f72973'::uuid;
    canonical_basic_id UUID := '10000000-0000-4000-8000-000000000001'::uuid;
BEGIN
    SELECT COALESCE(
        (SELECT user_id FROM public.user_roles WHERE role = 'admin' ORDER BY created_at ASC LIMIT 1),
        (SELECT admin_id FROM public.school_videos WHERE admin_id IS NOT NULL ORDER BY updated_at DESC NULLS LAST LIMIT 1)
    ) INTO primary_admin_id;

    IF primary_admin_id IS NULL THEN
        RAISE EXCEPTION 'No primary school admin found in user_roles or school_videos; aborting cleanup.';
    END IF;

    RAISE NOTICE 'Cleaning database for primary school admin: %', primary_admin_id;

    -- A. Remove orphaned operational data belonging to non-primary test tenants (FK-safe order)
    DELETE FROM public.payments WHERE admin_id IS DISTINCT FROM primary_admin_id;
    DELETE FROM public.appointments WHERE admin_id IS DISTINCT FROM primary_admin_id;
    DELETE FROM public.rto_stage_history WHERE admin_id IS DISTINCT FROM primary_admin_id;
    DELETE FROM public.rto_tracking WHERE admin_id IS DISTINCT FROM primary_admin_id;
    DELETE FROM public.candidate_notes WHERE admin_id IS DISTINCT FROM primary_admin_id;
    DELETE FROM public.renewal_cases WHERE admin_id IS DISTINCT FROM primary_admin_id;
    DELETE FROM public.enrollments WHERE admin_id IS DISTINCT FROM primary_admin_id;
    DELETE FROM public.candidates WHERE admin_id IS DISTINCT FROM primary_admin_id;
    DELETE FROM public.expenses WHERE admin_id IS DISTINCT FROM primary_admin_id;
    DELETE FROM public.activity_log WHERE admin_id IS DISTINCT FROM primary_admin_id;

    -- Keep unowned public website enquiries (admin_id IS NULL), delete only other test tenants' enquiries
    DELETE FROM public.enquiries WHERE admin_id IS NOT NULL AND admin_id <> primary_admin_id;

    -- Break circular instructor <-> vehicle links on test tenants before purging them
    UPDATE public.instructors SET assigned_vehicle_id = NULL WHERE admin_id IS DISTINCT FROM primary_admin_id;
    UPDATE public.vehicles SET assigned_instructor_id = NULL WHERE admin_id IS DISTINCT FROM primary_admin_id;
    DELETE FROM public.instructor_leaves WHERE admin_id IS DISTINCT FROM primary_admin_id;
    DELETE FROM public.instructors WHERE admin_id IS DISTINCT FROM primary_admin_id;
    DELETE FROM public.vehicles WHERE admin_id IS DISTINCT FROM primary_admin_id;
    DELETE FROM public.holidays WHERE admin_id IS DISTINCT FROM primary_admin_id;

    -- Purge test-tenant packages, videos, and settings
    DELETE FROM public.packages WHERE admin_id IS DISTINCT FROM primary_admin_id;
    DELETE FROM public.school_videos WHERE admin_id IS DISTINCT FROM primary_admin_id;
    DELETE FROM public.settings WHERE admin_id IS DISTINCT FROM primary_admin_id;

    -- Clean up non-primary offers (claim global NULL offers only if primary admin has none yet)
    IF EXISTS (SELECT 1 FROM public.offers WHERE admin_id = primary_admin_id) THEN
        DELETE FROM public.offers WHERE admin_id IS DISTINCT FROM primary_admin_id;
    ELSE
        UPDATE public.offers SET admin_id = primary_admin_id WHERE admin_id IS NULL;
        DELETE FROM public.offers WHERE admin_id IS DISTINCT FROM primary_admin_id;
    END IF;

    -- B. Merge legacy 'Basic Car Training' duplicate under primary admin into canonical default if both exist
    IF EXISTS (SELECT 1 FROM public.packages WHERE id = legacy_basic_id AND admin_id = primary_admin_id)
       AND EXISTS (SELECT 1 FROM public.packages WHERE id = canonical_basic_id AND admin_id = primary_admin_id) THEN
        UPDATE public.enrollments SET package_id = canonical_basic_id WHERE package_id = legacy_basic_id;
        UPDATE public.enquiries SET package_id = canonical_basic_id WHERE package_id = legacy_basic_id;
        DELETE FROM public.packages WHERE id = legacy_basic_id;
    END IF;

    -- C. Remove orphaned test 'admin' entries in user_roles (keeps primary Admin and legitimate Staff)
    DELETE FROM public.user_roles
    WHERE user_id <> primary_admin_id
      AND (role = 'admin' OR school_admin_id IS DISTINCT FROM primary_admin_id);

    -- Ensure primary Admin row points to itself
    UPDATE public.user_roles
    SET school_admin_id = primary_admin_id
    WHERE user_id = primary_admin_id;

    -- D. Lock anonymous public reads strictly to the primary school Admin UUID literal
    -- (avoids cross-table RLS lookup issues under PostgREST anon role)
    EXECUTE 'DROP POLICY IF EXISTS "Public read active packages" ON public.packages';
    EXECUTE format(
        'CREATE POLICY "Public read active packages" ON public.packages FOR SELECT TO anon USING (is_active = true AND admin_id = %L::uuid)',
        primary_admin_id
    );

    EXECUTE 'DROP POLICY IF EXISTS "Public read published offers" ON public.offers';
    EXECUTE format(
        'CREATE POLICY "Public read published offers" ON public.offers FOR SELECT TO anon USING (status = ''published'' AND admin_id = %L::uuid)',
        primary_admin_id
    );

    EXECUTE 'DROP POLICY IF EXISTS "Public read published school_videos" ON public.school_videos';
    EXECUTE format(
        'CREATE POLICY "Public read published school_videos" ON public.school_videos FOR SELECT TO anon USING (status = ''published'' AND admin_id = %L::uuid)',
        primary_admin_id
    );
END $$;

-- Ensure package uniqueness per tenant name stays enforced
CREATE UNIQUE INDEX IF NOT EXISTS idx_packages_tenant_name_unique
    ON public.packages (COALESCE(admin_id, '00000000-0000-0000-0000-000000000000'::uuid), LOWER(TRIM(name)));

-- =====================================================================
-- 4. OPTIONAL PRE-LAUNCH WIPE OF PRIMARY SCHOOL TEST DATA
-- Uncomment and run this block ONLY if you want to erase all existing
-- test enquiries, candidates, bookings, payments, renewals & expenses
-- while preserving Settings, Packages, Offers, Videos, Staff, Vehicles
-- and Instructors (same effect as Admin Settings -> Reset Operational Data).
-- =====================================================================
/*
DELETE FROM public.payments;
DELETE FROM public.appointments;
DELETE FROM public.rto_stage_history;
DELETE FROM public.rto_tracking;
DELETE FROM public.candidate_notes;
DELETE FROM public.renewal_cases;
DELETE FROM public.enrollments;
DELETE FROM public.candidates;
DELETE FROM public.expenses;
DELETE FROM public.enquiries;
DELETE FROM public.activity_log;
*/

-- =====================================================================
-- 5. DEPLOY-READINESS AUDIT OUTPUT (Read-Only Summary)
-- =====================================================================
SELECT 'packages' AS table_name, COUNT(*) AS row_count FROM public.packages
UNION ALL SELECT 'offers', COUNT(*) FROM public.offers
UNION ALL SELECT 'school_videos', COUNT(*) FROM public.school_videos
UNION ALL SELECT 'settings', COUNT(*) FROM public.settings
UNION ALL SELECT 'instructors', COUNT(*) FROM public.instructors
UNION ALL SELECT 'vehicles', COUNT(*) FROM public.vehicles
UNION ALL SELECT 'enquiries', COUNT(*) FROM public.enquiries
UNION ALL SELECT 'candidates', COUNT(*) FROM public.candidates
UNION ALL SELECT 'enrollments', COUNT(*) FROM public.enrollments
UNION ALL SELECT 'appointments', COUNT(*) FROM public.appointments
UNION ALL SELECT 'payments', COUNT(*) FROM public.payments
UNION ALL SELECT 'renewal_cases', COUNT(*) FROM public.renewal_cases
UNION ALL SELECT 'expenses', COUNT(*) FROM public.expenses
UNION ALL SELECT 'user_roles', COUNT(*) FROM public.user_roles
ORDER BY table_name;

-- Inspect remaining Auth accounts so you can delete any old test users in
-- Supabase Dashboard -> Authentication -> Users if no longer needed:
SELECT
    u.id,
    u.email,
    COALESCE(r.role, 'unassigned') AS portal_role,
    u.email_confirmed_at IS NOT NULL AS confirmed,
    u.created_at,
    u.last_sign_in_at
FROM auth.users u
LEFT JOIN public.user_roles r ON r.user_id = u.id
ORDER BY u.created_at ASC;
