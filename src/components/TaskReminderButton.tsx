/**
 * TaskReminderButton Component
 * Schedules a local notification reminder for a specific task.
 */

import { Alert } from "react-native";
import CustomButton from "./CustomButton";
import { scheduleTaskReminder } from "@/services/device";

interface Props {
  title: string;
}

export default function TaskReminderButton({ title }: Props) {
  async function handleReminder() {
    try {
      await scheduleTaskReminder(title);
      Alert.alert(
        "Reminder scheduled",
        "Your notification will arrive in about 10 seconds."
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
