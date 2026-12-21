import React, { useState } from "react";
import {
  Alert,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as ImagePicker from "expo-image-picker";
import * as Haptics from "expo-haptics";
import { api } from "@/api";
import { BORDER, CATEGORY_COLOR, COLORS } from "@/theme";
import { Badge, BrutalCard, Btn, ErrorBox, LoadingBox } from "@/components/ui";

export default function QuestDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const qc = useQueryClient();

  const [reflection, setReflection] = useState("");
  const [photoUri, setPhotoUri] = useState<string | null>(null);
  const [photoDataUrl, setPhotoDataUrl] = useState<string | null>(null);

  const q = useQuery({
    queryKey: ["quest", id],
    queryFn: () => api.getQuest(id!),
    enabled: !!id,
  });

  const invalidateAll = () => {
    qc.invalidateQueries({ queryKey: ["quest", id] });
    qc.invalidateQueries({ queryKey: ["home"] });
    qc.invalidateQueries({ queryKey: ["journey"] });
    qc.invalidateQueries({ queryKey: ["analytics"] });
    qc.invalidateQueries({ queryKey: ["rewards"] });
  };

  const startMut = useMutation({
    mutationFn: () => api.startQuest(id!),
    onSuccess: () => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      invalidateAll();
    },
  });

  const dismissMut = useMutation({
    mutationFn: () => api.dismissQuest(id!),
    onSuccess: () => {
      invalidateAll();
      router.back();
    },
  });

  const completeMut = useMutation({
    mutationFn: () =>
      api.completeQuest(id!, {
        reflection: reflection.trim(),
        photo_data_url: photoDataUrl,
      }),
    onSuccess: (res) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      invalidateAll();
      const extra = res.leveled_up ? `\nLEVEL UP! You're now Level ${res.new_level}!` : "";
      const ach = res.achievements_unlocked.length
        ? `\nUnlocked: ${res.achievements_unlocked.map((a) => a.name).join(", ")}`
        : "";
      Alert.alert(
        `+${res.xp_awarded} XP Earned!`,
        `${res.message}${extra}${ach}`,
        [{ text: "Nice!", onPress: () => router.replace("/(tabs)/journey") }],
      );
    },
    onError: (e) => Alert.alert("Error", e instanceof Error ? e.message : "Could not complete."),
  });

  const pickPhoto = async (useCamera: boolean) => {
    const perm = useCamera
      ? await ImagePicker.requestCameraPermissionsAsync()
      : await ImagePicker.requestMediaLibraryPermissionsAsync();

    if (perm.status !== "granted") {
      Alert.alert("Permission needed", "Allow camera/photo access to attach a quest memory.");
      return;
    }

    const result = useCamera
      ? await ImagePicker.launchCameraAsync({
          mediaTypes: ["images"],
          quality: 0.4,
          base64: true,
        })
      : await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ["images"],
          quality: 0.4,
          base64: true,
        });

    if (!result.canceled && result.assets[0]) {
      const asset = result.assets[0];
      setPhotoUri(asset.uri);
      if (asset.base64) {
        setPhotoDataUrl(`data:image/jpeg;base64,${asset.base64}`);
      }
    }
  };

  if (q.isLoading) {
    return (
      <View style={styles.screen}>
        <LoadingBox label="Opening quest scroll..." />
      </View>
    );
  }

  if (q.error || !q.data?.quest) {
    return (
      <View style={styles.screen}>
        <ErrorBox
          message={q.error instanceof Error ? q.error.message : "Quest not found."}
          onRetry={() => q.refetch()}
        />
      </View>
    );
  }

  const quest = q.data.quest;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <BrutalCard color={CATEGORY_COLOR[quest.category] ?? COLORS.lime}>
        <View style={styles.badges}>
          <Badge label={quest.category} color={COLORS.card} />
          <Badge label={quest.difficulty} color={COLORS.butter} />
          <Badge label={`+${quest.xp_reward} XP`} color={COLORS.lime} />
        </View>
        <Text style={styles.title}>{quest.title}</Text>
        <Text style={styles.body}>{quest.description}</Text>
        <Text style={styles.meta}>
          {quest.duration_minutes} min · {quest.cost_label} · {quest.status.toUpperCase()}
        </Text>
      </BrutalCard>

      <BrutalCard>
        <Text style={styles.sectionTitle}>WHY THIS QUEST</Text>
        <Text style={styles.body}>{quest.why_selected}</Text>
      </BrutalCard>

      {quest.location && (
        <BrutalCard>
          <Text style={styles.sectionTitle}>LOCATION</Text>
          <Text style={styles.placeName}>{quest.location.name}</Text>
          {quest.location.address && <Text style={styles.muted}>{quest.location.address}</Text>}
          {quest.location.maps_url && (
            <Btn
              label="Open in Maps ↗"
              variant="paper"
              compact
              onPress={() => Linking.openURL(quest.location!.maps_url!)}
            />
          )}
        </BrutalCard>
      )}

      {quest.status === "suggested" && (
        <View style={styles.actionRow}>
          <Btn
            label="Start Quest"
            variant="lime"
            loading={startMut.isPending}
            onPress={() => startMut.mutate()}
            style={{ flex: 1 }}
          />
          <Btn
            label="Skip"
            variant="paper"
            loading={dismissMut.isPending}
            onPress={() => dismissMut.mutate()}
          />
        </View>
      )}

      {quest.status !== "completed" && quest.status !== "dismissed" && (
        <BrutalCard color={COLORS.card}>
          <Text style={styles.sectionTitle}>COMPLETE &amp; REFLECT</Text>
          <Text style={styles.muted}>{quest.reflection_prompt}</Text>
          <TextInput
            value={reflection}
            onChangeText={setReflection}
            placeholder="Write a quick note about how it went..."
            placeholderTextColor={COLORS.muted}
            multiline
            numberOfLines={3}
            maxLength={500}
            style={styles.textArea}
          />
          {photoUri && <Image source={{ uri: photoUri }} style={styles.preview} />}
          <View style={styles.actionRow}>
            <Btn
              label="Take Photo"
              variant="butter"
              compact
              onPress={() => pickPhoto(true)}
              style={{ flex: 1 }}
            />
            <Btn
              label="Gallery"
              variant="paper"
              compact
              onPress={() => pickPhoto(false)}
              style={{ flex: 1 }}
            />
          </View>
          <Btn
            label={`Complete Quest (+${quest.xp_reward} XP)`}
            variant="lime"
            loading={completeMut.isPending}
            onPress={() => completeMut.mutate()}
          />
        </BrutalCard>
      )}

      {quest.status === "completed" && (
        <BrutalCard color={COLORS.lime}>
          <Text style={styles.title}>Quest Completed!</Text>
          <Text style={styles.body}>This memory is saved in your Journey.</Text>
        </BrutalCard>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.paper },
  container: { padding: 16, gap: 14, paddingBottom: 40 },
  badges: { flexDirection: "row", flexWrap: "wrap", gap: 6 },
  title: { fontSize: 22, fontWeight: "900", color: COLORS.ink, lineHeight: 26 },
  sectionTitle: { fontSize: 11, fontWeight: "900", color: COLORS.muted, letterSpacing: 0.8 },
  placeName: { fontSize: 16, fontWeight: "800", color: COLORS.ink },
  body: { fontSize: 15, color: COLORS.ink, lineHeight: 22 },
  muted: { fontSize: 13, color: COLORS.muted, lineHeight: 19 },
  meta: { fontSize: 12, fontWeight: "800", color: COLORS.ink, opacity: 0.8 },
  actionRow: { flexDirection: "row", gap: 10 },
  textArea: {
    ...BORDER,
    backgroundColor: COLORS.white,
    padding: 12,
    minHeight: 84,
    textAlignVertical: "top",
    fontSize: 14,
    color: COLORS.ink,
  },
  preview: {
    ...BORDER,
    width: "100%",
    height: 180,
    backgroundColor: COLORS.paperDeep,
  },
});
