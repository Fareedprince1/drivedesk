-- =====================================================================
-- GYM DRIVING SCHOOL - PRODUCTION CLEANUP & DEPLOY-READY SCRIPT
-- Idempotent script: run in Supabase Dashboard -> SQL Editor -> Run.
--
-- IMPORTANT: Before running this on an empty database, create your
-- primary school Admin account first (via /login "Create Account" or
-- Supabase Dashboard -> Authentication -> Users -> Add user with
-- "Auto Confirm User" checked).
--
-- What this script does safely:
--   1. Detects (or backfills from earliest auth.users) the primary Admin.
--   2. Purges any non-primary test-tenant rows in FK-safe order.
--   3. Deduplicates legacy packages and restores clean canonical defaults
--      if the primary Admin has no packages, offers, or school_videos yet
--      (preserving your uploaded Storage clip/poster URL for video-04).
--   4. Locks anonymous public catalog reads (packages, offers,
--      school_videos) strictly to the primary Admin UUID literal.
--   5. Prints a post-cleanup audit summary of table counts & auth users.
-- =====================================================================

DROP FUNCTION IF EXISTS public.get_primary_school_admin_id() CASCADE;

-- Ensure public.landing_settings table exists for multi-device Landing CMS & phone sync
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

DROP POLICY IF EXISTS "School tenant read landing_settings" ON public.landing_settings;
CREATE POLICY "School tenant read landing_settings" ON public.landing_settings
    FOR SELECT TO authenticated
    USING (
        admin_id = public.get_school_admin_id()
        OR admin_id = auth.uid()
    );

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

DO $$
DECLARE
    primary_admin_id UUID;
    primary_email TEXT;
    legacy_basic_id UUID := 'e507a7af-314c-4aff-afd1-ca0b37f72973'::uuid;
    canonical_basic_id UUID := '10000000-0000-4000-8000-000000000001'::uuid;
