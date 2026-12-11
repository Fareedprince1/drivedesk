-- =====================================================================
-- DEDUPLICATE PACKAGES & PREVENT FUTURE DUPLICATE PACKAGE ROWS
-- Run idempotently in Supabase SQL Editor.
-- Safely re-points any enrollments referencing duplicate packages to
-- the canonical newest row per (admin_id, LOWER(TRIM(name))) before removal.
-- =====================================================================

DO $$
DECLARE
    dup RECORD;
BEGIN
    CREATE TEMP TABLE _pkg_canonical AS
    SELECT DISTINCT ON (COALESCE(admin_id, '00000000-0000-0000-0000-000000000000'::uuid), LOWER(TRIM(name)))
        id AS keep_id,
        COALESCE(admin_id, '00000000-0000-0000-0000-000000000000'::uuid) AS tenant_key,
        LOWER(TRIM(name)) AS norm_name
    FROM public.packages
    ORDER BY
        COALESCE(admin_id, '00000000-0000-0000-0000-000000000000'::uuid),
        LOWER(TRIM(name)),
        updated_at DESC NULLS LAST,
        created_at DESC NULLS LAST,
        id DESC;

    FOR dup IN
        SELECT p.id AS drop_id, c.keep_id
        FROM public.packages p
        JOIN _pkg_canonical c
          ON COALESCE(p.admin_id, '00000000-0000-0000-0000-000000000000'::uuid) = c.tenant_key
         AND LOWER(TRIM(p.name)) = c.norm_name
        WHERE p.id <> c.keep_id
    LOOP
        UPDATE public.enrollments
           SET package_id = dup.keep_id
         WHERE package_id = dup.drop_id;

        UPDATE public.enquiries
           SET package_id = dup.keep_id
         WHERE package_id = dup.drop_id;

        DELETE FROM public.packages WHERE id = dup.drop_id;
    END LOOP;

    DROP TABLE IF EXISTS _pkg_canonical;
END $$;

CREATE UNIQUE INDEX IF NOT EXISTS idx_packages_tenant_name_unique
    ON public.packages (COALESCE(admin_id, '00000000-0000-0000-0000-000000000000'::uuid), LOWER(TRIM(name)));
