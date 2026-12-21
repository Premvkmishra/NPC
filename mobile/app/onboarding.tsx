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
import { SafeAreaView } from "react-native-safe-area-context";
import { useRouter } from "expo-router";
import * as Location from "expo-location";
import { MapPin, Sparkles } from "lucide-react-native";
import { useQueryClient } from "@tanstack/react-query";
import { api } from "@/api";
import { BORDER, COLORS } from "@/theme";
import { BrutalCard, Btn } from "@/components/ui";
import type { Interest, Preferences } from "@/types";

const INTERESTS: Interest[] = ["food", "art", "people", "learning", "outdoors", "culture"];
const NOVELTY = [
  { id: "daily", label: "Daily" },
  { id: "weekly", label: "Weekly" },
  { id: "monthly", label: "Monthly" },
  { id: "rarely", label: "Rarely" },
] as const;
const LAST_FIRST = [
  { id: "this_week", label: "This week" },
  { id: "this_month", label: "This month" },
  { id: "this_year", label: "This year" },
  { id: "cant_remember", label: "Can't remember" },
] as const;

export default function OnboardingScreen() {
  const router = useRouter();
  const qc = useQueryClient();

  const [name, setName] = useState("");
  const [city, setCity] = useState("Andheri, Mumbai");
  const [lat, setLat] = useState<number | null>(null);
  const [lng, setLng] = useState<number | null>(null);
  const [geoStatus, setGeoStatus] = useState("");
  const [interests, setInterests] = useState<Interest[]>(["food", "outdoors"]);
  const [novelty, setNovelty] = useState<Preferences["novelty_frequency"]>("weekly");
  const [lastFirst, setLastFirst] = useState<Preferences["last_first_time"]>("this_month");
  const [loading, setLoading] = useState(false);
  const [sampleLoading, setSampleLoading] = useState(false);

  const toggleInterest = (item: Interest) => {
    setInterests((prev) =>
      prev.includes(item) ? prev.filter((x) => x !== item) : [...prev, item],
    );
  };

  const grabLocation = async () => {
    setGeoStatus("Checking location...");
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== "granted") {
      setGeoStatus("Permission denied. City name is enough.");
      return;
    }
    try {
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setLat(pos.coords.latitude);
      setLng(pos.coords.longitude);
      setGeoStatus("GPS saved!");
    } catch {
      setGeoStatus("Couldn't read GPS. City name is enough.");
    }
  };

  const submit = async () => {
    if (!name.trim()) {
      Alert.alert("Name needed", "Enter a display name to start your save file.");
      return;
    }
    if (!interests.length) {
      Alert.alert("Pick an interest", "Select at least one interest.");
      return;
    }
    setLoading(true);
    try {
      await api.createPlayer({
        display_name: name.trim(),
        interests,
        novelty_frequency: novelty,
        social_style: "either",
        comfort_level: 3,
        city: city.trim() || "Mumbai",
        lat,
        lng,
        free_time_minutes: 60,
        max_distance_km: 5,
        budget_inr: 300,
        accessibility_notes: null,
        last_first_time: lastFirst,
      });
      qc.clear();
      router.replace("/(tabs)");
    } catch (e) {
      Alert.alert("Error", e instanceof Error ? e.message : "Could not create player.");
    } finally {
      setLoading(false);
    }
  };

  const loadSample = async () => {
    setSampleLoading(true);
    try {
      await api.createSamplePlayer();
      qc.clear();
      router.replace("/(tabs)");
    } catch (e) {
      Alert.alert("Error", e instanceof Error ? e.message : "Could not load sample player.");
    } finally {
      setSampleLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <View style={styles.hero}>
          <Text style={styles.logo}>NPC</Text>
          <Text style={styles.tagline}>You&apos;re not an NPC. Stop living like one.</Text>
        </View>

        <BrutalCard color={COLORS.lime}>
          <View style={styles.rowBetween}>
            <View style={{ flex: 1, gap: 2 }}>
              <Text style={styles.cardTitle}>Want to explore fast?</Text>
              <Text style={styles.smallText}>Load a demo player with 2 months of quests.</Text>
            </View>
            <Sparkles size={22} color={COLORS.ink} strokeWidth={2.5} />
          </View>
          <Btn
            label="Try Sample Player"
            variant="ink"
            loading={sampleLoading}
            onPress={loadSample}
          />
        </BrutalCard>

        <BrutalCard>
          <Text style={styles.cardTitle}>Create your save file</Text>

          <View style={styles.field}>
            <Text style={styles.label}>YOUR NAME</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Rohan"
              placeholderTextColor={COLORS.muted}
              style={styles.input}
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>CITY / AREA</Text>
            <TextInput
              value={city}
              onChangeText={setCity}
              placeholder="e.g. Andheri, Mumbai"
              placeholderTextColor={COLORS.muted}
              style={styles.input}
            />
            <Pressable onPress={grabLocation} style={styles.gpsBtn}>
              <MapPin size={15} color={COLORS.ink} strokeWidth={2.5} />
              <Text style={styles.gpsText}>
                {geoStatus || "Use current GPS location (optional)"}
              </Text>
            </Pressable>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>INTERESTS</Text>
            <View style={styles.chipWrap}>
              {INTERESTS.map((item) => {
                const active = interests.includes(item);
                return (
                  <Pressable
                    key={item}
                    onPress={() => toggleInterest(item)}
                    style={[styles.chip, active && styles.chipActive]}
                  >
                    <Text style={styles.chipText}>{item.toUpperCase()}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>HOW OFTEN DO YOU TRY NEW THINGS?</Text>
            <View style={styles.chipWrap}>
              {NOVELTY.map((n) => (
                <Pressable
                  key={n.id}
                  onPress={() => setNovelty(n.id)}
                  style={[styles.chip, novelty === n.id && styles.chipActive]}
                >
                  <Text style={styles.chipText}>{n.label.toUpperCase()}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>LAST REAL &quot;FIRST TIME&quot;?</Text>
            <View style={styles.chipWrap}>
              {LAST_FIRST.map((item) => (
                <Pressable
                  key={item.id}
                  onPress={() => setLastFirst(item.id)}
                  style={[styles.chip, lastFirst === item.id && styles.chipActive]}
                >
                  <Text style={styles.chipText}>{item.label.toUpperCase()}</Text>
                </Pressable>
              ))}
            </View>
          </View>

          <Btn label="Start Playing" variant="lime" loading={loading} onPress={submit} />
        </BrutalCard>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: COLORS.paper },
  container: { padding: 16, gap: 16, paddingBottom: 40 },
  hero: { paddingTop: 12, gap: 4 },
  logo: { fontSize: 44, fontWeight: "900", letterSpacing: 2, color: COLORS.ink },
  tagline: { fontSize: 15, fontWeight: "600", color: COLORS.muted },
  rowBetween: { flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: 10 },
  cardTitle: { fontSize: 19, fontWeight: "900", color: COLORS.ink },
  smallText: { fontSize: 13, color: COLORS.ink, fontWeight: "500" },
  field: { gap: 6, marginTop: 4 },
  label: { fontSize: 11, fontWeight: "800", color: COLORS.muted, letterSpacing: 0.6 },
  input: {
    ...BORDER,
    backgroundColor: COLORS.white,
    paddingHorizontal: 12,
    paddingVertical: 11,
    fontSize: 15,
    fontWeight: "600",
    color: COLORS.ink,
  },
  gpsBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    paddingVertical: 6,
  },
  gpsText: { fontSize: 12, fontWeight: "700", color: COLORS.ink, textDecorationLine: "underline" },
  chipWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.paperDeep,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  chipActive: {
    backgroundColor: COLORS.butter,
  },
  chipText: { fontSize: 11, fontWeight: "800", color: COLORS.ink },
});
