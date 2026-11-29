import { useAudioPlayer, type AudioStatus } from "expo-audio";
import { useEffect, useRef, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";

// Temporary Feature 1 screen. Feature 3 replaces it with Home.
const RAIN_TEST = require("../../assets/sounds/rain.m4a");

type ProgressStats = {
  count: number;
  startedAt: number;
  lastAt: number;
  maxGapMs: number;
  loops: number;
  lastPosition: number;
};

const emptyStats = (): ProgressStats => ({
  count: 0,
  startedAt: Date.now(),
  lastAt: 0,
  maxGapMs: 0,
  loops: 0,
  lastPosition: 0,
});

export default function AudioTestScreen() {
  const player = useAudioPlayer(RAIN_TEST);
  const stats = useRef<ProgressStats>(emptyStats());
  const [isPlaying, setIsPlaying] = useState(false);
  const [playerError, setPlayerError] = useState<string | null>(null);
  const [, setRenderTick] = useState(0);

  useEffect(() => {
    player.loop = true;
    const subscription = player.addListener(
      "playbackStatusUpdate",
      (status: AudioStatus) => {
        if (status.error) setPlayerError(status.error);
        if (!status.playing) return;

        const now = Date.now();
        const s = stats.current;
        if (s.lastAt > 0) s.maxGapMs = Math.max(s.maxGapMs, now - s.lastAt);
        if (status.currentTime < s.lastPosition) s.loops += 1;
        s.count += 1;
        s.lastAt = now;
        s.lastPosition = status.currentTime;

        if (s.count % 30 === 0) {
          console.log(
            `[audio-test] updates=${s.count} elapsed=${elapsedSeconds(s)}s maxGap=${s.maxGapMs}ms loops=${s.loops}`,
          );
        }
        setRenderTick((tick) => tick + 1);
      },
    );
    return () => subscription.remove();
  }, [player]);

  const togglePlayback = () => {
    if (isPlaying) {
      player.pause();
      player.setActiveForLockScreen(false);
      setIsPlaying(false);
      return;
    }
    stats.current = emptyStats();
    player.setActiveForLockScreen(true, {
      title: "Drift",
      artist: "Background audio test",
    });
    player.play();
    setIsPlaying(true);
  };

  const s = stats.current;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Background audio test</Text>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={isPlaying ? "Stop rain test" : "Play rain test"}
        onPress={togglePlayback}
        style={styles.button}
      >
        <Text style={styles.buttonText}>{isPlaying ? "Stop" : "Play"}</Text>
      </Pressable>

      {playerError && (
        <Text accessibilityRole="alert" style={styles.error}>
          Player error: {playerError}
        </Text>
      )}

      <View style={styles.stats}>
        <Text>Elapsed: {s.count > 0 ? elapsedSeconds(s) : 0} s</Text>
        <Text>Progress updates: {s.count}</Text>
        <Text>Largest gap: {s.maxGapMs} ms</Text>
        <Text>Loops: {s.loops}</Text>
      </View>
    </View>
  );
}

function elapsedSeconds(s: ProgressStats): number {
  return Math.round((s.lastAt - s.startedAt) / 1000);
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 24,
    padding: 24,
  },
  title: { fontSize: 20, fontWeight: "600" },
  button: {
    minHeight: 56,
    minWidth: 160,
    alignItems: "center",
    justifyContent: "center",
    borderRadius: 28,
    backgroundColor: "#1F2A24",
  },
  buttonText: { color: "#FFFFFF", fontSize: 18, fontWeight: "700" },
  error: { color: "#B3261E", textAlign: "center" },
  stats: { gap: 6, alignItems: "flex-start" },
});
