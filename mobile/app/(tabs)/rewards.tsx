import React from "react";
import { Alert, ScrollView, StyleSheet, Text, View } from "react-native";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import * as Clipboard from "expo-clipboard";
import * as Haptics from "expo-haptics";
import { api } from "@/api";
import { BORDER, COLORS } from "@/theme";
import { Badge, BrutalCard, Btn, ErrorBox, LoadingBox } from "@/components/ui";

export default function RewardsScreen() {
  const qc = useQueryClient();

  const rewards = useQuery({
    queryKey: ["rewards"],
    queryFn: () => api.listRewards(),
  });

  const redeemMut = useMutation({
    mutationFn: (id: string) => api.redeemReward(id),
    onSuccess: (res) => {
      Haptics.notificationAsync(Haptics.NotificationFeedbackType.Success).catch(() => {});
      qc.invalidateQueries({ queryKey: ["rewards"] });
      qc.invalidateQueries({ queryKey: ["home"] });
      qc.invalidateQueries({ queryKey: ["analytics"] });
      Alert.alert("Voucher Unlocked!", `${res.message}\n\nCode: ${res.code}`, [
        {
          text: "Copy Code",
          onPress: () => Clipboard.setStringAsync(res.code),
        },
        { text: "Done" },
      ]);
    },
    onError: (e) => Alert.alert("Can't redeem", e instanceof Error ? e.message : "Failed."),
  });

  const copyCode = async (code: string) => {
    await Clipboard.setStringAsync(code);
    Haptics.selectionAsync().catch(() => {});
    Alert.alert("Copied!", `${code} copied to clipboard.`);
  };

  if (rewards.isLoading) {
    return (
      <View style={styles.screen}>
        <LoadingBox label="Loading rewards..." />
      </View>
    );
  }

  if (rewards.error || !rewards.data) {
    return (
      <View style={styles.screen}>
        <ErrorBox
          message={rewards.error instanceof Error ? rewards.error.message : "Failed to load."}
          onRetry={() => rewards.refetch()}
        />
      </View>
    );
  }

  const { player_xp, rewards: catalog, redemptions } = rewards.data;

  return (
    <ScrollView style={styles.screen} contentContainerStyle={styles.container}>
      <BrutalCard color={COLORS.lime}>
        <Text style={styles.eyebrow}>YOUR XP BALANCE</Text>
        <Text style={styles.xpBig}>{player_xp} XP</Text>
        <Text style={styles.muted}>Complete quests to earn more XP and unlock rewards.</Text>
      </BrutalCard>

      <Text style={styles.sectionTitle}>AVAILABLE REWARDS</Text>
      {catalog.map((r) => {
        const canAfford = player_xp >= r.cost_xp;
        return (
          <BrutalCard key={r.id}>
            <View style={styles.rowBetween}>
              <Badge label={r.category} color={COLORS.butter} />
              <Badge label={`${r.cost_xp} XP`} color={canAfford ? COLORS.lime : COLORS.paperDeep} />
            </View>
            <Text style={styles.title}>{r.title}</Text>
            <Text style={styles.brand}>{r.brand}</Text>
            <Text style={styles.body}>{r.description}</Text>
            <Btn
              label={canAfford ? `Redeem for ${r.cost_xp} XP` : `Need ${r.cost_xp - player_xp} more XP`}
              variant={canAfford ? "lime" : "paper"}
              disabled={!canAfford}
              loading={redeemMut.isPending && redeemMut.variables === r.id}
              onPress={() => redeemMut.mutate(r.id)}
            />
          </BrutalCard>
        );
      })}

      {redemptions.length > 0 && (
        <>
          <Text style={styles.sectionTitle}>MY VOUCHERS ({redemptions.length})</Text>
          {redemptions.map((x) => (
            <BrutalCard key={x.id} color={COLORS.card}>
              <View style={styles.rowBetween}>
                <Text style={styles.brand}>{x.brand}</Text>
                <Badge
                  label={x.status}
                  color={x.status === "active" ? COLORS.mint : COLORS.paperDeep}
                />
              </View>
              <Text style={styles.title}>{x.reward_title}</Text>
              <View style={styles.codeBox}>
                <Text style={styles.codeText}>{x.voucher_code}</Text>
              </View>
              <Btn
                label="Copy Voucher Code"
                variant="butter"
                compact
                onPress={() => copyCode(x.voucher_code)}
              />
            </BrutalCard>
          ))}
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: COLORS.paper },
  container: { padding: 16, gap: 14, paddingBottom: 32 },
  eyebrow: { fontSize: 10, fontWeight: "900", color: COLORS.ink, letterSpacing: 0.9 },
  xpBig: { fontSize: 36, fontWeight: "900", color: COLORS.ink },
  muted: { fontSize: 13, color: COLORS.ink, fontWeight: "500" },
  sectionTitle: { fontSize: 12, fontWeight: "900", color: COLORS.muted, letterSpacing: 0.8, marginTop: 4 },
  rowBetween: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
  title: { fontSize: 17, fontWeight: "900", color: COLORS.ink },
  brand: { fontSize: 12, fontWeight: "800", color: COLORS.muted },
  body: { fontSize: 14, color: COLORS.ink, lineHeight: 20 },
  codeBox: {
    ...BORDER,
    backgroundColor: COLORS.paperDeep,
    padding: 10,
    alignItems: "center",
  },
  codeText: { fontSize: 16, fontWeight: "900", letterSpacing: 1.5, color: COLORS.ink },
});
