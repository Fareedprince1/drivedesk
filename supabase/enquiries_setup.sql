-- =====================================================================
-- ENQUIRIES TABLE SETUP & POLICIES (Stage 2 Lead Capture)
-- =====================================================================

CREATE TABLE IF NOT EXISTS enquiries (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    full_name VARCHAR(150) NOT NULL,
    phone VARCHAR(20) NOT NULL,
    course_interest VARCHAR(100) NOT NULL,
    service_type VARCHAR(30) NOT NULL DEFAULT 'training',
    package_id UUID,
    licence_expiry_date DATE,
    expiry_unknown BOOLEAN NOT NULL DEFAULT false,
    source VARCHAR(50),
    campaign VARCHAR(100),
    offer_id TEXT,
    offer_slug VARCHAR(100),
    offer_title VARCHAR(150),
    contacted_at TIMESTAMPTZ,
    converted_at TIMESTAMPTZ,
    renewal_case_id UUID,
    message TEXT,
    status VARCHAR(20) NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'converted', 'archived')),
    admin_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    notes TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE enquiries ENABLE ROW LEVEL SECURITY;

-- 1. Allow anonymous visitors to submit enquiries from landing page (insert only)
DROP POLICY IF EXISTS "Public anonymous insert enquiries" ON enquiries;
CREATE POLICY "Public anonymous insert enquiries" ON enquiries
    FOR INSERT TO anon, authenticated WITH CHECK (
        status = 'new'
        AND service_type IN ('training', 'licence_renewal')
        AND full_name IS NOT NULL
        AND length(trim(full_name)) >= 2
        AND phone IS NOT NULL
        AND length(regexp_replace(phone, '[^0-9]', '', 'g')) >= 10
    );

-- 2. Allow authenticated admin / staff to view, update, delete tenant enquiries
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
