import { useCallback, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
  Switch,
  Modal,
  TouchableOpacity,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Spacing, BorderRadius } from "@/constants/theme";
import { useTheme } from "@/context/ThemeContext";
import Header from "@/components/Header";
import CustomButton from "@/components/CustomButton";
import PlatformCard from "@/components/PlatformCard";
import {
  pickProfileImage,
  getCurrentLocation,
  scheduleTaskReminder,
  openDeviceSettings,
} from "@/services/device";
import {
  saveProfileImage,
  loadProfileImage,
  saveLocation,
  loadLocation,
} from "@/services/profileStorage";

export default function ProfileScreen() {
  const { mode, colors, toggleTheme } = useTheme();
  const [image, setImage] = useState<string | null>(null);
  const [location, setLocation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  // ─── Image preview before confirming save ─────────────────
  const [previewUri, setPreviewUri] = useState<string | null>(null);

  useFocusEffect(
    useCallback(() => {
      loadProfileImage().then(setImage);
      loadLocation().then(setLocation);
    }, [])
  );

  async function handlePickImage() {
    try {
      const uri = await pickProfileImage();
      if (uri) {
        // Show preview — don't save yet
        setPreviewUri(uri);
      }
    } catch {
      Alert.alert("Error", "Unable to select an image.");
    }
  }

  async function handleConfirmImage() {
    if (!previewUri) return;
    await saveProfileImage(previewUri);
    setImage(previewUri);
    setPreviewUri(null);
  }

  function handleDiscardImage() {
    setPreviewUri(null);
  }

  async function handleLocation() {
    try {
      setLoading(true);
      const coords = await getCurrentLocation();
      const formatted = `${coords.latitude.toFixed(5)}, ${coords.longitude.toFixed(5)}`;
      await saveLocation(formatted);
      setLocation(formatted);
    } catch (error) {
      Alert.alert(
        "Location unavailable",
        error instanceof Error ? error.message : "Try again.",
        [
          { text: "Cancel", style: "cancel" },
          { text: "Open Settings", onPress: () => openDeviceSettings() },
        ]
      );
    } finally {
      setLoading(false);
    }
  }

  async function handleReminder() {
    try {
      await scheduleTaskReminder("Test your CampusMate reminder!");
      Alert.alert(
        "Reminder scheduled",
        "You should receive a notification in about 10 seconds."
      );
    } catch (error) {
      Alert.alert(
        "Reminder unavailable",
        error instanceof Error ? error.message : "Try again."
      );
    }
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Header title="Profile" subtitle="Your CampusMate account" />

        {/* Profile Card */}
        <View style={[styles.profileCard, { backgroundColor: colors.card }]}>
          {image ? (
            <Image source={{ uri: image }} style={styles.avatar} />
          ) : (
            <View style={[styles.avatarPlaceholder, { backgroundColor: colors.primaryLight }]}>
              <Text style={styles.avatarText}>👤</Text>
            </View>
          )}
          <Text style={[styles.name, { color: colors.text }]}>CampusMate Student</Text>
          <Text style={[styles.email, { color: colors.textSecondary }]}>student@campus.edu</Text>
          <CustomButton
            title="📸 Choose Profile Picture"
            onPress={handlePickImage}
            variant="secondary"
          />
        </View>

        <View style={[styles.appearanceCard, { backgroundColor: colors.card, borderColor: colors.border }]}>
          <Text style={[styles.appearanceTitle, { color: colors.text }]}>Appearance</Text>
          <View style={styles.appearanceRow}>
            <Text style={{ color: colors.text }}>Dark Mode</Text>
            <Switch value={mode === "dark"} onValueChange={toggleTheme} trackColor={{ false: "#94A3B8", true: colors.primary }} />
          </View>
        </View>

        <View style={styles.platformCardContainer}>
          <PlatformCard />
        </View>

        {/* Device Features */}
        <View style={styles.section}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>Device Features</Text>

          {/* Location */}
          <View style={[styles.featureCard, { backgroundColor: colors.card }]}>
            <Text style={styles.featureEmoji}>📍</Text>
            <View style={styles.featureContent}>
              <Text style={[styles.featureTitle, { color: colors.text }]}>Location</Text>
              {location ? (
                <Text style={[styles.featureValue, { color: colors.primary }]}>📌 {location}</Text>
              ) : (
                <Text style={[styles.featureSubtext, { color: colors.textSecondary }]}>
                  Tap to get your current location
                </Text>
              )}
            </View>
          </View>
          <CustomButton
            title="Get Current Location"
            onPress={handleLocation}
            variant="primary"
          />
          {loading && <ActivityIndicator style={styles.loader} color={colors.primary} />}

          {/* Notifications */}
          <View style={[styles.featureCard, { marginTop: Spacing.md, backgroundColor: colors.card }]}>
            <Text style={styles.featureEmoji}>🔔</Text>
            <View style={styles.featureContent}>
              <Text style={[styles.featureTitle, { color: colors.text }]}>Notifications</Text>
              <Text style={[styles.featureSubtext, { color: colors.textSecondary }]}>
                Test a local notification reminder
              </Text>
            </View>
          </View>
          <CustomButton
            title="Test Task Reminder"
            onPress={handleReminder}
            variant="primary"
          />

          {/* Settings */}
          <View style={[styles.featureCard, { marginTop: Spacing.md, backgroundColor: colors.card }]}>
            <Text style={styles.featureEmoji}>⚙️</Text>
            <View style={styles.featureContent}>
              <Text style={[styles.featureTitle, { color: colors.text }]}>Settings</Text>
              <Text style={[styles.featureSubtext, { color: colors.textSecondary }]}>
                Open device settings for permissions
              </Text>
            </View>
          </View>
          <CustomButton
            title="Open Device Settings"
            onPress={openDeviceSettings}
            variant="secondary"
          />
        </View>
      </ScrollView>

      {/* Image Preview Modal — shown before saving */}
      <Modal
        visible={previewUri !== null}
        animationType="slide"
        transparent
        onRequestClose={handleDiscardImage}
      >
        <View style={styles.previewOverlay}>
          <View style={[styles.previewCard, { backgroundColor: colors.card }]}>
            <Text style={[styles.previewTitle, { color: colors.text }]}>
              Use this photo?
            </Text>
            {previewUri && (
              <Image source={{ uri: previewUri }} style={styles.previewImage} />
            )}
            <View style={styles.previewButtons}>
              <TouchableOpacity
                style={[styles.previewBtn, { backgroundColor: colors.border }]}
                onPress={handleDiscardImage}
              >
                <Text style={[styles.previewBtnText, { color: colors.text }]}>
                  Choose Again
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.previewBtn, { backgroundColor: colors.primary }]}
                onPress={handleConfirmImage}
              >
                <Text style={[styles.previewBtnText, { color: "#ffffff" }]}>
                  Use Photo
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  profileCard: {
    alignItems: "center",
    marginHorizontal: Spacing.md,
    padding: Spacing.lg,
    borderRadius: BorderRadius.lg,
    gap: Spacing.sm,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  avatar: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  avatarPlaceholder: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 40,
  },
  name: {
    fontSize: 22,
    fontWeight: "bold",
  },
  email: {
    fontSize: 14,
  },
  section: {
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: Spacing.sm,
  },
  featureCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  featureEmoji: {
    fontSize: 24,
    marginRight: Spacing.sm,
  },
  featureContent: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: "600",
  },
  featureSubtext: {
    fontSize: 12,
    marginTop: 2,
  },
  featureValue: {
    fontSize: 13,
    fontWeight: "500",
    marginTop: 2,
  },
  loader: {
    marginTop: Spacing.sm,
  },
  appearanceCard: { marginHorizontal: Spacing.md, marginTop: Spacing.md, padding: Spacing.md, borderRadius: BorderRadius.md, borderWidth: 1 },
  appearanceTitle: { fontSize: 17, fontWeight: "700" },
  appearanceRow: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginTop: Spacing.md },
  platformCardContainer: { marginHorizontal: Spacing.md },
  // ─── Image preview modal ───────────────────────────────────
  previewOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.6)",
    justifyContent: "flex-end",
  },
  previewCard: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
    alignItems: "center",
    gap: Spacing.md,
  },
  previewTitle: {
    fontSize: 20,
    fontWeight: "700",
  },
  previewImage: {
    width: 200,
    height: 200,
    borderRadius: 100,
  },
  previewButtons: {
    flexDirection: "row",
    gap: Spacing.md,
    marginTop: Spacing.sm,
    width: "100%",
  },
  previewBtn: {
    flex: 1,
    paddingVertical: Spacing.sm + 4,
    paddingHorizontal: Spacing.md,
    borderRadius: BorderRadius.md,
    alignItems: "center",
  },
  previewBtnText: {
    fontSize: 15,
    fontWeight: "600",
  },
});
