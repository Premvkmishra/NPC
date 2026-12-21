import React from "react";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { COLORS } from "@/theme";

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
    },
  },
});

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <StatusBar style="dark" backgroundColor={COLORS.paper} />
        <Stack
          screenOptions={{
            headerStyle: { backgroundColor: COLORS.paper },
            headerTintColor: COLORS.ink,
            headerTitleStyle: { fontWeight: "900" },
            contentStyle: { backgroundColor: COLORS.paper },
            headerShadowVisible: false,
          }}
        >
          <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
          <Stack.Screen
            name="onboarding"
            options={{ headerShown: false, gestureEnabled: false }}
          />
          <Stack.Screen
            name="quest/[id]"
            options={{ title: "SIDE QUEST", headerBackTitle: "Back" }}
          />
        </Stack>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}
