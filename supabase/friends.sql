-- Weight Hero: mutual friendships and friends-only rankings.
-- Run after strength_leaderboard.sql. Does not deploy anti-cheat.
BEGIN;
CREATE TABLE IF NOT EXISTS public.weight_hero_friendships (
  requester uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  recipient uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','accepted')),
  created_at timestamptz NOT NULL DEFAULT now(),
  pair_low uuid GENERATED ALWAYS AS (least(requester,recipient)) STORED,
  pair_high uuid GENERATED ALWAYS AS (greatest(requester,recipient)) STORED,
  PRIMARY KEY (pair_low,pair_high),
  CHECK (requester <> recipient)
);
CREATE INDEX IF NOT EXISTS wh_friendships_requester_idx ON public.weight_hero_friendships(requester);
CREATE INDEX IF NOT EXISTS wh_friendships_recipient_idx ON public.weight_hero_friendships(recipient);
ALTER TABLE public.weight_hero_friendships ENABLE ROW LEVEL SECURITY;
-- No direct client access; only the constrained RPCs below.
REVOKE ALL ON TABLE public.weight_hero_friendships FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.weight_hero_friends_search(p_query text)
RETURNS TABLE (user_id uuid, username text, relationship text)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $f$
 SELECT p.user_id, coalesce(nullif(p.username,''),'Hero')::text,
   CASE WHEN f.status='accepted' THEN 'friend'
        WHEN f.requester=auth.uid() THEN 'outgoing'
        WHEN f.recipient=auth.uid() THEN 'incoming' ELSE 'none' END
 FROM public.profiles p
 LEFT JOIN public.weight_hero_friendships f ON f.pair_low=least(p.user_id,auth.uid()) AND f.pair_high=greatest(p.user_id,auth.uid())
 WHERE auth.uid() IS NOT NULL AND p.user_id<>auth.uid()
   AND char_length(trim(p_query)) BETWEEN 2 AND 50
   AND strpos(lower(p.username),lower(trim(p_query)))>0
 ORDER BY (lower(p.username)=lower(trim(p_query))) DESC, lower(p.username),p.user_id
 LIMIT 30;
$f$;

CREATE OR REPLACE FUNCTION public.weight_hero_friends_list()
RETURNS TABLE (user_id uuid, username text, relationship text, xp bigint, level integer)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $f$
 SELECT p.user_id,coalesce(nullif(p.username,''),'Hero')::text,
   CASE WHEN f.status='accepted' THEN 'friend' WHEN f.requester=auth.uid() THEN 'outgoing' ELSE 'incoming' END,
   CASE WHEN f.status='accepted' THEN coalesce(p.xp,0)::bigint END,
   CASE WHEN f.status='accepted' THEN coalesce(p.level,1)::integer END
 FROM public.weight_hero_friendships f
 JOIN public.profiles p ON p.user_id=CASE WHEN f.requester=auth.uid() THEN f.recipient ELSE f.requester END
 WHERE auth.uid() IS NOT NULL AND (f.requester=auth.uid() OR f.recipient=auth.uid())
 ORDER BY f.status,lower(p.username),p.user_id;
$f$;

