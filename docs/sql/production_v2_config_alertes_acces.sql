-- Bind the private function at definition time without granting schema usage.
CREATE OR REPLACE FUNCTION public.tourneo_config_alertes()
RETURNS jsonb LANGUAGE sql STABLE SECURITY INVOKER SET search_path=''
RETURN tourneo_private.config_alertes();
REVOKE EXECUTE ON FUNCTION public.tourneo_config_alertes() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.tourneo_config_alertes() TO authenticated;
