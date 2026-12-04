import { useAudioPlayer, type AudioPlayer, type AudioStatus } from "expo-audio";
import { useVideoPlayer, VideoView, type VideoSource } from "expo-video";
import { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";

// Temporary tooling for Feature 2a. Add one line per file once it exists:
// Metro fails the bundle on a require() of a missing asset.
const SOUNDS: { name: string; source: number }[] = [
  { name: "white", source: require("../../assets/sounds/white.m4a") },
  { name: "rain", source: require("../../assets/sounds/rain.m4a") },
  { name: "orange", source: require("../../assets/sounds/orange.m4a") },
  { name: "gray", source: require("../../assets/sounds/gray.m4a") },
  { name: "violet", source: require("../../assets/sounds/violet.m4a") },
  { name: "blue", source: require("../../assets/sounds/blue.m4a") },
  { name: "pink", source: require("../../assets/sounds/pink.m4a") },
  { name: "brown", source: require("../../assets/sounds/brown.m4a") },
  { name: "green", source: require("../../assets/sounds/green.m4a") },
  { name: "rain-umbrella", source: require("../../assets/sounds/rain-umbrella.m4a") },
  { name: "rain-porch", source: require("../../assets/sounds/rain-porch.m4a") },
];

const VIDEOS: { name: string; source: number }[] = [];

type LoopStats = { position: number; loops: number };

export default function LoopCheckScreen() {
  const player = useAudioPlayer(null);
  const [activeSound, setActiveSound] = useState<string | null>(null);
  const [stats, setStats] = useState<LoopStats>({ position: 0, loops: 0 });
  const [playerError, setPlayerError] = useState<string | null>(null);

  const videoPlayer = useVideoPlayer(null, (p) => {
    p.loop = true;
    p.muted = true;
  });
  const [activeVideo, setActiveVideo] = useState<string | null>(null);

  useEffect(() => {
    const subscription = player.addListener(
      "playbackStatusUpdate",
      (status: AudioStatus) => {
        if (status.error) {
          console.error("Loop check player error", status.error);
          setPlayerError(status.error);
        }
        if (!status.playing) return;
        setStats((prev) => ({
          position: status.currentTime,
          loops: status.currentTime < prev.position ? prev.loops + 1 : prev.loops,
        }));
      },
    );
    return () => subscription.remove();
  }, [player]);

  const toggleSound = (name: string, source: number) => {
    if (activeSound === name) {
      player.pause();
      setActiveSound(null);
      return;
    }
    setStats({ position: 0, loops: 0 });
    setPlayerError(null);
    startLoop(player, source);
    setActiveSound(name);
  };

  const toggleVideo = (name: string, source: VideoSource) => {
    if (activeVideo === name) {
      videoPlayer.pause();
      setActiveVideo(null);
      return;
    }
    videoPlayer.replace(source);
    videoPlayer.play();
    setActiveVideo(name);
  };

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text accessibilityRole="header" style={styles.title}>
        Loop check
      </Text>

      {playerError && (
        <Text accessibilityRole="alert" style={styles.error}>
          Player error: {playerError}
        </Text>
      )}

      <Text accessibilityRole="header" style={styles.section}>
        Sounds
      </Text>
      {SOUNDS.map(({ name, source }) => {
        const active = activeSound === name;
        return (
          <Pressable
            key={name}
            accessibilityRole="button"
            accessibilityLabel={`${active ? "Stop" : "Play"} ${name}`}
            onPress={() => toggleSound(name, source)}
            style={[styles.row, active && styles.rowActive]}
          >
            <Text style={[styles.rowText, active && styles.rowTextActive]}>
              {name}
            </Text>
            {active && (
              <Text style={styles.rowTextActive}>
                {stats.position.toFixed(1)} s, loops {stats.loops}
              </Text>
            )}
          </Pressable>
        );
      })}

      <Text accessibilityRole="header" style={styles.section}>
        Videos
      </Text>
      {VIDEOS.length === 0 && <Text>No video loops yet</Text>}
      {VIDEOS.map(({ name, source }) => {
        const active = activeVideo === name;
        return (
          <Pressable
            key={name}
            accessibilityRole="button"
            accessibilityLabel={`${active ? "Stop" : "Play"} ${name} video`}
            onPress={() => toggleVideo(name, source)}
            style={[styles.row, active && styles.rowActive]}
          >
            <Text style={[styles.rowText, active && styles.rowTextActive]}>
              {name}
            </Text>
          </Pressable>
        );
      })}
      {activeVideo && (
        <View style={styles.video}>
          <VideoView player={videoPlayer} nativeControls={false} style={styles.video} />
        </View>
      )}
    </ScrollView>
  );
}

// React Compiler treats the hook's player as immutable, so the property write lives here.
function startLoop(player: AudioPlayer, source: number): void {
  player.replace(source);
  player.loop = true;
  player.play();
}

const styles = StyleSheet.create({
  container: { padding: 24, gap: 12 },
  title: { fontSize: 20, fontWeight: "600" },
  section: { fontSize: 16, fontWeight: "600", marginTop: 12 },
  error: { color: "#B3261E" },
  row: {
    minHeight: 44,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: 16,
    borderRadius: 12,
    backgroundColor: "#E8ECE9",
  },
  rowActive: { backgroundColor: "#1F2A24" },
  rowText: { fontSize: 16 },
  rowTextActive: { color: "#FFFFFF" },
  video: { height: 200, borderRadius: 12, overflow: "hidden" },
});