CREATE OR REPLACE FUNCTION public.weight_hero_friend_action(p_other uuid,p_action text)
RETURNS void LANGUAGE plpgsql SECURITY DEFINER SET search_path = '' AS $f$
DECLARE me uuid := auth.uid();
BEGIN
 IF me IS NULL OR p_other IS NULL OR p_other=me THEN RAISE EXCEPTION 'Invalid friendship'; END IF;
 IF p_action='send' THEN
   IF NOT EXISTS(SELECT 1 FROM public.profiles p WHERE p.user_id=me) OR NOT EXISTS(SELECT 1 FROM public.profiles p WHERE p.user_id=p_other) THEN RAISE EXCEPTION 'Player not found'; END IF;
   -- Serialize requests from the same account to enforce a pending-request cap.
   PERFORM pg_advisory_xact_lock(hashtext('wh_friend_send:'||me::text));
   IF (SELECT count(*) FROM public.weight_hero_friendships f WHERE f.requester=me AND f.status='pending')>=50 THEN RAISE EXCEPTION 'Pending request limit reached'; END IF;
   INSERT INTO public.weight_hero_friendships(requester,recipient) VALUES(me,p_other) ON CONFLICT (pair_low,pair_high) DO NOTHING;
 ELSIF p_action='accept' THEN
   UPDATE public.weight_hero_friendships SET status='accepted' WHERE requester=p_other AND recipient=me AND status='pending';
 ELSIF p_action='decline' THEN
   DELETE FROM public.weight_hero_friendships WHERE requester=p_other AND recipient=me AND status='pending';
 ELSIF p_action='cancel' THEN
   DELETE FROM public.weight_hero_friendships WHERE requester=me AND recipient=p_other AND status='pending';
 ELSIF p_action='remove' THEN
   DELETE FROM public.weight_hero_friendships WHERE pair_low=least(me,p_other) AND pair_high=greatest(me,p_other) AND status='accepted';
 ELSE RAISE EXCEPTION 'Unknown friendship action';
 END IF;
END;
$f$;

