import type {
    StatsRange,
    WorkoutExercise,
    WorkoutHistoryItem,
    WorkoutTotals,
} from '@/types/workoutHistory';

export function formatLocalDate(
  date: Date
) {
  const year =
    date.getFullYear();

  const month =
    String(
      date.getMonth() + 1
    ).padStart(
      2,
      '0'
    );

  const day =
    String(
      date.getDate()
    ).padStart(
      2,
      '0'
    );

  return `${year}-${month}-${day}`;
}

export function parseLocalDate(
  dateString: string
) {
  const [
    year,
    month,
    day,
  ] = dateString
    .split('-')
    .map(Number);

  return new Date(
    year,
    month - 1,
    day
  );
}

export function getRangeDates(
  range: StatsRange,
  offset: number
) {
  const today =
    new Date();

  if (range === 'day') {
    const target =
      new Date(today);

    target.setDate(
      target.getDate() +
        offset
    );

    const date =
      formatLocalDate(
        target
      );

    return {
      start: date,
      end: date,
    };
  }

  if (range === 'week') {
    const target =
      new Date(today);

    target.setDate(
      target.getDate() +
        offset * 7
    );

    const start =
      new Date(target);

    const weekday =
      start.getDay();

    const mondayAdjustment =
      weekday === 0
        ? -6
        : 1 -
          weekday;

    start.setDate(
      start.getDate() +
        mondayAdjustment
    );

    const end =
      new Date(start);

    end.setDate(
      start.getDate() +
        6
    );

    return {
      start:
        formatLocalDate(
          start
        ),

      end:
        formatLocalDate(
          end
        ),
    };
  }

  const target =
    new Date(
      today.getFullYear(),
      today.getMonth() +
        offset,
      1
    );

  const start =
    new Date(
      target.getFullYear(),
      target.getMonth(),
      1
    );

  const end =
    new Date(
      target.getFullYear(),
      target.getMonth() +
        1,
      0
    );

  return {
    start:
      formatLocalDate(
        start
      ),

    end:
      formatLocalDate(
        end
      ),
  };
}

export function getPeriodLabel(
  range: StatsRange,
  startDate: string,
  endDate: string
) {
  const start =
    parseLocalDate(
      startDate
    );

  const end =
    parseLocalDate(
      endDate
    );

  if (range === 'day') {
    return start.toLocaleDateString(
      'en-US',
      {
        month: 'long',
        day: 'numeric',
        year: 'numeric',
      }
    );
  }

  if (
    range === 'month'
  ) {
    return start.toLocaleDateString(
      'en-US',
      {
        month: 'long',
        year: 'numeric',
      }
    );
  }

  const startText =
    start.toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: 'numeric',
      }
    );

  const endText =
    end.toLocaleDateString(
      'en-US',
      {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      }
    );

  return `${startText} – ${endText}`;
}

export function getDateRange(
  startDate: string,
  endDate: string
) {
  const dates:
    string[] = [];

  const current =
    parseLocalDate(
      startDate
    );

  const end =
    parseLocalDate(
      endDate
    );

  while (
    current <= end
  ) {
    dates.push(
      formatLocalDate(
        current
      )
    );

    current.setDate(
      current.getDate() +
        1
    );
  }

  return dates;
}

export function getShortDate(
  dateString: string
) {
  const date =
    parseLocalDate(
      dateString
    );

  return `${
    date.getMonth() + 1
  }/${date.getDate()}`;
}

export function formatVolume(
  volume: number
) {
  if (
    volume >= 1000000
  ) {
    return `${(
      volume /
      1000000
    ).toFixed(1)}M`;
  }

  if (
    volume >= 1000
  ) {
    return `${(
      volume / 1000
    ).toFixed(1)}K`;
  }

  return String(
    volume
  );
}

export function getExerciseName(
  exercise:
    WorkoutExercise
) {
  if (
    Array.isArray(
      exercise.exercise
    )
  ) {
    return (
      exercise.exercise[0]
        ?.exercise_name ??
      'Exercise'
    );
  }

  return (
    exercise.exercise
      ?.exercise_name ??
    'Exercise'
  );
}

export function getWorkoutTotals(
  workout:
    WorkoutHistoryItem
): WorkoutTotals {
  let sets = 0;
  let reps = 0;
  let volume = 0;

  workout.workout_exercises.forEach(
    (exercise) => {
      exercise.workout_sets.forEach(
        (set) => {
          if (
            !set.completed
          ) {
            return;
          }

          const weight =
            Number(
              set.weight
            ) || 0;

          const setReps =
            Number(
              set.reps
            ) || 0;

          sets += 1;

          reps +=
            setReps;

          volume +=
            weight *
            setReps;
        }
      );
    }
  );

  return {
    sets,
    reps,
    volume,
  };
}