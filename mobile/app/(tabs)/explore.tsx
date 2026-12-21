import React, { useState } from "react";
import {
  Alert,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useRouter } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { api } from "@/api";
import { BORDER, COLORS } from "@/theme";
import { Badge, BrutalCard, Btn, ErrorBox, LoadingBox } from "@/components/ui";

const TAGS = ["", "food", "bookstore", "gallery", "workshop", "free events", "street art"];

export default function ExploreScreen() {
  const router = useRouter();
  const qc = useQueryClient();
  const [tag, setTag] = useState("");
  const [search, setSearch] = useState("");

  const exp = useQuery({
    queryKey: ["experiences", tag, search],
    queryFn: () => api.listExperiences({ tag: tag || undefined, q: search || undefined, limit: 15 }),
  });

  const makeQuestMut = useMutation({
    mutationFn: (id: string) => api.questFromExperience(id),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ["home"] });
      router.push(`/quest/${res.quest.id}`);
    },
    onError: (e) => Alert.alert("Error", e instanceof Error ? e.message : "Could not create quest."),
  });

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <TextInput
        value={search}
        onChangeText={setSearch}
        placeholder="Search nearby spots, events, cafés..."
        placeholderTextColor={COLORS.muted}
        style={styles.searchInput}
      />

      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tags}>
        {TAGS.map((t) => {
          const active = tag === t;
          return (
            <Pressable
              key={t || "all"}
              onPress={() => setTag(t)}
              style={[styles.tagChip, active && styles.tagChipActive]}
            >
              <Text style={styles.tagText}>{(t || "all").toUpperCase()}</Text>
            </Pressable>
          );
        })}
      </ScrollView>

      {exp.isLoading && <LoadingBox label="Finding local experiences..." />}
      {exp.error && (
        <ErrorBox
          message={exp.error instanceof Error ? exp.error.message : "Failed to load."}
          onRetry={() => exp.refetch()}
        />
      )}

      {exp.data?.experiences.map((item) => (
        <BrutalCard key={item.id}>
          <View style={styles.rowBetween}>
            <Badge label={item.tag} color={COLORS.sky} />
            {item.distance_km != null && (
              <Text style={styles.meta}>{item.distance_km.toFixed(1)} km away</Text>
            )}
          </View>
          <Text style={styles.title}>{item.title}</Text>
          {item.subtitle && <Text style={styles.subtitle}>{item.subtitle}</Text>}
          <Text style={styles.body}>{item.why_worth_it}</Text>
          <View style={styles.metaRow}>
            {item.price_label && <Badge label={item.price_label} color={COLORS.butter} />}
            {item.rating != null && <Badge label={`★ ${item.rating}`} color={COLORS.lime} />}
            {item.event_time_label && <Badge label={item.event_time_label} color={COLORS.mint} />}
          </View>
          <Btn
            label="Turn Into Quest"
            variant="lime"
            compact
            loading={makeQuestMut.isPending && makeQuestMut.variables === item.id}
            onPress={() => makeQuestMut.mutate(item.id)}
          />
        </BrutalCard>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.paper },
  container: { padding: 16, gap: 14, paddingBottom: 32 },
  searchInput: {
    ...BORDER,
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.ink,
  },
  tags: { gap: 8, paddingVertical: 2 },
  tagChip: {
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.card,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  tagChipActive: { backgroundColor: COLORS.butter },
  tagText: { fontSize: 11, fontWeight: "800", color: COLORS.ink },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  meta: { fontSize: 12, fontWeight: "800", color: COLORS.muted },
  title: { fontSize: 18, fontWeight: "900", color: COLORS.ink },
  subtitle: { fontSize: 13, fontWeight: "700", color: COLORS.muted },
  body: { fontSize: 14, color: COLORS.ink, lineHeight: 20 },
  metaRow: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
});
