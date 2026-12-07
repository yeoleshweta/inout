-- Close the public Supabase Data API on app tables.
-- The app reads through Drizzle as the table owner, which bypasses RLS,
-- so enabling RLS with no policies blocks only anon/authenticated API access.
ALTER TABLE "users" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "homes" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "home_members" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "rooms" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint
ALTER TABLE "photos" ENABLE ROW LEVEL SECURITY;--> statement-breakpoint

-- True when the signed-in user owns the home whose id is given as text.
-- SECURITY DEFINER so it can read homes even though RLS blocks direct access.
CREATE OR REPLACE FUNCTION public.user_owns_home(home_id text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = ''
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.homes h
    WHERE h.id::text = home_id AND h.owner_id = auth.uid()
  );
$$;--> statement-breakpoint
REVOKE ALL ON FUNCTION public.user_owns_home(text) FROM PUBLIC, anon;--> statement-breakpoint
GRANT EXECUTE ON FUNCTION public.user_owns_home(text) TO authenticated;--> statement-breakpoint

-- Private bucket for room photos. Paths look like "<homeId>/<photoId>.<ext>".
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES ('photos', 'photos', false, 20971520, ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/heic', 'image/heif'])
ON CONFLICT (id) DO NOTHING;--> statement-breakpoint

-- Owners may upload into, and read from, their own home's folder.
-- No UPDATE or DELETE policy: once uploaded, evidence cannot be replaced or removed through the API.
CREATE POLICY "photos_owner_insert" ON storage.objects
  FOR INSERT TO authenticated
  WITH CHECK (bucket_id = 'photos' AND public.user_owns_home((storage.foldername(name))[1]));--> statement-breakpoint
CREATE POLICY "photos_owner_select" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'photos' AND public.user_owns_home((storage.foldername(name))[1]));
