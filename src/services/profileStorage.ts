import AsyncStorage from "@react-native-async-storage/async-storage";

const PROFILE_IMAGE_KEY = "@campusmate_profile_image";

export async function saveProfileImage(uri: string): Promise<void> {
  await AsyncStorage.setItem(PROFILE_IMAGE_KEY, uri);
}

export async function loadProfileImage(): Promise<string | null> {
  return AsyncStorage.getItem(PROFILE_IMAGE_KEY);
}
