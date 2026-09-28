# MiGPA app

The real MiGPA app for MIU Egypt students, built with Expo (SDK 57). One codebase covers Android, iOS, web, and desktop through the web build.

## What works now

- Sign-in with a school email (`@miuegypt.edu.eg`), then one-time connection to the Student Portal and Moodle. Until the connectors are finished, connecting loads a sample student.
- Today, Schedule, Tasks, GPA (goal and needed grades), Attendance (25% limit) and Settings tabs.
- **Alarms**
  - Class reminder before each lecture or lab (5 to 30 min).
  - Day-before reminder for the first class of each day.
  - Suggested wake-up alarm: first class minus drive time minus getting ready.
  - Bedtime reminder based on the sleep goal.
  - Check-in after each class: Attended, Missed or Cancelled.
- **Sound**
  - Six built-in tones: Blast, Siren, Digital, Radar, Bell and Rise.
  - Separate tones for wake-up and class alarms.
  - Volume at 25, 50, 75 or 100%.
  - Maximum loudness option, gradual fade-in and vibration.
  - A full-screen alarm shows the room, start time and whether the class is a lecture or lab.

## How loud it gets on each platform

| Platform | How the alarm rings |
|---|---|
| Android | Each tone has its own notification channel on the **alarm** audio stream, set to maximum importance, allowed through Do Not Disturb and shown on the lock screen. It plays at the phone's alarm volume even when the phone is on silent. |
| iOS | The alarm is a time-sensitive notification, so it can break through Focus modes. Apple caps a notification sound at 30 s. Bypassing the mute switch needs Apple's Critical Alerts entitlement, which must be requested from Apple (flag `CRITICAL` in `src/alarms/scheduler.ts`). When the app is open, the tone loops at full volume even when the phone is muted. |
| Web, Windows and Mac | The tone runs through a compressor, a gain boost and a limiter, so it plays at full power the whole time. The app or browser tab must stay open. A desktop wrapper (Electron or Tauri) is planned so alarms can ring while the app is closed. |

The tone files are 28-second WAVs peaking at −0.2 dBFS. The Blast tone is about as loud as a digital sound can be. Rebuild them with `npm run tones`.

## Run it

```bash
npm install
npm test               # core logic tests
npm run typecheck
npx expo start --web   # quickest way to see it
npm run build:web      # static web build in dist/
```

Custom alarm sounds and alarm channels need a development build. They do not work in Expo Go.

```bash
npx expo run:android         # or: npx eas-cli@latest build --profile development --platform android
npx expo run:ios             # needs a Mac with Xcode, or build with EAS
```

## Still to do

- **Portal connector.** The portal's private API still needs mapping. Someone logged in as a student has to record its network requests. `src/connectors/portal.ts` explains the steps.
- **Moodle connector.** The code in `src/connectors/moodle.ts` is written but not yet connected to a real account. It uses Moodle's mobile-app token flow, so MiGPA never sees the student's password.
- **Google sign-in.** This needs OAuth client IDs, and it must be limited to `miuegypt.edu.eg` accounts.
- **Desktop wrapper** for Windows and Mac.

## Layout

- `src/app/`: screens (Expo Router).
- `src/core/`: GPA, schedule, attendance and alarm maths, with tests.
- `src/alarms/`: tones, the player (`player.ts` for phones, `player.web.ts` for web and desktop) and the OS scheduler.
- `src/connectors/`: Portal and Moodle connectors, plus sample data.
- `src/store/`: app state, saved on the device.
- `src/ui/`: theme, icons, shared components and the full-screen alarm.
- `scripts/make_tones.py`: generates the tone files.
