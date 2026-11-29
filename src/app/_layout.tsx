import { Stack } from "expo-router";
import { useEffect, useState } from "react";
import { StyleSheet, Text, View } from "react-native";

import { configureAudioSession } from "@/session/audioMode";

export default function RootLayout() {
  const [audioError, setAudioError] = useState<string | null>(null);

  useEffect(() => {
    configureAudioSession().catch((error: unknown) => {
      console.error("Audio session setup failed", error);
      setAudioError(error instanceof Error ? error.message : String(error));
    });
  }, []);

  return (
    <View style={styles.root}>
      {audioError && (
        <Text accessibilityRole="alert" style={styles.error}>
          Audio setup failed: {audioError}
        </Text>
      )}
      <Stack />
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1 },
  error: { padding: 12, backgroundColor: "#7A1F1F", color: "#FFFFFF" },
});
