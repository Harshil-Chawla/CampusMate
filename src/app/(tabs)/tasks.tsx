import { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  TextInput,
  Modal,
  KeyboardAvoidingView,
  Platform,
  Alert,
  ScrollView,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router, useFocusEffect } from "expo-router";
import { Spacing, BorderRadius } from "@/constants/theme";
import { useTheme } from "@/context/ThemeContext";
import Header from "@/components/Header";
import CustomButton from "@/components/CustomButton";
import TaskCard from "@/components/TaskCard";
import { taskCompletedHaptic } from "@/services/device";
import {
  Task,
  getTasks,
  addTask,
  toggleTask,
  deleteTask,
} from "@/services/storage";

export default function TasksScreen() {
  const { colors } = useTheme();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [newTitle, setNewTitle] = useState("");
  const [newDueDate, setNewDueDate] = useState("Today");
  // ─── Action lifecycle state ────────────────────────────────
  const [isSaving, setIsSaving] = useState(false);

  // Load tasks every time the screen comes into focus
  useFocusEffect(
    useCallback(() => {
      loadTasks();
    }, [])
  );

  async function loadTasks() {
    const loaded = await getTasks();
    setTasks(loaded);
  }

  async function handleAddTask() {
    if (!newTitle.trim()) {
      Alert.alert("Error", "Please enter a task title.");
      return;
    }
    setIsSaving(true);
    try {
      await addTask(newTitle.trim(), newDueDate);
      setNewTitle("");
      setNewDueDate("Today");
      setModalVisible(false);
      await loadTasks();
    } catch {
      Alert.alert("Error", "Failed to save task. Please try again.");
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggle(id: string) {
    const task = tasks.find((item) => item.id === id);
    const updated = await toggleTask(id);
    setTasks(updated);

    if (task && !task.completed) {
      await taskCompletedHaptic();
    }
  }

  async function handleDelete(id: string) {
    Alert.alert("Delete Task", "Are you sure you want to delete this task?", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Delete",
        style: "destructive",
        onPress: async () => {
          const updated = await deleteTask(id);
          setTasks(updated);
        },
      },
    ]);
  }

  const completedCount = tasks.filter((t) => t.completed).length;
  const totalCount = tasks.length;
  const progress = totalCount > 0 ? completedCount / totalCount : 0;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <Header title="Tasks" subtitle={`${completedCount}/${totalCount} completed`} />

      {/* Progress Bar */}
      <View style={styles.progressContainer}>
        <View style={[styles.progressBar, { backgroundColor: colors.border }]}>
          <View
            style={[styles.progressFill, { width: `${progress * 100}%`, backgroundColor: colors.success }]}
          />
        </View>
        <Text style={[styles.progressText, { color: colors.success }]}>{Math.round(progress * 100)}%</Text>
      </View>

      {/* Add Task Button */}
      <View style={styles.buttonContainer}>
        <CustomButton
          title="+ Add New Task"
          onPress={() => setModalVisible(true)}
          variant="primary"
        />
      </View>

      {/* Task List */}
      <FlatList
        data={tasks}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        renderItem={({ item }) => (
          <TaskCard
            title={item.title}
            completed={item.completed}
            dueDate={item.dueDate}
            onToggle={() => handleToggle(item.id)}
            onDelete={() => handleDelete(item.id)}
            onPress={() => router.push({ pathname: "/task/[id]", params: { id: item.id } })}
          />
        )}
        ListEmptyComponent={
          <View style={styles.emptyState}>
            <Text style={styles.emptyEmoji}>🎉</Text>
            <Text style={[styles.emptyText, { color: colors.text }]}>No tasks yet!</Text>
            <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
              Tap the button above to add your first task.
            </Text>
          </View>
        }
      />

      {/* Add Task Modal */}
      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent
        onRequestClose={() => setModalVisible(false)}
      >
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : "height"}
          style={styles.modalOverlay}
        >
          <ScrollView
            contentContainerStyle={[styles.modalContent, { backgroundColor: colors.card }]}
            keyboardShouldPersistTaps="handled"
          >
            <Text style={[styles.modalTitle, { color: colors.text }]}>New Task</Text>

            <Text style={[styles.inputLabel, { color: colors.text }]}>Task Title</Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Complete assignment"
              placeholderTextColor={colors.textSecondary}
              value={newTitle}
              onChangeText={setNewTitle}
              autoFocus
            />

            <Text style={[styles.inputLabel, { color: colors.text }]}>Due Date</Text>
            <View style={styles.dueDateRow}>
              {["Today", "Tomorrow", "This Week", "Later"].map((date) => (
                <TouchableOpacity
                  key={date}
                  style={[
                    styles.dueDateChip,
                    { backgroundColor: newDueDate === date ? colors.primary : colors.background, borderColor: newDueDate === date ? colors.primary : colors.border },
                  ]}
                  onPress={() => setNewDueDate(date)}
                >
                  <Text
                    style={[
                      styles.dueDateChipText,
                    { color: newDueDate === date ? "#ffffff" : colors.textSecondary },
                    ]}
                  >
                    {date}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <View style={styles.modalButtons}>
              <CustomButton
                title="Cancel"
                onPress={() => {
                  setNewTitle("");
                  setModalVisible(false);
                }}
                variant="secondary"
                disabled={isSaving}
              />
              <View style={{ width: Spacing.sm }} />
              {isSaving ? (
                <View style={[styles.savingIndicator, { backgroundColor: colors.primary }]}>
                  <ActivityIndicator color="#ffffff" size="small" />
                  <Text style={styles.savingText}>Saving…</Text>
                </View>
              ) : (
                <CustomButton title="Add Task" onPress={handleAddTask} variant="primary" />
              )}
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  progressContainer: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
    gap: Spacing.sm,
  },
  progressBar: {
    flex: 1,
    height: 8,
    borderRadius: BorderRadius.sm,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    borderRadius: BorderRadius.sm,
  },
  progressText: {
    fontSize: 14,
    fontWeight: "600",
    minWidth: 40,
    textAlign: "right",
  },
  buttonContainer: {
    paddingHorizontal: Spacing.md,
    marginBottom: Spacing.md,
  },
  listContent: {
    paddingHorizontal: Spacing.md,
    paddingBottom: Spacing.xl,
  },
  emptyState: {
    alignItems: "center",
    padding: Spacing.xl,
    marginTop: Spacing.xl,
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: Spacing.sm,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: "600",
  },
  emptySubtext: {
    fontSize: 14,
    marginTop: Spacing.xs,
    textAlign: "center",
  },
  // Modal styles
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(0,0,0,0.5)",
  },
  modalContent: {
    borderTopLeftRadius: BorderRadius.xl,
    borderTopRightRadius: BorderRadius.xl,
    padding: Spacing.lg,
    paddingBottom: Spacing.xxl,
  },
  modalTitle: {
    fontSize: 22,
    fontWeight: "700",
    marginBottom: Spacing.lg,
    textAlign: "center",
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: "600",
    marginBottom: Spacing.xs,
  },
  input: {
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    fontSize: 16,
    marginBottom: Spacing.md,
    borderWidth: 1,
  },
  dueDateRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  dueDateChip: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.sm,
    borderRadius: BorderRadius.full,
  },
  dueDateChipActive: {
  },
  dueDateChipText: {
    fontSize: 13,
    fontWeight: "500",
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "center",
  },
  savingIndicator: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: Spacing.sm + 4,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    gap: Spacing.sm,
  },
  savingText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "600",
  },
});
