import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/api";
import { computeRewardStats, computeStats, formatDuration } from "@/analytics";
import { CATEGORY_COLOR, COLORS } from "@/theme";
import { BrutalCard, ErrorBox, LoadingBox, ProgressBar } from "@/components/ui";
import type { Category } from "@/types";

const CATS: Category[] = ["explore", "social", "creativity", "courage", "awareness"];

export default function AnalyticsScreen() {
  const analytics = useQuery({
    queryKey: ["analytics"],
    queryFn: () => api.analytics(),
  });
  const rewards = useQuery({
    queryKey: ["rewards"],
    queryFn: () => api.listRewards(),
  });

  if (analytics.isLoading) {
    return (
      <View style={styles.screen}>
        <LoadingBox label="Crunching your stats..." />
      </View>
    );
  }

  if (analytics.error || !analytics.data) {
    return (
      <View style={styles.screen}>
        <ErrorBox
          message={analytics.error instanceof Error ? analytics.error.message : "Failed to load."}
          onRetry={() => analytics.refetch()}
        />
      </View>
    );
  }

  const s = computeStats(analytics.data);
  const r = rewards.data ? computeRewardStats(rewards.data) : null;
  const maxWeek = Math.max(1, ...s.weeks.map((w) => w.quests));

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <BrutalCard color={COLORS.lime}>
        <Text style={styles.eyebrow}>REELS NOT SCROLLED</Text>
        <Text style={styles.heroNum}>{s.reelsSkipped}</Text>
        <Text style={styles.muted}>
          {formatDuration(s.minutesOffline)} spent living offline across {s.quests} quests.
        </Text>
      </BrutalCard>

      <View style={styles.grid}>
        <BrutalCard style={styles.tile}>
          <Text style={styles.eyebrow}>QUESTS</Text>
          <Text style={styles.tileNum}>{s.quests}</Text>
        </BrutalCard>
        <BrutalCard style={styles.tile}>
          <Text style={styles.eyebrow}>KM TRAVELLED</Text>
          <Text style={styles.tileNum}>{s.kmTravelled}</Text>
        </BrutalCard>
        <BrutalCard style={styles.tile} color={COLORS.butter}>
          <Text style={styles.eyebrow}>REWARDS EARNED</Text>
          <Text style={styles.tileNum}>{r?.redeemed ?? 0}</Text>
        </BrutalCard>
        <BrutalCard style={styles.tile} color={COLORS.mint}>
          <Text style={styles.eyebrow}>SAVED</Text>
          <Text style={styles.tileNum}>₹{r?.savedInr ?? 0}</Text>
        </BrutalCard>
      </View>

      <BrutalCard>
        <Text style={styles.eyebrow}>LAST 8 WEEKS</Text>
        <View style={styles.barsRow}>
          {s.weeks.map((w, i) => (
            <View key={i} style={styles.barCol}>
              <View style={styles.barBg}>
                <View
                  style={[
                    styles.barFill,
                    { height: `${Math.round((w.quests / maxWeek) * 100)}%` },
                  ]}
                />
              </View>
              <Text style={styles.barLabel}>{w.quests}</Text>
            </View>
          ))}
        </View>
      </BrutalCard>

      <BrutalCard>
        <Text style={styles.eyebrow}>CATEGORY BREAKDOWN</Text>
        {CATS.map((c) => (
          <View key={c} style={{ gap: 4 }}>
            <View style={styles.rowBetween}>
              <Text style={styles.catLabel}>{c.toUpperCase()}</Text>
              <Text style={styles.muted}>
                {s.categories[c].quests} · {formatDuration(s.categories[c].minutes)}
              </Text>
            </View>
            <ProgressBar
              value={s.categories[c].quests}
              max={Math.max(1, s.quests)}
              color={CATEGORY_COLOR[c]}
              height={10}
            />
          </View>
        ))}
      </BrutalCard>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.paper },
  container: { padding: 16, gap: 14, paddingBottom: 32 },
  eyebrow: { fontSize: 10, fontWeight: "900", color: COLORS.ink, letterSpacing: 0.9 },
  heroNum: { fontSize: 44, fontWeight: "900", color: COLORS.ink },
  muted: { fontSize: 12, fontWeight: "600", color: COLORS.ink, opacity: 0.8 },
  grid: { flexDirection: "row", flexWrap: "wrap", gap: 12 },
  tile: { width: "47.5%", padding: 14, gap: 4 },
  tileNum: { fontSize: 28, fontWeight: "900", color: COLORS.ink },
  barsRow: {
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
    height: 110,
    gap: 6,
    marginTop: 6,
  },
  barCol: { flex: 1, alignItems: "center", gap: 4, height: "100%" },
  barBg: {
    flex: 1,
    width: "100%",
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.paperDeep,
    justifyContent: "flex-end",
  },
  barFill: { width: "100%", backgroundColor: COLORS.orange },
  barLabel: { fontSize: 10, fontWeight: "800", color: COLORS.ink },
  rowBetween: { flexDirection: "row", justifyContent: "space-between" },
  catLabel: { fontSize: 12, fontWeight: "800", color: COLORS.ink },
});
