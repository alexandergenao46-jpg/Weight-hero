-- =====================================================================
-- WEIGHT HERO: SERVER-SIDE XP (ANTI-CHEAT)
-- =====================================================================
--
-- What this does:
--   1. Supabase calculates XP itself from the saved workout sets.
--      The app can no longer write XP, levels or exercise progress.
--   2. Each workout can only earn XP once.
--   3. Fair-play limits:
--        - a set counts only with 1-100 reps and 0-1,500 lb
--        - max 10 sets per exercise and 15 exercises per workout earn XP
--        - max 3,000 XP per rolling 24 hours
--   4. The leaderboard reads profiles.xp, so it is protected too.
--
-- How to run:
--   Supabase dashboard -> SQL Editor -> New query -> paste all of this ->
--   Run. Safe to run more than once.
--
-- Keep the numbers below in sync with src/utils/xpSystem.ts.
-- =====================================================================


-- ---------------------------------------------------------------------
-- 1. LEDGER OF WORKOUTS THAT ALREADY EARNED XP
-- ---------------------------------------------------------------------

create table if not exists public.workout_xp_awards (
  workout_id  bigint primary key
              references public.workouts (workout_id) on delete cascade,
  user_id     uuid not null,
  xp_earned   integer not null default 0,
  awarded_at  timestamptz not null default now()
);

create index if not exists workout_xp_awards_user_time
  on public.workout_xp_awards (user_id, awarded_at);

alter table public.workout_xp_awards enable row level security;

drop policy if exists "Users can read their own XP awards"
  on public.workout_xp_awards;

create policy "Users can read their own XP awards"
  on public.workout_xp_awards
  for select
  using (user_id = auth.uid());

revoke insert, update, delete on public.workout_xp_awards
  from anon, authenticated;

-- Workouts saved before this script already got their XP the old way.
-- Mark them as awarded so they can't be cashed in a second time.
insert into public.workout_xp_awards (workout_id, user_id, xp_earned, awarded_at)
select w.workout_id, w.user_id, 0, now()
from public.workouts w
on conflict (workout_id) do nothing;


-- ---------------------------------------------------------------------
-- 2. THE APP CAN NO LONGER WRITE XP / LEVEL ON PROFILES
-- ---------------------------------------------------------------------
-- Usernames etc. can still be edited. If the app tries to change xp or
-- level, the old values are silently kept. New profiles start at 0 XP.

create or replace function public.protect_profile_progress()
returns trigger
language plpgsql
as $$
begin
  if current_user in ('anon', 'authenticated') then
    if tg_op = 'INSERT' then
      new.xp := 0;
      new.level := 1;
    else
      new.xp := old.xp;
      new.level := old.level;
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists protect_profile_progress on public.profiles;

create trigger protect_profile_progress
  before insert or update on public.profiles
  for each row execute function public.protect_profile_progress();


-- ---------------------------------------------------------------------
-- 3. THE APP CAN NO LONGER WRITE EXERCISE PROGRESS
-- ---------------------------------------------------------------------

create or replace function public.protect_exercise_stats()
returns trigger
language plpgsql
as $$
begin
  if current_user in ('anon', 'authenticated') then
    raise exception 'Exercise progress can only be changed by the server.'
      using errcode = '42501';
  end if;

  return coalesce(new, old);
end;
$$;

drop trigger if exists protect_exercise_stats on public.user_exercise_stats;

create trigger protect_exercise_stats
  before insert or update or delete on public.user_exercise_stats
  for each row execute function public.protect_exercise_stats();


-- ---------------------------------------------------------------------
-- 4. LEVEL FORMULA (same as getLevelFromXp in xpSystem.ts)
-- ---------------------------------------------------------------------

create or replace function public.weight_hero_level_from_xp(p_xp bigint)
returns integer
language sql
immutable
as $$
  select floor((-1 + sqrt(1 + 0.08 * greatest(coalesce(p_xp, 0), 0))) / 2)::int + 1;
$$;


-- ---------------------------------------------------------------------
-- 5. RAW XP PER EXERCISE FOR ONE WORKOUT (internal helper)
-- ---------------------------------------------------------------------

