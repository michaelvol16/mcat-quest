MCAT QUEST: putting it on your iPhone so it works offline

The app is a "home screen web app". It must be hosted once at a real web
address (free), then you add it to your Home Screen from Safari. After you
open it once online, it runs fully offline, and your progress saves on the phone.

EASIEST: Netlify Drop (about 2 minutes, on a computer)
1. Unzip MCAT-Quest.zip so you have a folder called mcat-quest.
2. Go to https://app.netlify.com/drop and sign up for a free account.
3. Drag the mcat-quest folder onto the page. Netlify gives you a link
   like https://something.netlify.app
4. On your iPhone, open that link in SAFARI (not Chrome).
5. Tap the Share button, then "Add to Home Screen", then Add.
6. Open MCAT Quest from the new icon once while online. Done. It now
   works with no internet.

ALTERNATIVE: GitHub Pages
1. Create a free GitHub account and a new public repository.
2. Upload every file in the mcat-quest folder (Add file > Upload files).
3. Settings > Pages > Deploy from branch > main > Save.
4. Open the https://<you>.github.io/<repo>/ link in Safari on the iPhone
   and do steps 5 and 6 above.

NOTES
- Progress lives on the phone only. Deleting the Home Screen app, or
  clearing Safari website data, erases it.
- If you later get an updated version, replace the files on the host and
  open the app once online to pick up the update.
- Files: index.html, app.js, styles.css, q-sci.js (science questions),
  q-cars.js (CARS passages and questions), sw.js (offline cache),
  manifest.webmanifest and icons.
