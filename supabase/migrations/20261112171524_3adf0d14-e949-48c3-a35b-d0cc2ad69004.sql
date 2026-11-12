CREATE OR REPLACE FUNCTION public.consume_query_credit(p_user_id uuid, p_limit integer DEFAULT 5)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = ''
AS $function$
DECLARE
  new_count int;
BEGIN
  INSERT INTO public.query_usage (user_id, usage_date, query_count)
  VALUES (p_user_id, current_date, 1)
  ON CONFLICT (user_id, usage_date)
  DO UPDATE SET query_count = public.query_usage.query_count + 1
  RETURNING query_count INTO new_count;

  RETURN new_count <= p_limit;
END;
$function$;

DROP POLICY "Anyone can join waitlist" ON public.pro_waitlist;
REVOKE INSERT ON public.pro_waitlist FROM anon, authenticated;
GRANT INSERT, SELECT, UPDATE ON public.pro_waitlist TO service_role;