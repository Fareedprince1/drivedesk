-- =====================================================================
-- GYM DRIVING SCHOOL - OFFERS, LICENCE RENEWALS & CAMPAIGN ATTRIBUTION
-- Run this idempotent migration in your Supabase SQL Editor.
-- =====================================================================

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ---------------------------------------------------------------------
-- 1. ENQUIRIES TABLE ENHANCEMENTS (Renewals, Offers, Attribution)
-- ---------------------------------------------------------------------
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS service_type VARCHAR(30) NOT NULL DEFAULT 'training';
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS package_id UUID;
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS licence_expiry_date DATE;
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS expiry_unknown BOOLEAN NOT NULL DEFAULT false;
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS source VARCHAR(50);
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS campaign VARCHAR(100);
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS offer_id TEXT;
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS offer_slug VARCHAR(100);
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS offer_title VARCHAR(150);
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS contacted_at TIMESTAMPTZ;
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS converted_at TIMESTAMPTZ;
ALTER TABLE enquiries ADD COLUMN IF NOT EXISTS renewal_case_id UUID;

ALTER TABLE enquiries ENABLE ROW LEVEL SECURITY;

-- Public visitors can ONLY submit enquiries (no public read/update/delete)
DROP POLICY IF EXISTS "Public anonymous insert enquiries" ON enquiries;
CREATE POLICY "Public anonymous insert enquiries" ON enquiries
    FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Authenticated users view enquiries" ON enquiries;
DROP POLICY IF EXISTS "Authenticated users update enquiries" ON enquiries;
DROP POLICY IF EXISTS "Authenticated users delete enquiries" ON enquiries;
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

-- ---------------------------------------------------------------------
-- 2. OFFERS TABLE (Public reads published ONLY; Admin/Staff manage all)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS offers (
    id TEXT PRIMARY KEY,
    admin_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    slug VARCHAR(100) NOT NULL,
    title VARCHAR(150) NOT NULL,
    badge VARCHAR(80) DEFAULT 'Special Offer',
    description TEXT,
    eligibility TEXT,
    terms TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('published', 'draft')),
    benefit_type VARCHAR(40) NOT NULL CHECK (
        benefit_type IN (
            'percentage_discount',
            'fixed_discount',
            'installment_plan',
            'schedule_change',
            'route_practice'
        )
    ),
    discount_percent NUMERIC(5, 2) DEFAULT 0,
    discount_amount NUMERIC(10, 2),
    applicable_package_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
    cta_text VARCHAR(100) DEFAULT 'Enquire about this offer',
    sort_order INT NOT NULL DEFAULT 0,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_offers_slug ON offers (slug);
CREATE INDEX IF NOT EXISTS idx_offers_status ON offers (status);

ALTER TABLE offers ENABLE ROW LEVEL SECURITY;

-- Public (anon) can ONLY read published offers; drafts remain private
DROP POLICY IF EXISTS "Public read published offers" ON offers;
CREATE POLICY "Public read published offers" ON offers
    FOR SELECT TO anon
    USING (status = 'published');

-- Authenticated school users can manage their tenant's published & draft offers
DROP POLICY IF EXISTS "School tenant access offers" ON offers;
CREATE POLICY "School tenant access offers" ON offers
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

-- Allow public visitors to read active course packages for showcase sync
DROP POLICY IF EXISTS "Public read active packages" ON packages;
CREATE POLICY "Public read active packages" ON packages
    FOR SELECT TO anon
    USING (is_active = true);

-- Seed the 5 default offers if not already present (global defaults with NULL admin_id, cloned/edited per tenant)
INSERT INTO offers (id, admin_id, slug, title, badge, description, eligibility, terms, status, benefit_type, discount_percent, discount_amount, applicable_package_ids, cta_text, sort_order)
VALUES
    (
        'offer-birthday-month',
        NULL,
        'birthday-month',
        'Birthday Month Offer',
        '10% Off • Active',
        'Celebrate your birthday month with 10% off the full course fee when you join as a new learner.',
        'New customer enrolling during their birthday month (valid ID / DOB proof confirmed at admission).',
        '10% discount applies once on the full standard package fee. Cannot be combined with another fee discount.',
        'published',
        'percentage_discount',
        10,
        NULL,
        '[]'::jsonb,
        'Enquire about this offer',
        1
    ),
    (
        'offer-friend-family',
        NULL,
        'friend-family',
        'Join With a Friend or Family Member',
        'Buddy Savings',
        'Both learners receive a fixed fee discount when enrolling together with a friend or family member.',
        'Two learners enrolling together who link their admissions under this paired offer.',
        'Fixed discount is applied once to each learner after both paired enrolments are confirmed.',
        'draft',
        'fixed_discount',
        0,
        NULL,
        '[]'::jsonb,
        'Enquire about this offer',
        2
    ),
    (
        'offer-pay-in-two',
        NULL,
        'pay-in-two',
        'Learn Now, Pay in Two',
        'Split Payment',
        'Start training immediately by paying 50% at admission and the remaining 50% before the second half of your course.',
        'Available on eligible training packages with total course fee unchanged.',
        'First 50% payable at admission; second 50% due prior to commencing the second half of scheduled classes.',
        'draft',
        'installment_plan',
        0,
        NULL,
        '[]'::jsonb,
        'Enquire about this offer',
        3
    ),
    (
        'offer-schedule-change',
        NULL,
        'one-time-schedule-change',
        'One-Time Schedule Change',
        'Flexible Slot',
        'Move one booked lesson to another available instructor and vehicle slot with at least 24 hours’ notice.',
        'Enrolled learners requesting a one-time slot move at least 24 hours before the lesson.',
        'Valid for one reschedule per enrolment subject to instructor and vehicle availability with 24h+ notice.',
        'draft',
        'schedule_change',
        0,
        NULL,
        '[]'::jsonb,
        'Enquire about this offer',
        4
    ),
    (
        'offer-everyday-route',
        NULL,
        'everyday-route',
        'Practise Your Everyday Route',
        'Local Route',
        'Request practice on your familiar daily commute route during a regular scheduled driving lesson.',
        'Enrolled learners requesting a safe local route approved by their assigned instructor.',
        'Standard lesson duration and total package class count remain unchanged; subject to instructor approval.',
        'draft',
        'route_practice',
        0,
        NULL,
        '[]'::jsonb,
        'Enquire about this offer',
        5
    )
