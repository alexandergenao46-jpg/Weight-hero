git add .
git commit -m "Update login work"
git push origin login-work

run
npx.cmd expo install @react-native-async-storage/async-storage

To start expo:
npx.cmd expo start -c
npx.cmd expo start --tunnel ngrok -c

To open web:
w

install:
npx expo install expo-sqlite

Create in Root:
.env.local

EXPO_PUBLIC_SUPABASE_URL=https://jozgpxkbyvmoucodgwit.supabase.com
EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY=sb_publishable_hqu-FnKBOzGh3eMe6wWnrw_nbrhCOHp

how to get started
1. Clone repository

    Decide what the app actually needs to do first. Before everyone starts coding random features, we should agree on the basic version of Weight Hero. For example, the app should probably let a user start a workout, add exercises, enter sets/reps/weight, finish the workout, and then look back at previous workouts. That gives us a clear goal so we do not waste time building features we might not need yet.

2. npm install
    
    Plan the screens before making everything look nice. We should create the main pages of the app first, even if they are simple placeholders. For example, we could have a Home page, Workout page, Exercise page, History page, and Profile page. Once the screens exist and the buttons can move between them, we can improve the design afterward. This helps us understand how the app is supposed to flow.

3. npx expo start

Use GitHub branches so we do not overwrite each other’s work. Instead of everybody making changes directly to main, each person should make their own branch for whatever they are working on. For example, one person might work on home-screen, another on workout-screen, and another on history-screen. When someone finishes their part, we can merge it into main. This makes group work much safer because two people are less likely to accidentally replace each other’s code.

4. Create a branch before working

Make reusable components instead of copying the same code everywhere. If we use the same type of button, exercise card, header, or set row on several screens, we s hould make it once as a component and reuse it. For example, instead of designing a "Start Workout" style button separately on five pages, we could have one WorkoutButton.tsx component. Then if we change the design later, we only have to change it once.