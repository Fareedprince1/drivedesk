-- =====================================================================
-- GYM DRIVING SCHOOL - SCHOOL VIDEOS STORAGE BUCKET & CLOUD SYNC TABLE
-- Run this idempotent migration in your Supabase SQL Editor.
-- =====================================================================

-- 1. Create public Storage bucket for uploaded driving lesson videos & posters
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'school-videos',
    'school-videos',
    true,
    104857600, -- 100 MB per file limit
    ARRAY['video/mp4', 'video/quicktime', 'video/webm', 'video/x-m4v', 'image/jpeg', 'image/png', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
    public = true,
    file_size_limit = 104857600;

-- Storage RLS: anyone can stream public videos; authenticated Admin/Staff can upload/update/delete
DROP POLICY IF EXISTS "Public read school-videos storage" ON storage.objects;
CREATE POLICY "Public read school-videos storage" ON storage.objects
    FOR SELECT TO anon, authenticated
    USING (bucket_id = 'school-videos');

DROP POLICY IF EXISTS "Authenticated upload school-videos storage" ON storage.objects;
CREATE POLICY "Authenticated upload school-videos storage" ON storage.objects
    FOR INSERT TO authenticated
    WITH CHECK (bucket_id = 'school-videos');

DROP POLICY IF EXISTS "Authenticated update school-videos storage" ON storage.objects;
CREATE POLICY "Authenticated update school-videos storage" ON storage.objects
    FOR UPDATE TO authenticated
    USING (bucket_id = 'school-videos')
    WITH CHECK (bucket_id = 'school-videos');

DROP POLICY IF EXISTS "Authenticated delete school-videos storage" ON storage.objects;
CREATE POLICY "Authenticated delete school-videos storage" ON storage.objects
    FOR DELETE TO authenticated
    USING (bucket_id = 'school-videos');

-- 2. School Videos catalog table (syncs uploaded clips across Admin, Staff & public website)
CREATE TABLE IF NOT EXISTS school_videos (
    id TEXT PRIMARY KEY,
    admin_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
    sort_order INT NOT NULL DEFAULT 0,
    title VARCHAR(150) NOT NULL,
    duration VARCHAR(20) NOT NULL DEFAULT '0:30',
    orientation VARCHAR(20) NOT NULL DEFAULT 'portrait' CHECK (orientation IN ('portrait', 'landscape')),
    status VARCHAR(20) NOT NULL DEFAULT 'published' CHECK (status IN ('published', 'draft')),
    featured_on_homepage BOOLEAN NOT NULL DEFAULT false,
    video_url TEXT,
    poster_url TEXT,
    description TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

ALTER TABLE school_videos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read published school_videos" ON school_videos;
CREATE POLICY "Public read published school_videos" ON school_videos
    FOR SELECT TO anon
    USING (status = 'published');

DROP POLICY IF EXISTS "School tenant access school_videos" ON school_videos;
CREATE POLICY "School tenant access school_videos" ON school_videos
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

DO $$
BEGIN
    IF EXISTS (SELECT 1 FROM pg_publication WHERE pubname = 'supabase_realtime') THEN
        BEGIN
            ALTER PUBLICATION supabase_realtime ADD TABLE school_videos;
        EXCEPTION WHEN duplicate_object THEN NULL;
        END;
    END IF;
END $$;
