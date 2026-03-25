STYL Live Sync Firebase Version

FILES
- index.html                File-based dashboard (GitHub profile.json method)
- admin.html                File-based phone builder
- profile.json              File-based live profile
- app.js                    File-based dashboard logic
- admin.js                  File-based admin builder
- live.html                 TRUE live-sync dashboard (Firebase)
- admin-live.html           TRUE live-sync admin page for your phone
- dashboard-firebase.js     Firebase dashboard listener
- admin-firebase.js         Firebase admin saver
- firebase-config.js        Fill this in with your Firebase project values
- firebase-config.example.js Example Firebase config
- styles.css               Shared styling
- qr_premium.png / qr_plain.png
- BOOKING_URL.txt

WHAT YOU WILL USE
If you want true live sync:
1) Put the tablet on live.html
2) Put your phone on admin-live.html
3) Save changes from phone
4) Tablet updates instantly

SETUP STEPS FOR TRUE LIVE SYNC
1. Create a Firebase project
   - Go to Firebase console
   - Add a web app

2. Enable Firestore Database
   - Create database in production or test mode
   - Collection name: styl
   - Document name: liveProfile

3. Fill in firebase-config.js
   - Copy values from your Firebase web app settings
   - Save the file

4. Upload all files to GitHub Pages
   - live.html
   - admin-live.html
   - dashboard-firebase.js
   - admin-firebase.js
   - firebase-config.js
   - styles.css
   - qr files
   - plus the standard files

5. On your tablet
   - Open live.html
   - Keep it open in kiosk browser or Chrome

6. On your phone
   - Open admin-live.html
   - Enter client details
   - Tap Save Live Profile

7. Result
   - The tablet changes instantly without touching it

PHONE-ONLY WORKFLOW
1. Open admin-live.html on your phone
2. Type the client name, trip, and mode
3. Tap Save Live Profile
4. Wait 1 to 2 seconds
5. Tablet updates automatically

FIRESTORE SECURITY RULES (starter example)
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /styl/liveProfile {
      allow read: if true;
      allow write: if true;
    }
  }
}
For real production, lock this down later with authentication.

BEST PRACTICE
- Test first in Chrome on both phone and tablet
- Once working, point kiosk browser to live.html
- Use admin-live.html only on your phone

VOICE CONTROL
- Still included on the dashboard
- Best in Chrome on Android


Cleaned dashboard updates:
- removed AI chip row
- removed voice controls
- restored tab labels with icons
- larger iframe area
- animated time-of-day greeting with guest name


Ultra luxury cinematic mode updates:
- cinematic gold particle greeting area
- removed premium QR text
- added Join Our VIP button in QR area
- VIP button opens Jotform inside iframe (replace config.vipFormUrl with your exact Jotform link)
- voice controls removed


VIP form is now set to: https://stylblackcar.com/contact/
Configured for Option A: open inside dashboard iframe.


Dynamic scrolling personalized ribbon added:
- greeting line now scrolls continuously
- includes guest name, chauffeur, vehicle, trip, and active mode
- auto-updates with time of day and live profile changes


Splash fix added:
- splash auto-hides after 3.5 seconds even if another script errors
- JS made more tolerant of missing optional elements


Latest tuning:
- removed extra smart greeting / voice / trip rows from home and iframe pages
- increased usable iframe area
- resized lower sections so cinematic ribbon and split screen are fully visible
- slowed scrolling speed and increased text size


Voice + trip cleanup:
- removed all voice controls and voice command UI
- removed trip mode tab/card
- removed remaining extra rows from home/dashboard views


Cinematic greeting entrance added:
- bold greeting headline now animates in with glow and slight rise
- greeting updates dynamically with guest name and time of day
- scrolling message remains separate below the headline
