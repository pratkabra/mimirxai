CREATE POLICY "Server can add validated waitlist emails"
ON public.pro_waitlist
FOR INSERT
TO service_role
WITH CHECK (
  char_length(email) BETWEEN 3 AND 255
  AND email = lower(btrim(email))
  AND email ~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
);