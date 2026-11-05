
import { Redirect } from 'expo-router';
import WorkoutSessionView from '../../components/WorkoutSessionView';
import { useActiveWorkout } from '../../contexts/ActiveWorkoutContext';

export default function WorkoutScreen() {
  const { active } = useActiveWorkout();

  if (!active) {
    return <Redirect href="/" />;
  }

  return <WorkoutSessionView />;
}