BEGIN
    SELECT user_id INTO primary_admin_id
    FROM public.user_roles
    WHERE role = 'admin'
    ORDER BY created_at ASC
    LIMIT 1;

    -- Safety fallback if an Admin user was created directly in auth.users without role row
    IF primary_admin_id IS NULL THEN
        SELECT id, email INTO primary_admin_id, primary_email
        FROM auth.users
        ORDER BY created_at ASC
        LIMIT 1;

        IF primary_admin_id IS NOT NULL THEN
            INSERT INTO public.user_roles (user_id, role, school_admin_id, email, admin_email)
            VALUES (primary_admin_id, 'admin', primary_admin_id, primary_email, primary_email)
            ON CONFLICT (user_id) DO UPDATE SET
                role = 'admin',
                school_admin_id = primary_admin_id;
        END IF;
    END IF;

    IF primary_admin_id IS NULL THEN
        RAISE EXCEPTION 'No users exist in auth.users yet. Create your Admin account first (via /login or Authentication -> Users), then re-run this script.';
    END IF;

    -- Ensure primary Admin settings row exists
    INSERT INTO public.settings (
        admin_id, school_name, address, phone, gst_number,
        receipt_footer_text, slot_length, cancellation_cutoff_hours,
        absent_consumes_class, default_package_validity_days
    )
    SELECT
        primary_admin_id, 'Gym Driving School', 'Ballari, Karnataka',
        '+91 98765 43210', '',
        'Thank you for choosing Gym Driving School. Safe driving begins here! Terms & conditions apply.',
        30, 3, true, 90
    WHERE NOT EXISTS (
        SELECT 1 FROM public.settings WHERE admin_id = primary_admin_id
    );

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

    -- Purge test-tenant packages, videos, settings, and landing_settings
    DELETE FROM public.packages WHERE admin_id IS DISTINCT FROM primary_admin_id;
    DELETE FROM public.school_videos WHERE admin_id IS DISTINCT FROM primary_admin_id;
    DELETE FROM public.settings WHERE admin_id IS DISTINCT FROM primary_admin_id;
    DELETE FROM public.landing_settings WHERE admin_id IS DISTINCT FROM primary_admin_id;

    -- Clean up non-primary offers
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

    -- Seed canonical packages if primary Admin currently has none
    IF NOT EXISTS (SELECT 1 FROM public.packages WHERE admin_id = primary_admin_id) THEN
        INSERT INTO public.packages (id, admin_id, name, vehicle_type, total_classes, fee, validity_days, description, is_active)
        VALUES
            ('10000000-0000-4000-8000-000000000001'::uuid, primary_admin_id, 'Basic Car Training (10 Days Refresher)', 'car', 10, 5000.00, 45, '10 practical classes (30 min each). Ideal for beginners to learn car control and steering basics.', true),
            ('10000000-0000-4000-8000-000000000002'::uuid, primary_admin_id, 'Four-Wheeler Comprehensive', 'car', 20, 8000.00, 60, '20 classes (30 min each). Complete end-to-end practical curriculum including hill start, reverse, and highway driving.', true),
            ('10000000-0000-4000-8000-000000000003'::uuid, primary_admin_id, 'Car + Licence Complete Package', 'car', 20, 12000.00, 90, '20 practical classes + complete RTO documentation assistance, slot booking, and test day vehicle assistance.', true),
            ('10000000-0000-4000-8000-000000000004'::uuid, primary_admin_id, 'Two-Wheeler Training', 'bike', 10, 4000.00, 30, '10 classes (30 min each). Balance, clutch coordination, traffic etiquette, and figure-8 training for RTO test.', true)
        ON CONFLICT (id) DO NOTHING;
    END IF;

    -- Seed offers if primary Admin currently has none
    IF NOT EXISTS (SELECT 1 FROM public.offers WHERE admin_id = primary_admin_id) THEN
        INSERT INTO public.offers (id, admin_id, slug, title, badge, description, eligibility, terms, status, benefit_type, discount_percent, discount_amount, applicable_package_ids, cta_text, sort_order)
        VALUES
            ('offer-birthday-month', primary_admin_id, 'birthday-month', 'Birthday Month Offer', '10% Off • Active', 'Celebrate your birthday month with 10% off the full course fee when you join as a new learner.', 'New customer enrolling during their birthday month (valid ID / DOB proof confirmed at admission).', '10% discount applies once on the full standard package fee. Cannot be combined with another fee discount.', 'published', 'percentage_discount', 10, NULL, '[]'::jsonb, 'Enquire about this offer', 1),
            ('offer-friend-family', primary_admin_id, 'friend-family', 'Join With a Friend or Family Member', 'Buddy Savings', 'Both learners receive a fixed fee discount when enrolling together with a friend or family member.', 'Two learners enrolling together who link their admissions under this paired offer.', 'Fixed discount is applied once to each learner after both paired enrolments are confirmed.', 'draft', 'fixed_discount', 0, NULL, '[]'::jsonb, 'Enquire about this offer', 2),
            ('offer-pay-in-two', primary_admin_id, 'pay-in-two', 'Learn Now, Pay in Two', 'Split Payment', 'Start training immediately by paying 50% at admission and the remaining 50% before the second half of your course.', 'Available on eligible training packages with total course fee unchanged.', 'First 50% payable at admission; second 50% due prior to commencing the second half of scheduled classes.', 'published', 'installment_plan', 0, NULL, '[]'::jsonb, 'Enquire about this offer', 3),
            ('offer-schedule-change', primary_admin_id, 'one-time-schedule-change', 'One-Time Schedule Change', 'Flexible Slot', 'Move one booked lesson to another available instructor and vehicle slot with at least 24 hours’ notice.', 'Enrolled learners requesting a one-time slot move at least 24 hours before the lesson.', 'Valid for one reschedule per enrolment subject to instructor and vehicle availability with 24h+ notice.', 'published', 'schedule_change', 0, NULL, '[]'::jsonb, 'Enquire about this offer', 4),
            ('offer-everyday-route', primary_admin_id, 'everyday-route', 'Practise Your Everyday Route', 'Local Route', 'Request practice on your familiar daily commute route during a regular scheduled driving lesson.', 'Enrolled learners requesting a safe local route approved by their assigned instructor.', 'Standard lesson duration and total package class count remain unchanged; subject to instructor approval.', 'draft', 'route_practice', 0, NULL, '[]'::jsonb, 'Enquire about this offer', 5)
        ON CONFLICT (id) DO NOTHING;
    END IF;

    -- Seed homepage & gallery videos if primary Admin currently has none (includes live uploaded clip for video-04)
    IF NOT EXISTS (SELECT 1 FROM public.school_videos WHERE admin_id = primary_admin_id) THEN
        INSERT INTO public.school_videos (id, admin_id, sort_order, title, duration, orientation, status, featured_on_homepage, video_url, poster_url, description)
        VALUES
            ('video-01', primary_admin_id, 1, 'School video 01', '0:25', 'portrait', 'published', true, '/videos/school-video-01.mp4?v=2', '/videos/school-video-01.jpg?v=2', 'First moves, steering hold and mirror checks before starting on Ballari roads.'),
            ('video-02', primary_admin_id, 2, 'School video 02', '0:36', 'portrait', 'published', true, '/videos/school-video-02.mp4?v=2', '/videos/school-video-02.jpg?v=2', 'Smooth clutch release and slow-speed traffic control in a dual-control car.'),
            ('video-03', primary_admin_id, 3, 'School video 03', '0:35', 'portrait', 'published', true, '/videos/school-video-03.mp4?v=2', '/videos/school-video-03.jpg?v=2', 'Turning, lane discipline and everyday road confidence.'),
            ('video-04', primary_admin_id, 4, 'School video 04', '1:40', 'portrait', 'published', true, 'https://bjdjjnkqzkopfyqisspx.supabase.co/storage/v1/object/public/school-videos/0a62be54-ee6c-4642-8114-acca23326745/clips/1796831865169-whatsapp-video-2026-12-07-at-5.19.39-pm.mp4', 'https://bjdjjnkqzkopfyqisspx.supabase.co/storage/v1/object/public/school-videos/0a62be54-ee6c-4642-8114-acca23326745/posters/1796831889940-whatsapp-video-2026-12-07-at-5.19.39-pm-poster.jpg', NULL)
        ON CONFLICT (id) DO NOTHING;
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

    EXECUTE 'DROP POLICY IF EXISTS "Public read landing_settings" ON public.landing_settings';
    EXECUTE format(
        'CREATE POLICY "Public read landing_settings" ON public.landing_settings FOR SELECT TO anon USING (admin_id = %L::uuid)',
        primary_admin_id
    );
END $$;

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
        BEGIN
            ALTER PUBLICATION supabase_realtime ADD TABLE public.landing_settings;
        EXCEPTION WHEN duplicate_object THEN NULL;
        END;
    END IF;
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
UNION ALL SELECT 'landing_settings', COUNT(*) FROM public.landing_settings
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
