# drift.
 
**Disconnect from the noise. Reconnect with yourself.**
 
drift. is a digital wellness app that helps people step away from digital distractions
and reset their minds through guided, eyes-closed sessions with ambient sound.
 
<!-- Add a demo GIF or screenshots here once the Home screen is built -->
 
> Status: in development (Phase 1, background audio test). See the [build plan](docs/build-plan.md).
 
---
 
## Why drift.?
 
Most breaks turn into scrolling. drift. is a short, screen-free break you can fully let go into:
 
- A calm voice guides you in: *close your eyes, breathe, let go*
- Your chosen sound plays for 10, 15 or 30 minutes, even with the phone locked
- A gentle chime and a spoken message bring you back, so you never have to check the time
## Features
 
- **Guided reset sessions:** a welcome, a breathing exercise, a quiet reset, and a gentle wake-up
- **Choose your length:** 10, 15 or 30 minutes
- **Ambient sound selection:** 18 sounds across noise colors, rain, nature and indoor
- **Tap to preview:** the background changes to match the sound (mood colors and video loops)
- **Breathing exercise** built into every session
- **Captions:** a black session screen shows what the voice is saying
- **Press and hold to end early**, and sessions pause for phone calls
- **Works fully offline:** no account, no tracking
### Coming later
 
- Session history and streaks
- Custom session lengths
- Layering two sounds at once
## Tech stack
 
- **React Native + Expo** (TypeScript, Expo Router)
- **expo-audio**: looping, fades, background playback
- **expo-video**: background scene loops
- **AsyncStorage**: saved preferences
## How it works
 
The phone pauses app code when the screen locks, but background audio keeps running. So drift.
never counts down in JavaScript. It saves an **end time** at Start and checks it on every audio
progress update. Details are in [ARCHITECTURE.md](docs/ARCHITECTURE.md).
 
## Getting started
 
### Prerequisites
 
- [Node.js](https://nodejs.org/) (LTS)
- A phone with **Expo Go** for UI work, or a **development build** for background audio testing
- Optional: **Android Studio** (Android emulator) or **Xcode** on a Mac (iOS simulator)
### Install and run
 
```bash
git clone https://github.com/YOUR-USERNAME/drift.git
cd drift
npm install
npx expo start
```
 
Scan the QR code with Expo Go, or press `a` for an Android emulator / `i` for an iOS simulator.
 
### Media files
 
Sound, video and voice files are **not included in this repo** because of their licenses.
To run the full app, add them to:
 
```
assets/sounds/   # sound loops (.m4a)
assets/video/    # scene video loops (.mp4)
assets/voice/    # welcome, breathing, chime, wakeup, closing, closing-short (.m4a)
```
 
File names must match the entries in `src/data/sounds.ts`.
 
## Project structure
 
```
app/          Screens: Home, Session, Done, About
src/data/     Sound catalog, captions, preferences
src/session/  Session engine: stages, timing, fades, pause/resume
docs/         Project plan, build plan, architecture, design references
```
 
## Docs
 
- [Project plan](docs/project-plan.md): what drift. is and why
- [Build plan](docs/build-plan.md): phases, tasks and progress
- [Architecture](docs/ARCHITECTURE.md): how the pieces work together
- [Home screen reference](docs/reference/home-screen-E.html): open in a browser
## Credits
 
Sound and video credits are listed in the app's About screen.
 
## Author
 
Built by Collin Pierre.
 
