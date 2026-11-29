import { useEffect } from "react";
import { BackHandler, Platform } from "react-native";

export function useAndroidBackHandler(callback: () => boolean) {
  useEffect(() => {
    if (Platform.OS !== "android") return;
    const subscription = BackHandler.addEventListener("hardwareBackPress", callback);
    return () => subscription.remove();
  }, [callback]);
}
