/**
 * TaskReminderButton Component
 * Schedules a local notification reminder for a specific task.
 * On tap, the notification deep-links back to this task's detail screen.
 */

import { Alert } from "react-native";
import CustomButton from "./CustomButton";
import { scheduleTaskReminder } from "@/services/device";

interface Props {
  title: string;
  taskId?: string;
}

export default function TaskReminderButton({ title, taskId }: Props) {
  async function handleReminder() {
    try {
      await scheduleTaskReminder(title, taskId);
      Alert.alert(
        "Reminder scheduled",
        "Your notification will arrive in about 10 seconds. Tap it to come back to this task."
      );
    } catch (error) {
      Alert.alert(
        "Reminder unavailable",
        error instanceof Error ? error.message : "Try again."
      );
    }
  }

  return (
    <CustomButton
      title="🔔 Remind me in 10 seconds"
      onPress={handleReminder}
      variant="secondary"
    />
  );
}
