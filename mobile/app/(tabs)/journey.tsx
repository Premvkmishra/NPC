import React from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useQuery } from "@tanstack/react-query";
import { api } from "@/api";
import { CATEGORY_COLOR, COLORS } from "@/theme";
import { Badge, BrutalCard, ErrorBox, LoadingBox } from "@/components/ui";

export default function JourneyScreen() {
  const journey = useQuery({
    queryKey: ["journey"],
    queryFn: () => api.journey(),
  });
  const recap = useQuery({
    queryKey: ["weekly-recap"],
    queryFn: () => api.weeklyRecap(),
  });

  if (journey.isLoading) {
    return (
      <View style={styles.screen}>
        <LoadingBox label="Opening your journal..." />
      </View>
    );
  }

  if (journey.error || !journey.data) {
    return (
      <View style={styles.screen}>
        <ErrorBox
          message={journey.error instanceof Error ? journey.error.message : "Failed to load."}
          onRetry={() => journey.refetch()}
        />
      </View>
    );
  }

  const { achievements, journal } = journey.data;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      {recap.data && (
        <BrutalCard color={COLORS.sky}>
          <Text style={styles.eyebrow}>WEEKLY RECAP</Text>
          <Text style={styles.body}>{recap.data.summary}</Text>
          <View style={styles.rowWrap}>
            <Badge label={`${recap.data.stats.quests_completed} quests`} color={COLORS.card} />
            <Badge label={`${recap.data.stats.xp_earned} XP`} color={COLORS.lime} />
            <Badge label={`${recap.data.stats.new_places} places`} color={COLORS.butter} />
          </View>
        </BrutalCard>
      )}

      <Text style={styles.sectionTitle}>
        ACHIEVEMENTS ({achievements.filter((a) => a.unlocked).length}/{achievements.length})
      </Text>
      <View style={styles.achGrid}>
        {achievements.map((a) => (
          <View
            key={a.id}
            style={[
              styles.achCard,
              { backgroundColor: a.unlocked ? COLORS.butter : COLORS.paperDeep, opacity: a.unlocked ? 1 : 0.7 },
            ]}
          >
            <Text style={styles.achName}>{a.name}</Text>
            <Text style={styles.achDesc}>{a.description}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.sectionTitle}>JOURNAL ({journal.length})</Text>
      {journal.length === 0 ? (
        <BrutalCard>
          <Text style={styles.body}>Complete your first side quest to start your journal.</Text>
        </BrutalCard>
      ) : (
        journal.map((entry) => (
          <BrutalCard key={entry.quest_id}>
            <View style={styles.rowBetween}>
              <Badge label={entry.category} color={CATEGORY_COLOR[entry.category] ?? COLORS.lime} />
              <Text style={styles.muted}>+{entry.xp_earned} XP</Text>
            </View>
            <Text style={styles.entryTitle}>{entry.title}</Text>
            {entry.reflection && <Text style={styles.reflection}>&ldquo;{entry.reflection}&rdquo;</Text>}
            <Text style={styles.muted}>
              {new Date(entry.completed_at).toLocaleDateString()}
              {entry.location_name ? ` · ${entry.location_name}` : ""}
            </Text>
          </BrutalCard>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.paper },
  container: { padding: 16, gap: 14, paddingBottom: 32 },
  eyebrow: { fontSize: 10, fontWeight: "900", color: COLORS.ink, letterSpacing: 0.9 },
  sectionTitle: { fontSize: 12, fontWeight: "900", color: COLORS.muted, letterSpacing: 0.8, marginTop: 4 },
  body: { fontSize: 14, color: COLORS.ink, lineHeight: 20 },
  rowWrap: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  achGrid: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  achCard: {
    width: "48%",
    borderWidth: 2,
    borderColor: COLORS.ink,
    padding: 10,
    gap: 4,
  },
  achName: { fontSize: 13, fontWeight: "900", color: COLORS.ink },
  achDesc: { fontSize: 11, color: COLORS.ink, lineHeight: 15 },
  entryTitle: { fontSize: 16, fontWeight: "900", color: COLORS.ink },
  reflection: { fontSize: 14, fontStyle: "italic", color: COLORS.ink, lineHeight: 20 },
  muted: { fontSize: 12, fontWeight: "700", color: COLORS.muted },
});
