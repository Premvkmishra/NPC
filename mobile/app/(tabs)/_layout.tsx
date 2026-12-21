import React, { useEffect, useState } from "react";
import { Alert, Pressable, StyleSheet, Text, View } from "react-native";
import { Tabs, useRouter } from "expo-router";
import { BarChart3, BookOpen, Compass, Gift, Home, RotateCcw } from "lucide-react-native";
import { useQueryClient } from "@tanstack/react-query";
import { USE_MOCK, clearPlayer, getPlayerId } from "@/api";
import { COLORS } from "@/theme";

export default function TabLayout() {
  const router = useRouter();
  const qc = useQueryClient();
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    getPlayerId().then((id) => {
      if (!active) return;
      if (!id) {
        router.replace("/onboarding");
      } else {
        setReady(true);
      }
    });
    return () => {
      active = false;
    };
  }, [router]);

  const handleRestart = () => {
    Alert.alert("Start a new save file?", "This clears your current player on this device.", [
      { text: "Cancel", style: "cancel" },
      {
        text: "Restart",
        style: "destructive",
        onPress: async () => {
          await clearPlayer();
          qc.clear();
          router.replace("/onboarding");
        },
      },
    ]);
  };

  if (!ready) {
    return <View style={{ flex: 1, backgroundColor: COLORS.paper }} />;
  }

  return (
    <Tabs
      screenOptions={{
        headerStyle: {
          backgroundColor: COLORS.paper,
          borderBottomWidth: 3,
          borderBottomColor: COLORS.ink,
        },
        headerTitle: "NPC",
        headerTitleStyle: {
          fontSize: 22,
          fontWeight: "900",
          letterSpacing: 1.5,
          color: COLORS.ink,
        },
        headerRight: () => (
          <View style={styles.headerRight}>
            <View style={[styles.modeBadge, { backgroundColor: USE_MOCK ? COLORS.butter : COLORS.lime }]}>
              <Text style={styles.modeText}>{USE_MOCK ? "DEMO" : "LIVE"}</Text>
            </View>
            <Pressable onPress={handleRestart} style={styles.resetBtn}>
              <RotateCcw size={16} color={COLORS.ink} strokeWidth={2.5} />
            </Pressable>
          </View>
        ),
        tabBarStyle: {
          backgroundColor: COLORS.ink,
          borderTopWidth: 3,
          borderTopColor: COLORS.ink,
          height: 68,
          paddingTop: 6,
          paddingBottom: 10,
        },
        tabBarActiveTintColor: COLORS.lime,
        tabBarInactiveTintColor: COLORS.paperDeep,
        tabBarLabelStyle: {
          fontSize: 10,
          fontWeight: "800",
          letterSpacing: 0.4,
          textTransform: "uppercase",
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => <Home size={size - 2} color={color} strokeWidth={2.5} />,
        }}
      />
      <Tabs.Screen
        name="explore"
        options={{
          title: "Explore",
          tabBarIcon: ({ color, size }) => (
            <Compass size={size - 2} color={color} strokeWidth={2.5} />
          ),
        }}
      />
      <Tabs.Screen
        name="rewards"
        options={{
          title: "Rewards",
          tabBarIcon: ({ color, size }) => <Gift size={size - 2} color={color} strokeWidth={2.5} />,
        }}
      />
      <Tabs.Screen
        name="journey"
        options={{
          title: "Journey",
          tabBarIcon: ({ color, size }) => (
            <BookOpen size={size - 2} color={color} strokeWidth={2.5} />
          ),
        }}
      />
      <Tabs.Screen
        name="analytics"
        options={{
          title: "Stats",
          tabBarIcon: ({ color, size }) => (
            <BarChart3 size={size - 2} color={color} strokeWidth={2.5} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  headerRight: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginRight: 14,
  },
  modeBadge: {
    borderWidth: 2,
    borderColor: COLORS.ink,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  modeText: {
    fontSize: 10,
    fontWeight: "900",
    color: COLORS.ink,
    letterSpacing: 0.5,
  },
  resetBtn: {
    borderWidth: 2,
    borderColor: COLORS.ink,
    backgroundColor: COLORS.card,
    padding: 6,
  },
});
