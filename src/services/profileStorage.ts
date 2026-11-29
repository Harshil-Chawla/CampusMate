import AsyncStorage from "@react-native-async-storage/async-storage";

const PROFILE_IMAGE_KEY = "@campusmate_profile_image";
const LOCATION_KEY = "@campusmate_last_location";

export async function saveProfileImage(uri: string): Promise<void> {
  await AsyncStorage.setItem(PROFILE_IMAGE_KEY, uri);
}

export async function loadProfileImage(): Promise<string | null> {
  return AsyncStorage.getItem(PROFILE_IMAGE_KEY);
}

export async function saveLocation(location: string): Promise<void> {
  await AsyncStorage.setItem(LOCATION_KEY, location);
}

export async function loadLocation(): Promise<string | null> {
  return AsyncStorage.getItem(LOCATION_KEY);
}
