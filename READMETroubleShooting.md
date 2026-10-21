# MyFirstApp

MyFirstApp is a React Native application built with Expo.

This project uses Supabase for authentication and database functionality.

---

# Project Setup

## Requirements

Make sure the following are installed:

- Node.js
- npm
- Git
- Expo
- VS Code

You can check whether Node.js and npm are installed with:

```powershell
node -v
npm -v

Install Project Dependencies
After cloning the project or pulling changes from GitHub, run:
npm install
If PowerShell blocks npm, use:
npm.cmd install
This installs everything listed inside:
package.json

Start the Expo Project
Normally, start the project with:
npx expo start
If PowerShell blocks npx, use:
npx.cmd expo start
To start Expo and clear the cache:
npx.cmd expo start -c
Clearing the cache can help fix problems after:
switching Git branches
installing new packages
changing navigation
changing Supabase configuration
pulling changes from GitHub

Supabase Setup
This project uses Supabase for authentication and database functionality.
Important packages used by the project:
@supabase/supabase-js
@react-native-async-storage/async-storage
react-native-url-polyfill
If these packages are missing, install them with:
npx.cmd expo install @react-native-async-storage/async-storage
npx.cmd expo install react-native-url-polyfill
npm.cmd install @supabase/supabase-js
Then restart Expo:
npx.cmd expo start -c

Environment Variables
The Supabase connection information should be stored in an environment file.
Example:
.env
The environment file should contain:
EXPO_PUBLIC_SUPABASE_URL=YOUR_SUPABASE_URL
EXPO_PUBLIC_SUPABASE_KEY=YOUR_SUPABASE_KEY
Do not add spaces around the = signs.
Example:
EXPO_PUBLIC_SUPABASE_URL=https://example.supabase.co
EXPO_PUBLIC_SUPABASE_KEY=your_key_here
After changing the .env file, restart Expo:
npx.cmd expo start -c

Supabase Service File
The Supabase client is located in:
src/services/supabase.ts
The project may use imports similar to:
import 'react-native-url-polyfill/auto';

import AsyncStorage from '@react-native-async-storage/async-storage';

import { createClient } from '@supabase/supabase-js';
If Expo says it cannot find one of these modules, install the missing dependency.

Common Error: AsyncStorage Cannot Be Found
If Expo displays:
Unable to resolve module @react-native-async-storage/async-storage
install AsyncStorage:
npx.cmd expo install @react-native-async-storage/async-storage
Then restart Expo:
npx.cmd expo start -c

Common Error: PowerShell Blocks npm or npx
Windows PowerShell may display an error similar to:
npx.ps1 cannot be loaded because running scripts is disabled on this system
or:
PSSecurityException
UnauthorizedAccess
This is a PowerShell execution policy issue.
Quick Fix
Instead of:
npx expo start
use:
npx.cmd expo start
Instead of:
npm install
use:
npm.cmd install
Example package installation:
npx.cmd expo install @react-native-async-storage/async-storage

Permanent PowerShell Fix
If you want normal npm and npx commands to work in PowerShell, run:
Set-ExecutionPolicy -Scope CurrentUser RemoteSigned
PowerShell may ask:
Do you want to change the execution policy?
Enter:
Y
Then close PowerShell and reopen it.
After that, commands such as these should normally work:
npm install
npx expo start
If you do not want to change the execution policy, simply keep using:
npm.cmd
npx.cmd

Git Workflow
Before making changes, check which branch you are currently using:
git branch
The branch with the * is the current branch.
Example:
main
* login-work
pre-supabase
In this example, the current branch is:
login-work

Switch Git Branches
To switch to an existing branch:
git switch login-work
Do NOT use:
git switch branch login-work
The word branch should not be included.

Create a New Git Branch
To create a new branch and immediately switch to it:
git switch -c branch-name
Example:
git switch -c database-work
Then push the new branch to GitHub:
git push -u origin database-work
After the upstream branch is created, future pushes can simply use:
git push

Get Latest Git Changes
Before working on a shared branch, it is usually a good idea to pull the newest changes.
Run:
git pull
If you want to pull from a specific remote branch:
git pull origin login-work

Pull a Branch That Does Not Exist Locally
First fetch the branches from GitHub:
git fetch origin
Then create a local branch connected to the remote branch:
git switch -c login-work --track origin/login-work
After that, verify the branch:
git branch

Save Changes to Git
After making changes:
git add .
Then create a commit:
git commit -m "Describe your changes"
Example:
git commit -m "Added login system"
Then push:
git push

First Push From a New Branch
If Git says:
The current branch has no upstream branch
run:
git push --set-upstream origin branch-name
Example:
git push --set-upstream origin login-work
After that, future pushes can use:
git push

Git Push Rejected
You may see an error similar to:
rejected
non-fast-forward
Updates were rejected because the tip of your current branch is behind its remote counterpart
This usually means someone pushed changes to GitHub that you do not have locally yet.
Pull the remote changes:
git pull origin login-work
If necessary, you can use:
git pull --rebase origin login-work
Then push again:
git push origin login-work
Do not force-push unless you specifically know you want to overwrite the remote branch.

Merge Conflicts
A merge conflict happens when Git cannot automatically combine two versions of a file.
VS Code will usually show sections similar to:
<<<<<<< HEAD

your code

=======

other branch code

>>>>>>> branch-name
Choose the code that should remain and remove the conflict markers.
Then save the file.
After resolving the conflict:
git add .
Then commit:
git commit -m "Resolve merge conflict"
Then push:
git push

Rebase Conflict
If you are currently performing a rebase and Git stops because of a conflict:
Fix the conflicted file.
Save the file.
Run:
git add .
Then:
git rebase --continue
Repeat until the rebase finishes.
Then push:
git push
If Git says:
fatal: No rebase in progress
then there is currently no active rebase.

After Switching Branches
Different Git branches may use different packages.
After switching branches, run:
npm.cmd install
This is especially important if the branch changed:
package.json
package-lock.json
Then restart Expo:
npx.cmd expo start -c

After Pulling From GitHub
If another team member added a package, your computer does not automatically install that package just because you pulled the code.
After pulling:
git pull
run:
npm.cmd install
Then restart Expo:
npx.cmd expo start -c

Common Dependency Fix
If the app suddenly shows missing-module errors after changing branches or pulling updates, try:
npm.cmd install
Then:
npx.cmd expo start -c
If the Supabase packages are specifically missing:
npx.cmd expo install @react-native-async-storage/async-storage
npx.cmd expo install react-native-url-polyfill
npm.cmd install @supabase/supabase-js
Then:
npx.cmd expo start -c

Recommended Workflow Before Working
When starting work on the project:
git branch
git pull
npm.cmd install
npx.cmd expo start
If Expo behaves strangely:
npx.cmd expo start -c

Recommended Workflow After Working
When finished making changes:
git status
git add .
git commit -m "Describe changes"
git push

Useful Git Commands
Check current branch:
git branch
Check changed files:
git status
Switch branch:
git switch branch-name
Create branch:
git switch -c branch-name
Download latest remote branch information:
git fetch origin
Pull changes:
git pull
Stage changes:
git add .
Commit changes:
git commit -m "Message"
Push changes:
git push
View recent commits:
git log --oneline

Quick Troubleshooting Checklist
If the app worked before but suddenly stops working:
Make sure you are on the correct Git branch.
git branch
Pull the latest changes.
git pull
Install dependencies.
npm.cmd install
Clear the Expo cache.
npx.cmd expo start -c
Check the .env file.
Make sure it contains:
EXPO_PUBLIC_SUPABASE_URL=
EXPO_PUBLIC_SUPABASE_KEY=
Check for missing packages.
For Supabase:
npx.cmd expo install @react-native-async-storage/async-storage
npx.cmd expo install react-native-url-polyfill
npm.cmd install @supabase/supabase-js
Restart Expo.
npx.cmd expo start -c

Important Notes for Team Members
Whenever someone adds a new npm or Expo package, the following files should also be committed:
package.json
package-lock.json
Other team members should then run:
npm.cmd install
after pulling the changes.
Do not manually copy the node_modules folder between computers.
Each team member should install dependencies locally using:
npm.cmd install

Main Project Troubleshooting Command
If you are unsure what to do after pulling or switching branches, try:
npm.cmd install
npx.cmd expo start -c
This will solve many common dependency and Expo cache problems.

One thing I would **not** put in the README is your actual Supabase URL/key values. Keep the README examples as placeholders like `YOUR_SUPABASE_URL` and `YOUR_SUPABASE_KEY`, especially if the GitHub repository is public.
