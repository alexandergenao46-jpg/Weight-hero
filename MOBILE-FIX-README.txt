Weight Hero responsive-redesign — mobile patch
Base: df1985de7e4a208fe857b97117f4c109250fc1db

Copy the src folder from this ZIP over your existing project src folder (merge folders, replace only the five files listed). Do not delete your existing src folder. Back up or commit existing work before copying.

Changes: explicit measured two-column card width/height; compact front and back layout; expo-image for animated rank and muscle art; shared muscle mapping also used by active workout cards. Desktop uses its existing styles. No database, notification, auth, package or profile changes.

The six original animated muscle GIFs are not included. The separate optional muscleGroupGifs.ts requires glutes.gif, hamstrings.gif, triceps.gif, lats.gif, calves.gif and quads.gif in assets/gifs before replacing src/constants/muscleGroupGifs.ts. The uploaded attachments are PNG bytes, so use your working original files.

Restart Expo with npx.cmd expo start --tunnel ngrok -c. Test both card faces, Home/Ranks badges, exercise library and active workout, and desktop.

Static syntax check only; not tested on Android or against installed project dependencies.
