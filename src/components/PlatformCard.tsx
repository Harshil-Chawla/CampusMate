import { Platform, StyleSheet, Text, View } from "react-native";
import { BorderRadius, Spacing } from "@/constants/theme";
import { useTheme } from "@/context/ThemeContext";

export default function PlatformCard() {
  const { colors } = useTheme();

  return (
    <View style={[styles.card, { backgroundColor: colors.card, borderColor: colors.border }, Platform.OS === "ios" ? styles.ios : styles.android]}>
      <Text style={{ color: colors.text, fontSize: 16 }}>
        Running on {Platform.OS.toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: { padding: Spacing.md, borderWidth: 1, borderRadius: BorderRadius.md, marginTop: Spacing.md },
  ios: { shadowColor: "#000", shadowOffset: { width: 0, height: 3 }, shadowOpacity: 0.1, shadowRadius: 5 },
  android: { elevation: 4 },
});