CREATE OR REPLACE FUNCTION public.weight_hero_friends_xp()
RETURNS TABLE (placement bigint,username text,xp bigint,level integer,is_you boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $f$
 WITH eligible AS (
 SELECT p.user_id,coalesce(nullif(p.username,''),'Hero')::text AS name,coalesce(p.xp,0)::bigint AS score,coalesce(p.level,1)::integer AS lvl
 FROM public.profiles p WHERE auth.uid() IS NOT NULL AND (p.user_id=auth.uid() OR EXISTS (
   SELECT 1 FROM public.weight_hero_friendships f WHERE f.status='accepted' AND f.pair_low=least(p.user_id,auth.uid()) AND f.pair_high=greatest(p.user_id,auth.uid())
 ))
 ) SELECT dense_rank() OVER (ORDER BY e.score DESC),e.name,e.score,e.lvl,e.user_id=auth.uid()
 FROM eligible e ORDER BY e.score DESC,e.name,e.user_id LIMIT 100;
$f$;
REVOKE ALL ON FUNCTION public.weight_hero_friends_search(text),public.weight_hero_friends_list(),public.weight_hero_friend_action(uuid,text),public.weight_hero_friends_xp() FROM PUBLIC,anon,authenticated;
GRANT EXECUTE ON FUNCTION public.weight_hero_friends_search(text),public.weight_hero_friends_list(),public.weight_hero_friend_action(uuid,text),public.weight_hero_friends_xp() TO authenticated;

-- Same scoring rules as the existing strength leaderboard, restricted before ranking.
CREATE OR REPLACE FUNCTION public.weight_hero_friends_strength(
  p_exercise text,
  p_filter text DEFAULT 'all'
)
RETURNS TABLE (placement bigint, username text, strength_ratio numeric, is_you boolean)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = ''
AS $function$
WITH viewer AS (
  SELECT u.id
  FROM auth.users u
  WHERE u.id = auth.uid()
    AND u.raw_user_meta_data -> 'strength_competition' = 'true'::jsonb
), participants AS (
  SELECT u.id, COALESCE(NULLIF(p.username, ''), 'Hero')::text AS name,
    CASE WHEN jsonb_typeof(u.raw_user_meta_data #> '{fitness_profile,heightCm}') = 'number'
      THEN (u.raw_user_meta_data #>> '{fitness_profile,heightCm}')::numeric END AS height_cm,
    CASE WHEN jsonb_typeof(u.raw_user_meta_data #> '{fitness_profile,entries}') = 'array'
      THEN u.raw_user_meta_data #> '{fitness_profile,entries}' ELSE '[]'::jsonb END AS entries
  FROM auth.users u
  JOIN public.profiles p ON p.user_id = u.id
  WHERE EXISTS (SELECT 1 FROM viewer)
    AND u.raw_user_meta_data -> 'strength_competition' = 'true'::jsonb
    AND (u.id = auth.uid() OR EXISTS (SELECT 1 FROM public.weight_hero_friendships f WHERE f.status='accepted' AND f.pair_low=least(u.id,auth.uid()) AND f.pair_high=greatest(u.id,auth.uid())))
), logs_raw AS (
  SELECT p.id, j.value ->> 'date' AS log_date,
    CASE WHEN jsonb_typeof(j.value -> 'pounds') = 'number'
      THEN (j.value ->> 'pounds')::numeric END AS pounds
  FROM participants p
  CROSS JOIN LATERAL jsonb_array_elements(p.entries) AS j(value)
), logs AS (
  SELECT id, log_date, max(pounds) AS pounds
  FROM logs_raw
  WHERE log_date ~ '^[0-9]{4}-(0[1-9]|1[0-2])-(0[1-9]|[12][0-9]|3[01])$'
    AND log_date <= to_char(current_date + 1, 'YYYY-MM-DD')
    AND pounds BETWEEN 50 AND 1000
  GROUP BY id, log_date
), my_class AS (
  SELECT p.height_cm,
    (SELECT l.pounds FROM logs l WHERE l.id = p.id ORDER BY l.log_date DESC LIMIT 1) AS pounds
  FROM participants p JOIN viewer v ON p.id = v.id
), scored AS (
  SELECT p.id, p.name,
    round((CASE WHEN s.reps = 1 THEN s.weight::numeric
      ELSE s.weight::numeric * (1 + s.reps::numeric / 30) END) / bw.pounds, 3) AS ratio
  FROM participants p
  JOIN public.workouts w ON w.user_id = p.id
  JOIN public.workout_exercises we ON we.workout_id = w.workout_id
  JOIN public.exercises e ON e.exercise_id = we.exercise_id
  JOIN public.workout_sets s ON s.workout_exercise_id = we.workout_exercise_id
  CROSS JOIN my_class m
  JOIN LATERAL (
    SELECT l.pounds FROM logs l
    WHERE l.id = p.id
      AND l.log_date <= to_char(w.workout_date::date, 'YYYY-MM-DD')
      AND l.log_date >= to_char(w.workout_date::date - 30, 'YYYY-MM-DD')
    ORDER BY l.log_date DESC LIMIT 1
  ) bw ON true
  WHERE p_exercise IN ('Bench Press', 'Barbell Squat', 'Deadlift')
    AND e.exercise_name = p_exercise
    AND p_filter IN ('all', 'weight', 'height', 'both')
    AND w.workout_date::date <= current_date + 1
    AND s.completed IS TRUE AND s.reps BETWEEN 1 AND 12
    AND s.weight > 0 AND s.weight <= 1500
    AND (p_filter NOT IN ('weight','both') OR
      (m.pounds IS NOT NULL AND floor(bw.pounds / 25) = floor(m.pounds / 25)))
    AND (p_filter NOT IN ('height','both') OR
      (p.height_cm BETWEEN 90 AND 250 AND m.height_cm BETWEEN 90 AND 250
        AND floor(p.height_cm / 10) = floor(m.height_cm / 10)))
), best AS (
  SELECT id, name, max(ratio) AS ratio FROM scored GROUP BY id, name
), ranked AS (
  SELECT dense_rank() OVER (ORDER BY ratio DESC) AS place, id, name, ratio
  FROM best
)
SELECT r.place, r.name, r.ratio, r.id = auth.uid()
FROM ranked r
ORDER BY r.place, r.name, r.id
LIMIT 100;
$function$;
REVOKE ALL ON FUNCTION public.weight_hero_friends_strength(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.weight_hero_friends_strength(text, text) TO authenticated;

COMMIT;
