import { useCallback, useState } from "react";
import {
  View,
  Text,
  Image,
  StyleSheet,
  ScrollView,
  Alert,
  ActivityIndicator,
} from "react-native";
import { useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import Header from "@/components/Header";
import CustomButton from "@/components/CustomButton";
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
  const [image, setImage] = useState<string | null>(null);
  const [location, setLocation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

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
        await saveProfileImage(uri);
        setImage(uri);
      }
    } catch {
      Alert.alert("Error", "Unable to select an image.");
    }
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
    <SafeAreaView style={styles.safeArea}>
      <ScrollView showsVerticalScrollIndicator={false}>
        <Header title="Profile" subtitle="Your CampusMate account" />

        {/* Profile Card */}
        <View style={styles.profileCard}>
          {image ? (
            <Image source={{ uri: image }} style={styles.avatar} />
          ) : (
            <View style={styles.avatarPlaceholder}>
              <Text style={styles.avatarText}>👤</Text>
            </View>
          )}
          <Text style={styles.name}>CampusMate Student</Text>
          <Text style={styles.email}>student@campus.edu</Text>
          <CustomButton
            title="📸 Choose Profile Picture"
            onPress={handlePickImage}
            variant="secondary"
          />
        </View>

        {/* Device Features */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Device Features</Text>

          {/* Location */}
          <View style={styles.featureCard}>
            <Text style={styles.featureEmoji}>📍</Text>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Location</Text>
              {location ? (
                <Text style={styles.featureValue}>📌 {location}</Text>
              ) : (
                <Text style={styles.featureSubtext}>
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
          {loading && <ActivityIndicator style={styles.loader} color={Colors.light.primary} />}

          {/* Notifications */}
          <View style={[styles.featureCard, { marginTop: Spacing.md }]}>
            <Text style={styles.featureEmoji}>🔔</Text>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Notifications</Text>
              <Text style={styles.featureSubtext}>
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
          <View style={[styles.featureCard, { marginTop: Spacing.md }]}>
            <Text style={styles.featureEmoji}>⚙️</Text>
            <View style={styles.featureContent}>
              <Text style={styles.featureTitle}>Settings</Text>
              <Text style={styles.featureSubtext}>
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
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: Colors.light.background,
  },
  profileCard: {
    alignItems: "center",
    backgroundColor: Colors.light.card,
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
    backgroundColor: Colors.light.primaryLight,
    alignItems: "center",
    justifyContent: "center",
  },
  avatarText: {
    fontSize: 40,
  },
  name: {
    fontSize: 22,
    fontWeight: "bold",
    color: Colors.light.text,
  },
  email: {
    fontSize: 14,
    color: Colors.light.textSecondary,
  },
  section: {
    marginTop: Spacing.lg,
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xxl,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: Colors.light.text,
    marginBottom: Spacing.sm,
  },
  featureCard: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: Colors.light.card,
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
    color: Colors.light.text,
  },
  featureSubtext: {
    fontSize: 12,
    color: Colors.light.textSecondary,
    marginTop: 2,
  },
  featureValue: {
    fontSize: 13,
    color: Colors.light.primary,
    fontWeight: "500",
    marginTop: 2,
  },
  loader: {
    marginTop: Spacing.sm,
  },
});
