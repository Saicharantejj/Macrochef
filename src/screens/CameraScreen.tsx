import React from "react";
import {
  View,
  Text,
  StyleSheet,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const SAGE_GREEN = "#5A8A7A";
const DEEP_NAVY = "#0F1419";
const LIGHT_TEXT = "#F5F5F5";
const MUTED_TEXT = "#8B93A0";

export default function CameraScreen() {
  return (
    <View style={styles.container}>
      <Ionicons name="camera" size={64} color={SAGE_GREEN} />
      <Text style={styles.title}>Camera Coming Soon</Text>
      <Text style={styles.subtitle}>
        Photo-based ingredient detection will be available in the next release
      </Text>
      <Text style={styles.note}>
        For now, use the Inventory tab to manually add ingredients
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: DEEP_NAVY,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: "700",
    color: LIGHT_TEXT,
    marginTop: 16,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: MUTED_TEXT,
    marginTop: 8,
    textAlign: "center",
    marginBottom: 12,
  },
  note: {
    fontSize: 13,
    color: MUTED_TEXT,
    textAlign: "center",
    fontStyle: "italic",
  },
});