create or replace function public.weight_hero_workout_xp(
  p_workout_id bigint,
  p_user_id uuid
)
returns table (
  exercise_id   bigint,
  set_count     integer,
  rep_total     integer,
  volume_total  numeric,
  weight_max    numeric,
  rep_max       integer,
  prev_weight   numeric,
  prev_reps     integer,
  old_xp        bigint,
  old_level     integer,
  weight_pr     boolean,
  rep_pr        boolean,
  raw_xp        integer
)
language sql
stable
security definer
set search_path = public
as $$
  with valid as (
    select
      we.exercise_id::bigint                 as exercise_id,
      we.exercise_order                      as exercise_order,
      coalesce(ws.weight, 0)::numeric        as w,
      ws.reps::int                           as r,
      row_number() over (
        partition by we.exercise_id
        order by we.exercise_order, ws.set_number
      )                                      as set_rank
    from public.workout_exercises we
    join public.workout_sets ws
      on ws.workout_exercise_id = we.workout_exercise_id
    where we.workout_id = p_workout_id
      and coalesce(ws.completed, true)
      and ws.reps between 1 and 100          -- MIN/MAX_REPS_PER_SET
      and coalesce(ws.weight, 0) between 0 and 1500  -- MAX_WEIGHT_PER_SET
  ),
  per_exercise as (
    select
      v.exercise_id,
      min(v.exercise_order)                                    as first_order,
      count(*)::int                                            as set_count,
      sum(v.r)::int                                            as rep_total,
      sum(v.w * v.r)                                           as volume_total,
      max(v.w)                                                 as weight_max,
      max(v.r)::int                                            as rep_max,
      -- BASE_SET_XP 10 + 1 per 100 volume, max 40 bonus per set
      sum(10 + least(40, floor(v.w * v.r / 100)))::int         as set_xp
    from valid v
    where v.set_rank <= 10                   -- MAX_XP_SETS_PER_EXERCISE
    group by v.exercise_id
    order by first_order
    limit 15                                 -- max exercises per workout
  )
  select
    p.exercise_id,
    p.set_count,
    p.rep_total,
    p.volume_total,
    p.weight_max,
    p.rep_max,
    coalesce(s.weight_max, 0)::numeric                         as prev_weight,
    coalesce(s.rep_max, 0)::int                                as prev_reps,
    coalesce(s.xp, 0)::bigint                                  as old_xp,
    coalesce(s.level, 1)::int                                  as old_level,
    p.weight_max > coalesce(s.weight_max, 0)                   as weight_pr,
    p.rep_max > coalesce(s.rep_max, 0)                         as rep_pr,
    (
      p.set_xp
      + case when p.weight_max > coalesce(s.weight_max, 0) then 25 else 0 end  -- WEIGHT_PR_BONUS
      + case when p.rep_max > coalesce(s.rep_max, 0) then 15 else 0 end        -- REP_PR_BONUS
    )::int                                                     as raw_xp
  from per_exercise p
  left join public.user_exercise_stats s
    on s.user_id = p_user_id
   and s.exercise_id = p.exercise_id;
$$;

revoke all on function public.weight_hero_workout_xp(bigint, uuid) from public, anon, authenticated;


-- ---------------------------------------------------------------------
-- 6. AWARD XP FOR A SAVED WORKOUT (the app calls this)
-- ---------------------------------------------------------------------

create or replace function public.award_workout_xp(p_workout_id bigint)
returns jsonb
language plpgsql
security definer
set search_path = public
as $$
declare
  c_daily_cap      constant integer := 3000;

  v_user           uuid := auth.uid();
  v_owner          uuid;
  v_old_xp         bigint;
  v_old_level      integer;
  v_used_today     integer;
  v_remaining      integer;
  v_raw_total      integer;
  v_factor         numeric;
  v_total          integer := 0;
  v_xp             integer;
  v_new_xp         bigint;
  v_new_level      integer;
  v_awards         jsonb := '[]'::jsonb;
  v_player_xp      bigint;
  v_player_level   integer;
  r                record;
