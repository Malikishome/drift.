import { useAudioPlayer, type AudioPlayer, type AudioStatus } from "expo-audio";
import { Link } from "expo-router";
import { useEffect, useState } from "react";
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

export default function HomeScreen() {
  const player = useAudioPlayer(RAIN_TEST);
  const [stats, setStats] = useState<ProgressStats>(emptyStats);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playerError, setPlayerError] = useState<string | null>(null);

  useEffect(() => {
    const subscription = player.addListener(
      "playbackStatusUpdate",
      (status: AudioStatus) => {
        if (status.error) setPlayerError(status.error);
        if (!status.playing) return;

        const now = Date.now();
        setStats((prev) => {
          const next: ProgressStats = {
            ...prev,
            count: prev.count + 1,
            maxGapMs:
              prev.lastAt > 0
                ? Math.max(prev.maxGapMs, now - prev.lastAt)
                : prev.maxGapMs,
            loops:
              status.currentTime < prev.lastPosition
                ? prev.loops + 1
                : prev.loops,
            lastAt: now,
            lastPosition: status.currentTime,
          };
          if (next.count % 30 === 0) {
            console.log(
              `[audio-test] updates=${next.count} elapsed=${elapsedSeconds(next)}s maxGap=${next.maxGapMs}ms loops=${next.loops}`,
            );
          }
          return next;
        });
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
    setStats(emptyStats());
    enableLoop(player);
    player.setActiveForLockScreen(true, {
      title: "Drift",
      artist: "Background audio test",
    });
    player.play();
    setIsPlaying(true);
  };

  const s = stats;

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

      <Link href="/loop-check" style={styles.link}>
        Loop check
      </Link>

      <View style={styles.stats}>
        <Text>Elapsed: {s.count > 0 ? elapsedSeconds(s) : 0} s</Text>
        <Text>Progress updates: {s.count}</Text>
        <Text>Largest gap: {s.maxGapMs} ms</Text>
        <Text>Loops: {s.loops}</Text>
      </View>
    </View>
  );
}

// React Compiler treats the hook's player as immutable, so the property write lives here.
function enableLoop(player: AudioPlayer): void {
  player.loop = true;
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
  link: { minHeight: 44, padding: 12, fontSize: 16, color: "#1F2A24" },
  error: { color: "#B3261E", textAlign: "center" },
  stats: { gap: 6, alignItems: "flex-start" },
});
