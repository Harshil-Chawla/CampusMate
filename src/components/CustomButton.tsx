import { TouchableOpacity, Text, StyleSheet, ViewStyle, TextStyle } from "react-native";
import { Spacing, BorderRadius } from "@/constants/theme";
import { useTheme } from "@/context/ThemeContext";

interface CustomButtonProps {
  title: string;
  onPress: () => void;
  variant?: "primary" | "secondary" | "danger";
  disabled?: boolean;
}

export default function CustomButton({
  title,
  onPress,
  variant = "primary",
  disabled = false,
}: CustomButtonProps) {
  const { colors } = useTheme();
  const buttonStyle: ViewStyle[] = [
    styles.button,
    { backgroundColor: variant === "primary" ? colors.primary : variant === "secondary" ? colors.primaryLight : variant === "danger" ? colors.danger : colors.border },
    disabled && { backgroundColor: colors.border },
  ].filter(Boolean) as ViewStyle[];

  const textStyle: TextStyle[] = [
    styles.text,
    variant === "primary" && styles.primaryText,
    variant === "secondary" && { color: colors.primary },
    variant === "danger" && styles.dangerText,
    disabled && { color: colors.textSecondary },
  ].filter(Boolean) as TextStyle[];

  return (
    <TouchableOpacity
      style={buttonStyle}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.7}
    >
      <Text style={textStyle}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    paddingVertical: Spacing.sm + 4,
    paddingHorizontal: Spacing.lg,
    borderRadius: BorderRadius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  text: {
    fontSize: 16,
    fontWeight: "600",
  },
  primaryText: {
    color: "#ffffff",
  },
  dangerText: {
    color: "#ffffff",
  },
});
