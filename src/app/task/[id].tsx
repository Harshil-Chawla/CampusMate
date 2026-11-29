import { useState, useCallback } from "react";
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useLocalSearchParams, Stack, useFocusEffect } from "expo-router";
import { Spacing, BorderRadius } from "@/constants/theme";
import { useTheme } from "@/context/ThemeContext";
import CustomButton from "@/components/CustomButton";
import TaskReminderButton from "@/components/TaskReminderButton";
import { Task, getTasks, toggleTask, deleteTask } from "@/services/storage";
import { taskCompletedHaptic } from "@/services/device";
import { useAndroidBackHandler } from "@/hooks/useAndroidBackHandler";

export default function TaskDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [task, setTask] = useState<Task | null>(null);
  const { colors } = useTheme();

  useAndroidBackHandler(
    useCallback(() => {
      router.back();
      return true;
    }, [])
  );

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const tasks = await getTasks();
        const found = tasks.find((t) => t.id === id);
        setTask(found ?? null);
      })();
    }, [id])
  );

  async function handleToggle() {
    if (!task) return;
    const wasCompleted = task.completed;
    const updated = await toggleTask(task.id);
    const found = updated.find((t) => t.id === task.id);
    setTask(found ?? null);

    if (!wasCompleted) {
      await taskCompletedHaptic();
    }
  }

  async function handleDelete() {
    if (!task) return;
    await deleteTask(task.id);
    router.back();
  }

  function formatDate(isoString: string) {
    return new Date(isoString).toLocaleDateString("en-US", {
      weekday: "long",
      year: "numeric",
      month: "long",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }

  return (
    <>
      <Stack.Screen options={{ title: task?.title ?? "Task Details", headerShown: true }} />
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]} edges={["bottom"]}>
        <ScrollView style={styles.container}>
          {task ? (
            <>
              <View style={[styles.card, { backgroundColor: colors.card }]}>
                <View style={styles.statusRow}>
                  <Text style={styles.statusEmoji}>
                    {task.completed ? "✅" : "⬜"}
                  </Text>
                  <Text
                    style={[
                      styles.statusText,
                      { color: task.completed ? colors.success : colors.warning },
                    ]}
                  >
                    {task.completed ? "Completed" : "Pending"}
                  </Text>
                </View>
                <Text style={[styles.taskTitle, { color: colors.text }]}>{task.title}</Text>
              </View>

              <View style={[styles.infoCard, { backgroundColor: colors.card }]}>
                <InfoRow
                  label="Due Date"
                  value={`📅 ${task.dueDate}`}
                  colors={colors}
                />
                <InfoRow
                  label="Created"
                  value={formatDate(task.createdAt)}
                  colors={colors}
                />
                <InfoRow label="ID" value={task.id} colors={colors} />
              </View>

              <View style={styles.actions}>
                <TaskReminderButton title={task.title} />
                <View style={{ height: Spacing.sm }} />
                <CustomButton
                  title={task.completed ? "Mark Incomplete" : "Mark Complete"}
                  onPress={handleToggle}
                  variant="secondary"
                />
                <View style={{ height: Spacing.sm }} />
                <CustomButton
                  title="Delete Task"
                  onPress={handleDelete}
                  variant="danger"
                />
              </View>
            </>
          ) : (
            <View style={styles.emptyState}>
              <Text style={styles.emptyEmoji}>🔍</Text>
              <Text style={[styles.emptyText, { color: colors.text }]}>Task not found</Text>
              <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
                This task may have been deleted.
              </Text>
            </View>
          )}
        </ScrollView>
      </SafeAreaView>
    </>
  );
}

function InfoRow({
  label,
  value,
  colors,
}: {
  label: string;
  value: string;
  colors: ReturnType<typeof useTheme>["colors"];
}) {
  return (
    <View style={[styles.infoRow, { borderBottomColor: colors.border }]}>
      <Text style={[styles.infoLabel, { color: colors.textSecondary }]}>{label}</Text>
      <Text style={[styles.infoValue, { color: colors.text }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    padding: Spacing.md,
  },
  card: {
    borderRadius: BorderRadius.md,
    padding: Spacing.lg,
    marginBottom: Spacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  statusRow: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: Spacing.sm,
  },
  statusEmoji: {
    fontSize: 20,
    marginRight: Spacing.sm,
  },
  statusText: {
    fontSize: 14,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 1,
  },
  taskTitle: {
    fontSize: 22,
    fontWeight: "700",
  },
  infoCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: Spacing.sm,
    borderBottomWidth: 1,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: "500",
  },
  infoValue: {
    fontSize: 14,
    fontWeight: "600",
    maxWidth: "60%",
    textAlign: "right",
  },
  actions: {
    gap: Spacing.sm,
  },
  emptyState: {
    alignItems: "center",
    paddingTop: Spacing.xxl * 2,
  },
  emptyEmoji: {
    fontSize: 50,
    marginBottom: Spacing.md,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: "700",
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: Spacing.xs,
  },
});