begin
  if v_user is null then
    raise exception 'You must be signed in.' using errcode = '42501';
  end if;

  select w.user_id into v_owner
  from public.workouts w
  where w.workout_id = p_workout_id;

  if v_owner is null or v_owner <> v_user then
    raise exception 'Workout not found.' using errcode = '42501';
  end if;

  -- One award at a time per player.
  perform pg_advisory_xact_lock(hashtext('weight_hero_xp:' || v_user::text));

  if exists (select 1 from public.workout_xp_awards a where a.workout_id = p_workout_id) then
    raise exception 'XP was already awarded for this workout.' using errcode = '23505';
  end if;

  select coalesce(p.xp, 0), coalesce(p.level, 1)
    into v_old_xp, v_old_level
  from public.profiles p
  where p.user_id = v_user;

  v_old_xp := coalesce(v_old_xp, 0);
  v_old_level := coalesce(v_old_level, 1);

  select coalesce(sum(a.xp_earned), 0) into v_used_today
  from public.workout_xp_awards a
  where a.user_id = v_user
    and a.awarded_at > now() - interval '24 hours';

  v_remaining := greatest(0, c_daily_cap - v_used_today);

  select coalesce(sum(x.raw_xp), 0) into v_raw_total
  from public.weight_hero_workout_xp(p_workout_id, v_user) x;

  v_factor := case
    when v_raw_total <= 0 then 0
    else least(1, v_remaining::numeric / v_raw_total)
  end;

  for r in
    select * from public.weight_hero_workout_xp(p_workout_id, v_user)
  loop
    v_xp := floor(r.raw_xp * v_factor)::int;
    v_new_xp := r.old_xp + v_xp;
    v_new_level := public.weight_hero_level_from_xp(v_new_xp);
    v_total := v_total + v_xp;

    insert into public.user_exercise_stats as s (
      user_id, exercise_id, weight_max, rep_max, rank_value,
      xp, level, total_sets, total_reps, total_volume, updated_at
    )
    values (
      v_user, r.exercise_id,
      greatest(r.prev_weight, r.weight_max),
      greatest(r.prev_reps, r.rep_max),
      0,
      v_new_xp, v_new_level,
      r.set_count, r.rep_total, r.volume_total,
      now()
    )
    on conflict (user_id, exercise_id) do update set
      weight_max   = excluded.weight_max,
      rep_max      = excluded.rep_max,
      xp           = excluded.xp,
      level        = excluded.level,
      total_sets   = coalesce(s.total_sets, 0) + excluded.total_sets,
      total_reps   = coalesce(s.total_reps, 0) + excluded.total_reps,
      total_volume = coalesce(s.total_volume, 0) + excluded.total_volume,
      updated_at   = excluded.updated_at;

    v_awards := v_awards || jsonb_build_object(
      'exerciseId',     r.exercise_id,
      'xpEarned',       v_xp,
      'oldXp',          r.old_xp,
      'newXp',          v_new_xp,
      'oldLevel',       r.old_level,
      'newLevel',       v_new_level,
      'leveledUp',      v_new_level > r.old_level,
      'weightPrBroken', r.weight_pr,
      'repPrBroken',    r.rep_pr,
      'newWeightMax',   greatest(r.prev_weight, r.weight_max),
      'newRepMax',      greatest(r.prev_reps, r.rep_max)
    );
  end loop;

  select coalesce(sum(s.xp), 0) into v_player_xp
  from public.user_exercise_stats s
  where s.user_id = v_user;

  v_player_level := public.weight_hero_level_from_xp(v_player_xp);

  update public.profiles
  set xp = v_player_xp,
      level = v_player_level
  where user_id = v_user;

  insert into public.workout_xp_awards (workout_id, user_id, xp_earned)
  values (p_workout_id, v_user, v_total);

  return jsonb_build_object(
    'totalXpEarned',   v_total,
    'oldPlayerXp',     v_old_xp,
    'oldPlayerLevel',  v_old_level,
    'playerXp',        v_player_xp,
    'playerLevel',     v_player_level,
    'playerLeveledUp', v_player_level > v_old_level,
    'dailyCapHit',     v_raw_total > v_remaining,
    'awards',          v_awards
  );
end;
$$;

revoke all on function public.award_workout_xp(bigint) from public, anon;
grant execute on function public.award_workout_xp(bigint) to authenticated;
