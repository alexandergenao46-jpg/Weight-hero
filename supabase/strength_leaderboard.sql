-- Weight Hero: opt-in recreational strength leaderboard, independent of XP.
-- Run as the Supabase project's database administrator, after reviewing.
-- No workout, profile, XP, or auth data is modified by this migration.
-- Only opt-in accounts' rounded ratios, usernames and placement are returned.
-- Body measurements and workout logs remain unexposed by this RPC.
BEGIN;
CREATE OR REPLACE FUNCTION public.weight_hero_strength_leaderboard(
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
REVOKE ALL ON FUNCTION public.weight_hero_strength_leaderboard(text, text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.weight_hero_strength_leaderboard(text, text) TO authenticated;
COMMIT;
