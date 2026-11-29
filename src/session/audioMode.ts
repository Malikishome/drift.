import { setAudioModeAsync } from "expo-audio";

// Silent-switch and background playback are what let a session keep its own
// time while the phone is locked. doNotMix is required by setActiveForLockScreen.
export function configureAudioSession(): Promise<void> {
  return setAudioModeAsync({
    playsInSilentMode: true,
    shouldPlayInBackground: true,
    interruptionMode: "doNotMix",
  });
}
