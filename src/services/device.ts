/**
 * Device API Service
 * Handles native device capabilities: camera, location, notifications, haptics.
 * Each function manages its own permission requests.
 */

import * as ImagePicker from "expo-image-picker";
import * as Location from "expo-location";
import * as Notifications from "expo-notifications";
import { AndroidImportance } from "expo-notifications";
import * as Haptics from "expo-haptics";
import { Platform, Linking } from "react-native";

// ─── IMAGE PICKER ─────────────────────────────────────────────

export async function pickProfileImage(): Promise<string | null> {
  const result = await ImagePicker.launchImageLibraryAsync({
    mediaTypes: ["images"],
    allowsEditing: true,
    aspect: [1, 1],
    quality: 0.7,
  });

  if (result.canceled) {
    return null;
  }

  return result.assets[0].uri;
}

// ─── DEVICE LOCATION ──────────────────────────────────────────

export async function getCurrentLocation() {
  const permission = await Location.requestForegroundPermissionsAsync();

  if (!permission.granted) {
    if (!permission.canAskAgain) {
      throw new Error(
        "Location permission is disabled. Enable it in your device settings."
      );
    }
    throw new Error(
      "Location permission is required to access your current location."
    );
  }

  const location = await Location.getCurrentPositionAsync({
    accuracy: Location.Accuracy.Balanced,
  });

  return {
    latitude: location.coords.latitude,
    longitude: location.coords.longitude,
  };
}

// ─── LOCAL NOTIFICATIONS ──────────────────────────────────────

export async function requestNotificationPermission(): Promise<boolean> {
  if (Platform.OS === "android") {
    await Notifications.setNotificationChannelAsync("tasks", {
      name: "Task reminders",
      importance: AndroidImportance.DEFAULT,
    });
  }

  const current = await Notifications.getPermissionsAsync();

  if (current.granted) {
    return true;
  }

  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted;
}

export async function scheduleTaskReminder(title: string, taskId?: string): Promise<string> {
  const allowed = await requestNotificationPermission();

  if (!allowed) {
    throw new Error("Notification permission was denied.");
  }

  const id = await Notifications.scheduleNotificationAsync({
    content: {
      title: "CampusMate task reminder",
      body: title,
      sound: true,
      // Pass taskId so the tap handler can deep-link to the right screen
      data: { taskId: taskId ?? null },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.TIME_INTERVAL,
      seconds: 10,
      channelId: "tasks",
    },
  });

  return id;
}

// ─── HAPTIC FEEDBACK ──────────────────────────────────────────

export async function taskCompletedHaptic() {
  await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success);
}

// ─── DEVICE SETTINGS ──────────────────────────────────────────

export async function openDeviceSettings() {
  await Linking.openSettings();
}
