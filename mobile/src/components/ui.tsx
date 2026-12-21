import React, { type ReactNode } from "react";
import {
  ActivityIndicator,
  Pressable,
  StyleSheet,
  Text,
  View,
  type ViewStyle,
} from "react-native";
import * as Haptics from "expo-haptics";
import { BORDER, COLORS, HARD_SHADOW, HARD_SHADOW_SM } from "../theme";

export function BrutalCard({
  children,
  color = COLORS.card,
  style,
}: {
  children: ReactNode;
  color?: string;
  style?: ViewStyle;
}) {
  return <View style={[styles.card, { backgroundColor: color }, style]}>{children}</View>;
}

export function Btn({
  label,
  onPress,
  variant = "lime",
  disabled = false,
  loading = false,
  compact = false,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: "lime" | "butter" | "paper" | "orange" | "ink";
  disabled?: boolean;
  loading?: boolean;
  compact?: boolean;
  style?: ViewStyle;
}) {
  const bg =
    variant === "lime"
      ? COLORS.lime
      : variant === "butter"
        ? COLORS.butter
        : variant === "orange"
          ? COLORS.orange
          : variant === "ink"
            ? COLORS.ink
            : COLORS.card;
  const fg = variant === "ink" ? COLORS.paper : COLORS.ink;

  return (
    <Pressable
      disabled={disabled || loading}
      onPress={() => {
        Haptics.impactAsync(Haptics.ImpactFeedbackStyle.Light).catch(() => {});
        onPress();
      }}
      style={({ pressed }) => [
        styles.btn,
        compact && styles.btnCompact,
        { backgroundColor: bg, opacity: disabled ? 0.5 : 1 },
        pressed && styles.btnPressed,
        style,
      ]}
    >
      {loading ? (
        <ActivityIndicator color={fg} size="small" />
      ) : (
        <Text style={[styles.btnText, { color: fg }]}>{label}</Text>
      )}
    </Pressable>
  );
}

export function Badge({
  label,
  color = COLORS.paperDeep,
}: {
  label: string;
  color?: string;
}) {
  return (
    <View style={[styles.badge, { backgroundColor: color }]}>
      <Text style={styles.badgeText}>{label.toUpperCase()}</Text>
    </View>
  );
}

export function ProgressBar({
  value,
  max = 100,
  color = COLORS.lime,
  height = 14,
}: {
  value: number;
  max?: number;
  color?: string;
  height?: number;
}) {
  const pct = Math.max(0, Math.min(100, max ? (value / max) * 100 : 0));
  return (
    <View style={[styles.barTrack, { height }]}>
      <View style={[styles.barFill, { width: `${pct}%`, backgroundColor: color }]} />
    </View>
  );
}

export function LoadingBox({ label = "Loading..." }: { label?: string }) {
  return (
    <BrutalCard style={styles.centerBox}>
      <ActivityIndicator color={COLORS.ink} />
      <Text style={styles.mutedText}>{label}</Text>
    </BrutalCard>
  );
}

export function ErrorBox({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <BrutalCard color={COLORS.coral} style={styles.errorBox}>
      <Text style={styles.errorTitle}>Oops</Text>
      <Text style={styles.bodyText}>{message}</Text>
      {onRetry && <Btn label="Try again" variant="paper" compact onPress={onRetry} />}
    </BrutalCard>
  );
}

const styles = StyleSheet.create({
  card: {
    ...BORDER,
    ...HARD_SHADOW,
    padding: 16,
    gap: 10,
  },
  btn: {
    ...BORDER,
    ...HARD_SHADOW_SM,
    minHeight: 46,
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: "center",
    justifyContent: "center",
  },
  btnCompact: {
    minHeight: 38,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  btnPressed: {
    transform: [{ translateX: 2 }, { translateY: 2 }],
    shadowOffset: { width: 0, height: 0 },
    elevation: 0,
  },
  btnText: {
    fontWeight: "800",
    fontSize: 14,
    letterSpacing: 0.4,
    textTransform: "uppercase",
  },
  badge: {
    borderWidth: 2,
    borderColor: COLORS.ink,
    paddingHorizontal: 8,
    paddingVertical: 3,
    alignSelf: "flex-start",
  },
  badgeText: {
    fontSize: 10,
    fontWeight: "800",
    color: COLORS.ink,
    letterSpacing: 0.5,
  },
  barTrack: {
    width: "100%",
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.paperDeep,
    overflow: "hidden",
  },
  barFill: {
    height: "100%",
  },
  centerBox: {
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 28,
    gap: 10,
  },
  errorBox: {
    gap: 10,
  },
  errorTitle: {
    fontSize: 18,
    fontWeight: "900",
    color: COLORS.ink,
  },
  bodyText: {
    fontSize: 14,
    color: COLORS.ink,
    lineHeight: 20,
  },
  mutedText: {
    fontSize: 13,
    color: COLORS.muted,
    fontWeight: "600",
  },
});
