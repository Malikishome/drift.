# Drift — Architecture

How the pieces of Drift work together while the app runs. For *what* Drift is, see
[`project-plan.md`](project-plan.md). For *build order*, see [`build-plan.md`](build-plan.md).

---

## 1. Module map

```
┌──────────────────────── Screens (app/) ────────────────────────┐
│  index.tsx (Home)   session.tsx   done.tsx   about.tsx          │
└───────┬──────────────────┬────────────┬────────────┬────────────┘
        │ start / preview  │ reads      │ reads      │ reads
        ▼                  ▼            ▼            ▼
┌────────────────────── Session engine (src/session/) ───────────┐
│  • session state (one place): stage, sound, endTime, remaining │
│  • stage transitions (the state machine below)                 │
│  • timing checks on every audio progress update                │
│  • fades, pause/resume, captions lookup, minutes calculation   │
└───────┬───────────────────────────────────────────┬────────────┘
        │ controls                                  │ reads
        ▼                                           ▼
┌──────── Audio players (expo-audio) ────────┐  ┌──── Data (src/data/) ────┐
│  soundPlayer  – the chosen loop            │  │  sounds.ts   – catalog   │
│  voicePlayer  – welcome … closing-short    │  │  captions.ts – per voice │
│  chimePlayer  – chime, lower volume        │  │  preferences – last      │
└────────────────────────────────────────────┘  │   length + sound         │
                                                └──────────────────────────┘
   Home also uses a video player (expo-video) for scene backgrounds.
```

**Rules**

- Screens never talk to audio players directly. They ask the session engine.
- Session state lives in **one place**. Screens read it; only the engine changes it.
- The catalog is **data, not code**. Adding a sound means adding files and one catalog entry. The Home rows, the About credits and the backgrounds all read from it.

---

## 2. Session state machine

```
            tap Start
  idle ─────────────────▶ intro ──────────────▶ playing ──────────────▶ ending ─────────▶ done
 (Home)                 welcome →     breathing     chosen sound only    fade → chime +      Done
                        breathing      finished     until endTime        wakeup → closing    screen
                                                                          closing finished ─┘

  hold to end (from intro, playing or ending):
      quick fade → closing-short → done

  phone call (any running stage):  pause everything → resume after the call
  app swiped closed:                state is lost → next launch starts at idle
```

| From | To | Trigger |
| --- | --- | --- |
| idle | intro | User taps **Start** |
| intro | playing | `breathing` voice file sends its *finished* event |
| playing | ending | Audio progress update finds **now ≥ endTime** |
| ending | done | `closing` voice file sends its *finished* event |
| intro / playing / ending | done | **Hold to end** (≈2 s) → quick fade → `closing-short` finishes |

Session state (memory only):

```
stage            idle | intro | playing | ending | done
soundId          the chosen sound
lengthMinutes    10 | 15 | 30
endTime          when the chosen length runs out (clock time)
remainingMs      saved only while paused for a call
endedEarly       true when the user held to end
```

---

## 3. Audio timeline

A 15-minute session (Model 2: the ending plays *after* the chosen length):

```
 time     0:00              ~1:15                               15:00     15:10            ~16:00
          │                  │                                    │         │                 │
 sound    ├── preview sound continues (or fades in) ──────────────┤ fade ───┤                 │
          │                  │                                    │ ~10 s   │                 │
 voice    ├ welcome ─ breathing ┤                                 │         ├ wakeup ─ closing ┤
 chime    │                  │                                    │         ├ chime (quiet) ┤  │
 screen   │ black + captions │ black + dim seconds countdown      │         │ black + captions│ Done
```

- **Start:** if a preview is still playing, the session keeps that sound with no gap. If the preview already faded out, the sound fades back in.
- **Intro:** the voice plays *over* the sound. Voice files are chained: when `welcome` finishes, `breathing` starts.
- **Ending:** at endTime the sound fades out over about 10 seconds. Then `chime` (lower volume) and `wakeup` start together, and `closing` follows when `wakeup` finishes.
- **Hold to end:** the sound fades quickly, then `closing-short` ("Have a great day.").

**Home preview (outside a session)**

- Tapping a sound plays it on the sound player. It fades out on its own after about 20 seconds.
- Switching sounds **crossfades over 2–3 seconds**. During a crossfade two sound players play at once: the old one fading out, the new one fading in.
- The background follows the selection: a solid mood color for noise colors, a video loop for ambient sounds.

---

## 4. Timing rules

**Why the audio drives the timer:** when the phone locks, it pauses app code but keeps
background audio running. A JavaScript countdown can freeze; audio progress updates keep coming.
So the app never counts down. It **compares clock times** on every audio update.

| Rule | How |
| --- | --- |
| End time | At Start: `endTime = now + length` (the length includes the intro) |
| When to start the ending | On each audio progress update: `if now ≥ endTime → stage = ending` |
| On-screen countdown | `endTime − now`, worked out whenever the screen draws |
| Pause for a call | `remaining = endTime − now`; pause **all** players (sound, voice, chime) |
| Resume after a call | `endTime = now + remaining`; resume all players. A call during the intro restarts the intro |
| Current caption | Show **the last line whose start time has passed**, using the voice player's position |
| Minutes on Done | Normal ending: the length picked. Ended early: `length − remaining`, **rounded down**. Under 1 minute: "You took a moment for yourself." |

---

## 5. What lives where

| Where | What | Lifetime |
| --- | --- | --- |
| **Device storage** (AsyncStorage) | Last length, last sound | Survives app restarts |
| **Bundled in the app** | Catalog, captions, sound loops, video loops, voice files, chime | Read-only, ships with the app |
| **Memory only** | Session state (section 2) | Gone when the app closes, on purpose: reopening never shows a stale session |
| **Not stored anywhere** | Accounts, history, analytics | Not in version 1 |

---

## 6. Platform settings that make this work

- **Background audio** enabled for iOS and Android in `app.json` (expo-audio plugin config).
- **Audio mode** set in code to keep playing in the background. On iPhone this also means
  playing with the **silent switch on**, which is required for locked-screen playback.
- Background testing needs a **development build**; Expo Go may not support it.

---

## 7. Known open points

- **A call during the ending:** resume the voice files where they stopped, or restart the wake-up?
  Not decided. Pick one in Phase 5.
- **Video loops:** sources and licenses get settled in Phase 2.
