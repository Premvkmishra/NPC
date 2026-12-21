import React from "react";
import { RefreshControl, ScrollView, StyleSheet, Text, View } from "react-native";
import { useRouter } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api";
import { CATEGORY_COLOR, COLORS } from "@/theme";
import { Badge, BrutalCard, Btn, ErrorBox, LoadingBox, ProgressBar } from "@/components/ui";

export default function HomeScreen() {
  const router = useRouter();
  const qc = useQueryClient();

  const home = useQuery({
    queryKey: ["home"],
    queryFn: () => api.home(),
  });

  const swapMut = useMutation({
    mutationFn: () => api.generateQuest({ replace_today: true }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["home"] }),
  });

  if (home.isLoading) {
    return (
      <View style={styles.screen}>
        <LoadingBox label="Checking today's quest..." />
      </View>
    );
  }

  if (home.error || !home.data) {
    return (
      <View style={styles.screen}>
        <ErrorBox
          message={home.error instanceof Error ? home.error.message : "Could not load home."}
          onRetry={() => home.refetch()}
        />
      </View>
    );
  }

  const { player, autopilot, todays_quest, recent_activity } = home.data;

  return (
    <ScrollView
      style={styles.screen}
      contentContainerStyle={styles.container}
      refreshControl={
        <RefreshControl refreshing={home.isRefetching} onRefresh={() => home.refetch()} />
      }
    >
      {/* Player HUD */}
      <BrutalCard color={COLORS.card}>
        <View style={styles.rowBetween}>
          <View>
            <Text style={styles.eyebrow}>PLAYER</Text>
            <Text style={styles.playerName}>{player.display_name}</Text>
            <Text style={styles.muted}>{player.city}</Text>
          </View>
          <View style={styles.levelBox}>
            <Text style={styles.eyebrow}>LVL</Text>
            <Text style={styles.levelNum}>{player.level}</Text>
          </View>
        </View>
        <View style={{ gap: 4 }}>
          <View style={styles.rowBetween}>
            <Text style={styles.smallBold}>
              XP {player.xp_in_level} / {player.xp_for_next_level}
            </Text>
            <Text style={styles.smallBold}>{player.total_xp} total</Text>
          </View>
          <ProgressBar
            value={player.xp_in_level}
            max={player.xp_for_next_level}
            color={COLORS.lime}
          />
        </View>
      </BrutalCard>

      {/* Autopilot Meter */}
      <BrutalCard color={autopilot.score >= 50 ? COLORS.butter : COLORS.mint}>
        <View style={styles.rowBetween}>
          <Text style={styles.eyebrow}>AUTOPILOT METER</Text>
          <Badge label={`${autopilot.score}/100`} color={COLORS.card} />
        </View>
        <Text style={styles.cardTitle}>{autopilot.label}</Text>
        <ProgressBar
          value={autopilot.score}
          max={100}
          color={autopilot.score >= 70 ? COLORS.orange : COLORS.ink}
          height={12}
        />
        <Text style={styles.body}>{autopilot.explanation}</Text>
      </BrutalCard>

      {/* Today's Quest */}
      {todays_quest ? (
        <BrutalCard color={CATEGORY_COLOR[todays_quest.category] ?? COLORS.lime}>
          <View style={styles.rowBetween}>
            <Badge label="TODAY'S QUEST" color={COLORS.ink} />
            <Badge label={`+${todays_quest.xp_reward} XP`} color={COLORS.lime} />
          </View>
          <Text style={styles.questTitle}>{todays_quest.title}</Text>
          <Text style={styles.body}>{todays_quest.description}</Text>
          <Text style={styles.meta}>
            {todays_quest.category.toUpperCase()} · {todays_quest.duration_minutes} MIN ·{" "}
            {todays_quest.cost_label}
          </Text>
          <View style={styles.btnRow}>
            <Btn
              label={todays_quest.status === "completed" ? "View Quest" : "Open Quest"}
              variant="ink"
              onPress={() => router.push(`/quest/${todays_quest.id}`)}
              style={{ flex: 1 }}
            />
            {todays_quest.status !== "completed" && (
              <Btn
                label="Swap"
                variant="paper"
                loading={swapMut.isPending}
                onPress={() => swapMut.mutate()}
              />
            )}
          </View>
        </BrutalCard>
      ) : (
        <BrutalCard>
          <Text style={styles.cardTitle}>No active quest today</Text>
          <Btn
            label="Generate Side Quest"
            variant="lime"
            loading={swapMut.isPending}
            onPress={() => swapMut.mutate()}
          />
        </BrutalCard>
      )}

      {/* Recent Activity */}
      {recent_activity.length > 0 && (
        <BrutalCard>
          <Text style={styles.eyebrow}>RECENT ACTIVITY</Text>
          {recent_activity.map((item) => (
            <View key={item.quest_id} style={styles.activityRow}>
              <Text style={styles.activityTitle} numberOfLines={1}>
                {item.title}
              </Text>
              <Badge label={`+${item.xp_earned} XP`} color={COLORS.lime} />
            </View>
          ))}
        </BrutalCard>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.paper },
  container: { padding: 16, gap: 14, paddingBottom: 32 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  eyebrow: { fontSize: 10, fontWeight: "900", color: COLORS.muted, letterSpacing: 0.9 },
  playerName: { fontSize: 24, fontWeight: "900", color: COLORS.ink },
  muted: { fontSize: 13, color: COLORS.muted, fontWeight: "600" },
  levelBox: {
    borderWidth: 3,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.butter,
    paddingHorizontal: 14,
    paddingVertical: 6,
    alignItems: "center",
  },
  levelNum: { fontSize: 24, fontWeight: "900", color: COLORS.ink },
  smallBold: { fontSize: 12, fontWeight: "800", color: COLORS.ink },
  cardTitle: { fontSize: 19, fontWeight: "900", color: COLORS.ink },
  questTitle: { fontSize: 21, fontWeight: "900", color: COLORS.ink, lineHeight: 25 },
  body: { fontSize: 14, color: COLORS.ink, lineHeight: 20 },
  meta: { fontSize: 11, fontWeight: "800", color: COLORS.ink, opacity: 0.8 },
  btnRow: { flexDirection: "row", gap: 10, marginTop: 4 },
  activityRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: 10,
    borderTopWidth: 2,
    borderTopColor: COLORS.paperDeep,
    paddingTop: 8,
  },
  activityTitle: { flex: 1, fontSize: 14, fontWeight: "700", color: COLORS.ink },
});
