import { useEffect } from "react";
import { Stack, router } from "expo-router";
import { StatusBar } from "expo-status-bar";
import * as Notifications from "expo-notifications";
import { ThemeProvider, useTheme } from "@/context/ThemeContext";

// Configure how notifications are displayed when the app is in the foreground
Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowBanner: true,
    shouldShowList: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function RootLayout() {
  return (
    <ThemeProvider>
      <AppNavigator />
    </ThemeProvider>
  );
}

function AppNavigator() {
  const { mode } = useTheme();

  // ─── Notification tap → deep-link to Tasks screen ─────────
  useEffect(() => {
    // Fires when the user taps a notification while app is backgrounded/closed
    const responseSub = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        const taskId = response.notification.request.content.data?.taskId as
          | string
          | undefined;
        // Navigate to the specific task detail if taskId provided, else Tasks tab
        if (taskId) {
          router.push({ pathname: "/task/[id]", params: { id: taskId } });
        } else {
          router.push("/tasks");
        }
      }
    );

    return () => responseSub.remove();
  }, []);

  return (
    <>
      <StatusBar style={mode === "dark" ? "light" : "dark"} />
      <Stack screenOptions={{ headerShown: false }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen
          name="task/[id]"
          options={{
            headerShown: true,
            title: "Task Details",
            presentation: "modal",
          }}
        />
      </Stack>
    </>
  );
}
