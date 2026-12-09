import CustomPlans from '@/components/workout/CustomPlans';
import WorkoutSessionView from '@/components/WorkoutSessionView';
import { useActiveWorkout } from '@/contexts/ActiveWorkoutContext';
import { Page, Heading, Label, Panel, Action } from '@/components/ui/Dashboard';
import { router } from 'expo-router';
export default function WorkoutScreen() {
 const {active,startWorkout}=useActiveWorkout();
 if(active) return <WorkoutSessionView/>;
 return <Page><Heading>Workout</Heading><Label>Choose how you want to train today.</Label><Panel><Heading small>Ready to train?</Heading><Label>Start an empty session and add exercises as you go.</Label><Action label="START WORKOUT" onPress={()=>startWorkout()}/></Panel><Panel><Heading small>Workout plans</Heading><Label>Push / Pull / Legs, Upper / Lower, Full Body and muscle-specific routines. Your weekly completion is tracked.</Label><Action label="BROWSE PLANS" onPress={()=>router.push('/plans')}/></Panel><CustomPlans/></Page>;
}
