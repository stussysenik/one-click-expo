import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { tokens } from "../src/theme/tokens.native";

export default function Layout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: tokens.color.surface.base },
          headerTintColor: tokens.color.ink["900"],
          headerTitleStyle: { fontWeight: "600" },
          contentStyle: { backgroundColor: tokens.color.surface.alt },
        }}
      >
        <Stack.Screen name="index" options={{ title: "Acme" }} />
        <Stack.Screen name="pricing" options={{ title: "Pricing" }} />
        <Stack.Screen name="settings" options={{ title: "Settings" }} />
        <Stack.Screen name="dom-demo" options={{ title: "DOM boundary" }} />
      </Stack>
    </>
  );
}
