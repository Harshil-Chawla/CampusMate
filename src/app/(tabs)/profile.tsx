import { useCallback, useState } from "react";
import { ActivityIndicator, Alert, Image, StyleSheet, Text, View } from "react-native";
import { useFocusEffect } from "expo-router";
import { SafeAreaView } from "react-native-safe-area-context";
import { Colors, Spacing, BorderRadius } from "@/constants/theme";
import Header from "@/components/Header";
import CustomButton from "@/components/CustomButton";
import { getCurrentLocation, pickProfileImage, scheduleTaskReminder } from "@/services/device";
import { loadLocation, loadProfileImage, saveLocation, saveProfileImage } from "@/services/profileStorage";

export default function ProfileScreen() {
  const [image, setImage] = useState<string | null>(null);
  const [location, setLocation] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  useFocusEffect(useCallback(() => {
    loadProfileImage().then(setImage);
    loadLocation().then(setLocation);
  }, []));

  async function handlePickImage() {
    try {
      const uri = await pickProfileImage();
      if (uri) {
        await saveProfileImage(uri);
        setImage(uri);
      }
    } catch {
      Alert.alert("Image unavailable", "Unable to select an image.");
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
      Alert.alert("Location unavailable", error instanceof Error ? error.message : "Try again.");
    } finally {
      setLoading(false);
    }
  }

  async function handleReminder() {
    try {
      await scheduleTaskReminder("Test your CampusMate reminder!");
      Alert.alert("Reminder scheduled", "You should receive a notification in about 10 seconds.");
    } catch (error) {
      Alert.alert("Reminder unavailable", error instanceof Error ? error.message : "Try again.");
    }
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <Header title="Profile" subtitle="Your CampusMate account" />
      <View style={styles.container}>
        <View style={styles.profileCard}>
          {image ? <Image source={{ uri: image }} style={styles.avatar} /> : <View style={styles.avatarPlaceholder}><Text style={styles.avatarText}>👤</Text></View>}
          <Text style={styles.name}>CampusMate Student</Text>
          <Text style={styles.email}>student@campus.edu</Text>
          <CustomButton title="Choose Profile Picture" onPress={handlePickImage} />
        </View>
        <View style={styles.featureCard}>
          <Text style={styles.featureTitle}>Device location</Text>
          <CustomButton title="Get Current Location" onPress={handleLocation} />
          {loading && <ActivityIndicator color={Colors.light.primary} />}
          {location && <Text style={styles.location}>Coordinates: {location}</Text>}
        </View>
        <View style={styles.featureCard}>
          <Text style={styles.featureTitle}>Notifications</Text>
          <CustomButton title="Test Task Reminder" onPress={handleReminder} />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: Colors.light.background },
  container: { flex: 1, padding: Spacing.md },
  profileCard: { alignItems: "center", backgroundColor: Colors.light.card, borderRadius: BorderRadius.md, padding: Spacing.lg, gap: Spacing.sm },
  avatar: { width: 100, height: 100, borderRadius: 50 },
  avatarPlaceholder: { width: 100, height: 100, borderRadius: 50, backgroundColor: Colors.light.primaryLight, alignItems: "center", justifyContent: "center" },
  avatarText: { fontSize: 40 },
  name: { fontSize: 22, fontWeight: "bold", color: Colors.light.text },
  email: { fontSize: 14, color: Colors.light.textSecondary },
  featureCard: { marginTop: Spacing.md, backgroundColor: Colors.light.card, borderRadius: BorderRadius.md, padding: Spacing.md, gap: Spacing.sm },
  featureTitle: { fontSize: 18, fontWeight: "600", color: Colors.light.text },
  location: { color: Colors.light.textSecondary },
});
