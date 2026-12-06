# SimpLIST Groceries (SP-5 Purple)

**Web app (live):** https://fyreplace2.github.io/SimpLIST-Groceries/app/  ·  **Project website:** https://fyreplace2.github.io/SimpLIST-Groceries/  ·  CS 4850 Senior Project, Section 02, Fall 2026, Kennesaw State University  ·  Ben Burchett

A shared grocery-list app for iOS and Android. Built with React Native (Expo, TypeScript),
Firebase Authentication and Cloud Firestore.

Registered users can create lists, invite other registered users by email, and edit
items together. Changes appear on everyone's phone in real time. Only the list creator can
invite or remove people. Firestore Security Rules enforce this on the server.

## Project structure

```
docs/                       Project website (GitHub Pages) and PDF documents
App.tsx                     Entry component (providers + navigation)
firestore.rules             Server-side security rules (paste into Firebase Console)
src/
  config/firebaseConfig.ts  Firebase web-app settings (fill these in)
  firebase.ts               Creates the Firebase app, Auth (with persistence) and Firestore
  context/AuthContext.tsx   App-wide session state from onAuthStateChanged
  navigation.tsx            Signed-out stack vs. signed-in stack
  services/                 All Firebase reads/writes: auth, lists, items, members
  screens/                  SignIn, Register, Lists, ListDetail, Members
  components/ui.tsx         Shared buttons, inputs, banners, sync indicator
  utils/                    Validation and friendly error messages
```

## Setup from scratch

### Prerequisites
- Node.js 20 LTS or newer (`node -v`)
- The **Expo Go** app on an iPhone or Android phone, or an Android emulator / iOS simulator
- A Google account for Firebase (the free Spark plan is enough)

### 1. Install dependencies
```bash
cd SimpLISTGroceries
npm install
```

### 2. Create the Firebase project
1. Go to https://console.firebase.google.com and click **Create a project**.
2. Go to **Build → Authentication → Get started**, then **Sign-in method → Email/Password → Enable**.
3. Go to **Build → Firestore Database → Create database**. Choose a location and **production mode**.
4. Go to **Project settings → Your apps → Web (`</>`)** and register an app. Copy the `firebaseConfig` values.

### 3. Deploy the security rules
Firestore → **Rules** tab → replace everything with the contents of `firestore.rules` → **Publish**.

### 4. Add your config
Paste the values from step 2.4 into `src/config/firebaseConfig.ts`.

### 5. Run
```bash
npx expo start
```
Scan the QR code with Expo Go (Android) or the Camera app (iOS). Your phone and computer need to be on the
same Wi-Fi. If they can't connect, run `npx expo start --tunnel`.

## Verify it works
1. Register account A. You should be returned to Sign In with a "your account was created" message.
2. Sign in as A, create a list, and add items.
3. Register account B on a second phone/emulator (or sign out and back in).
4. As A, open the list → **Members** → invite B's email. B's Lists screen shows the list with 👥 right away.
5. Have B add or check off an item. A sees the change within a second, with no refresh.
6. As A, remove B. B is sent back to Lists and the list disappears.

## Web version
The same code runs in a browser. `src/firebase.web.ts` replaces `src/firebase.ts` on the web, where the browser keeps the session itself, and `src/utils/dialogs.ts` uses browser dialogs.

Rebuild and publish the live web app (served by GitHub Pages from `docs/app`):
```bash
npx expo export --platform web --output-dir dist
rm -rf docs/app && cp -r dist docs/app
git add docs/app && git commit -m "Rebuild web app" && git push
```
To try it locally first: `npx expo start --web`.

## Scripts
- `npm start` starts the Expo dev server
- `npx tsc --noEmit` runs the type check
