import { useState, useCallback, useEffect } from "react";import { View, Text, StyleSheet, ScrollView, TouchableOpacity, ActivityIndicator } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter, useFocusEffect } from "expo-router";
import { Spacing, BorderRadius } from "@/constants/theme";
import { useTheme } from "@/context/ThemeContext";
import Header from "@/components/Header";
import { getTasks, getNotes, Task, Note } from "@/services/storage";

// ─── Remote data type ─────────────────────────────────────────
interface DailyQuote {
  quote: string;
  author: string;
}

export default function HomeScreen() {
  const router = useRouter();
  const { colors } = useTheme();
  const [tasks, setTasks] = useState<Task[]>([]);
  const [notes, setNotes] = useState<Note[]>([]);

  // ─── Remote: Daily Motivation ─────────────────────────────
  const [quote, setQuote] = useState<DailyQuote | null>(null);
  const [quoteLoading, setQuoteLoading] = useState(false);
  const [quoteError, setQuoteError] = useState<string | null>(null);

  const fetchDailyQuote = useCallback(async () => {
    setQuoteLoading(true);
    setQuoteError(null);
    try {
      const response = await fetch("https://dummyjson.com/quotes/random");
      if (!response.ok) throw new Error(`Server error: ${response.status}`);
      const data = (await response.json()) as { quote: string; author: string };
      setQuote({ quote: data.quote, author: data.author });
    } catch (err) {
      setQuoteError(err instanceof Error ? err.message : "Failed to load quote.");
    } finally {
      setQuoteLoading(false);
    }
  }, []);

  // Fetch daily motivation quote from public API on mount
  useEffect(() => {
    (async () => {
      setQuoteLoading(true);
      setQuoteError(null);
      try {
        const response = await fetch("https://dummyjson.com/quotes/random");
        if (!response.ok) throw new Error(`Server error: ${response.status}`);
        const data = (await response.json()) as { quote: string; author: string };
        setQuote({ quote: data.quote, author: data.author });
      } catch (err) {
        setQuoteError(err instanceof Error ? err.message : "Failed to load quote.");
      } finally {
        setQuoteLoading(false);
      }
    })();
  }, []);

  useFocusEffect(
    useCallback(() => {
      (async () => {
        const [loadedTasks, loadedNotes] = await Promise.all([
          getTasks(),
          getNotes(),
        ]);
        setTasks(loadedTasks);
        setNotes(loadedNotes);
      })();
    }, [])
  );

  const today = new Date();
  const dateString = today.toLocaleDateString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const completedCount = tasks.filter((t) => t.completed).length;
  const todayTasks = tasks.filter((t) => t.dueDate === "Today" && !t.completed);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
        <Header title="CampusMate" subtitle="Your campus companion" />

        {/* Greeting */}
        <View style={styles.greetingContainer}>
          <Text style={[styles.greeting, { color: colors.text }]}>Good {getGreeting()}! 👋</Text>
          <Text style={[styles.date, { color: colors.textSecondary }]}>{dateString}</Text>
        </View>

        {/* Quick Stats — now live */}
        <View style={styles.statsContainer}>
          <StatCard
            title="Tasks"
            value={String(tasks.length)}
            color={colors.primary}
            colors={colors}
            emoji="📋"
          />
          <StatCard
            title="Completed"
            value={String(completedCount)}
            color={colors.success}
            colors={colors}
            emoji="✅"
          />
          <StatCard
            title="Notes"
            value={String(notes.length)}
            color={colors.accent}
            colors={colors}
            emoji="📝"
          />
        </View>

        {/* Quick Actions */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Quick Actions</Text>
        <View style={styles.actionsContainer}>
          <ActionCard
            title="Add Task"
            emoji="➕"
            color={colors.primary}
            onPress={() => router.push("/tasks")}
          />
          <ActionCard
            title="New Note"
            emoji="📄"
            color={colors.accent}
            onPress={() => router.push("/notes")}
          />
          <ActionCard
            title="My Profile"
            emoji="👤"
            color={colors.success}
            onPress={() => router.push("/profile")}
          />
        </View>

        {/* Daily Motivation — remote fetch with loading + error states */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>Daily Motivation</Text>
        <View style={[styles.quoteCard, { backgroundColor: colors.card, borderLeftColor: colors.accent }]}>
          {quoteLoading ? (
            <ActivityIndicator color={colors.accent} />
          ) : quoteError ? (
            <View style={styles.quoteError}>
              <Text style={[styles.quoteErrorText, { color: colors.danger }]}>
                ⚠️ {quoteError}
              </Text>
              <TouchableOpacity
                style={[styles.retryButton, { backgroundColor: colors.accent }]}
                onPress={fetchDailyQuote}
              >
                <Text style={styles.retryText}>Retry</Text>
              </TouchableOpacity>
            </View>
          ) : quote ? (
            <>
              <Text style={[styles.quoteText, { color: colors.text }]}>{`"${quote.quote}"`}</Text>
              <Text style={[styles.quoteAuthor, { color: colors.textSecondary }]}>— {quote.author}</Text>
            </>
          ) : null}
        </View>

        {/* Today's Tasks — now live */}
        <Text style={[styles.sectionTitle, { color: colors.text }]}>{"Today's Tasks"}</Text>
        {todayTasks.length > 0 ? (
          todayTasks.map((task) => (
            <View key={task.id} style={[styles.todayTaskCard, { backgroundColor: colors.card }]}>
              <Text style={styles.todayTaskEmoji}>⬜</Text>
              <Text style={[styles.todayTaskTitle, { color: colors.text }]}>{task.title}</Text>
            </View>
          ))
        ) : (
          <View style={[styles.emptyState, { backgroundColor: colors.card }]}>
            <Text style={styles.emptyEmoji}>🎯</Text>
            <Text style={[styles.emptyText, { color: colors.text }]}>
              {tasks.length === 0 ? "No tasks yet" : "All caught up for today!"}
            </Text>
            <Text style={[styles.emptySubtext, { color: colors.textSecondary }]}>
              {tasks.length === 0
                ? "Go to Tasks to add your first one!"
                : "Great job completing your tasks!"}
            </Text>
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Morning";
  if (hour < 17) return "Afternoon";
  return "Evening";
}

function StatCard({
  title,
  value,
  color,
  emoji,
  colors,
}: {
  title: string;
  value: string;
  color: string;
  emoji: string;
  colors: { card: string; text: string; textSecondary: string };
}) {
  return (
    <View style={[styles.statCard, { borderLeftColor: color, backgroundColor: colors.card }]}>
      <Text style={styles.statEmoji}>{emoji}</Text>
      <Text style={[styles.statValue, { color: colors.text }]}>{value}</Text>
      <Text style={[styles.statTitle, { color: colors.textSecondary }]}>{title}</Text>
    </View>
  );
}

function ActionCard({
  title,
  emoji,
  color,
  onPress,
}: {
  title: string;
  emoji: string;
  color: string;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.actionCard, { backgroundColor: color + "15" }]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={styles.actionEmoji}>{emoji}</Text>
      <Text style={[styles.actionTitle, { color }]}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
    paddingHorizontal: Spacing.md,
  },
  greetingContainer: {
    marginBottom: Spacing.lg,
  },
  greeting: {
    fontSize: 28,
    fontWeight: "bold",
  },
  date: {
    fontSize: 14,
    marginTop: Spacing.xs,
  },
  statsContainer: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  statCard: {
    flex: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    borderLeftWidth: 4,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  statEmoji: {
    fontSize: 20,
    marginBottom: Spacing.xs,
  },
  statValue: {
    fontSize: 24,
    fontWeight: "bold",
  },
  statTitle: {
    fontSize: 12,
    marginTop: 2,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: Spacing.sm,
  },
  actionsContainer: {
    flexDirection: "row",
    gap: Spacing.sm,
    marginBottom: Spacing.lg,
  },
  actionCard: {
    flex: 1,
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    alignItems: "center",
    justifyContent: "center",
  },
  actionEmoji: {
    fontSize: 24,
    marginBottom: Spacing.xs,
  },
  actionTitle: {
    fontSize: 13,
    fontWeight: "600",
  },
  todayTaskCard: {
    flexDirection: "row",
    alignItems: "center",
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.sm,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  todayTaskEmoji: {
    fontSize: 18,
    marginRight: Spacing.sm,
  },
  todayTaskTitle: {
    fontSize: 15,
    fontWeight: "500",
    flex: 1,
  },
  emptyState: {
    borderRadius: BorderRadius.lg,
    padding: Spacing.xl,
    alignItems: "center",
    marginBottom: Spacing.xl,
  },
  emptyEmoji: {
    fontSize: 40,
    marginBottom: Spacing.sm,
  },
  emptyText: {
    fontSize: 16,
    fontWeight: "600",
  },
  emptySubtext: {
    fontSize: 13,
    marginTop: Spacing.xs,
  },
  quoteCard: {
    borderRadius: BorderRadius.md,
    padding: Spacing.md,
    marginBottom: Spacing.lg,
    borderLeftWidth: 4,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
    minHeight: 64,
    justifyContent: "center",
  },
  quoteText: {
    fontSize: 15,
    fontStyle: "italic",
    lineHeight: 22,
    marginBottom: Spacing.xs,
  },
  quoteAuthor: {
    fontSize: 13,
    fontWeight: "600",
    textAlign: "right",
  },
  quoteError: {
    alignItems: "center",
    gap: Spacing.sm,
  },
  quoteErrorText: {
    fontSize: 13,
    textAlign: "center",
  },
  retryButton: {
    paddingHorizontal: Spacing.md,
    paddingVertical: Spacing.xs,
    borderRadius: BorderRadius.sm,
  },
  retryText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "600",
  },
});