ON CONFLICT (id) DO NOTHING;

-- ---------------------------------------------------------------------
-- 3. RENEWAL CASES TABLE (Strictly private to authenticated school staff/admin)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS renewal_cases (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    admin_id UUID REFERENCES auth.users(id) ON DELETE CASCADE DEFAULT auth.uid(),
    enquiry_id UUID REFERENCES enquiries(id) ON DELETE SET NULL,
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    licence_number VARCHAR(50),
    licence_expiry_date DATE,
    expiry_unknown BOOLEAN NOT NULL DEFAULT false,
    follow_up_status VARCHAR(30) NOT NULL DEFAULT 'pending' CHECK (
        follow_up_status IN ('pending', 'contacted', 'documents_collected', 'submitted', 'completed')
    ),
    notes TEXT,
    reminder_days_before INT NOT NULL DEFAULT 30,
    last_completed_at DATE,
    history JSONB NOT NULL DEFAULT '[]'::jsonb,
    source VARCHAR(50),
    campaign VARCHAR(100),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE UNIQUE INDEX IF NOT EXISTS idx_renewal_cases_enquiry_unique
    ON renewal_cases (enquiry_id)
    WHERE enquiry_id IS NOT NULL;

ALTER TABLE renewal_cases ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "School tenant access renewal_cases" ON renewal_cases;
CREATE POLICY "School tenant access renewal_cases" ON renewal_cases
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

-- ---------------------------------------------------------------------
-- 4. CANDIDATES, ENROLLMENTS & APPOINTMENTS ENHANCEMENTS
-- ---------------------------------------------------------------------
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS source VARCHAR(50);
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS campaign VARCHAR(100);
ALTER TABLE candidates ADD COLUMN IF NOT EXISTS enquiry_id UUID;

ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS source VARCHAR(50);
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS campaign VARCHAR(100);
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS enquiry_id UUID;
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS offer_id TEXT;
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS offer_slug VARCHAR(100);
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS offer_title VARCHAR(150);
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS offer_benefit_type VARCHAR(40);
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS offer_terms_snapshot TEXT;
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS offer_eligibility_snapshot TEXT;
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS offer_eligibility_confirmed BOOLEAN DEFAULT false;
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS original_fee NUMERIC(10, 2);
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS agreed_fee NUMERIC(10, 2);
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS payment_plan VARCHAR(30) DEFAULT 'full';
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS linked_enrollment_id UUID;
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS friend_discount_amount NUMERIC(10, 2) DEFAULT 0;
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS friend_discount_applied BOOLEAN DEFAULT false;
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS schedule_change_allowed BOOLEAN DEFAULT false;
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS schedule_change_used BOOLEAN DEFAULT false;
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS schedule_change_used_at TIMESTAMPTZ;
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS schedule_change_appointment_id UUID;
ALTER TABLE enrollments ADD COLUMN IF NOT EXISTS everyday_route_allowed BOOLEAN DEFAULT false;

ALTER TABLE appointments ADD COLUMN IF NOT EXISTS schedule_change_benefit_used BOOLEAN DEFAULT false;
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS schedule_change_notice_hours NUMERIC(8, 2);
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS custom_route_requested TEXT;
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS custom_route_approval_status VARCHAR(20);
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS custom_route_approved_by VARCHAR(100);
ALTER TABLE appointments ADD COLUMN IF NOT EXISTS custom_route_approved_at TIMESTAMPTZ;

-- Enable Realtime replication for new tables if publication exists
DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
        BEGIN
            ALTER PUBLICATION supabase_realtime ADD TABLE offers;
        EXCEPTION WHEN duplicate_object THEN NULL;
        END;
        BEGIN
            ALTER PUBLICATION supabase_realtime ADD TABLE renewal_cases;
        EXCEPTION WHEN duplicate_object THEN NULL;
        END;
        BEGIN
            ALTER PUBLICATION supabase_realtime ADD TABLE enquiries;
        EXCEPTION WHEN duplicate_object THEN NULL;
        END;
    END IF;
END $$;
