import { Tabs } from "expo-router";
import Entypo from "@expo/vector-icons/Entypo";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import { useTheme } from "@/context/ThemeContext";

export default function TabsLayout() {
  const { colors } = useTheme();
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: {
          backgroundColor: colors.surface,
          height: 68,
          paddingTop: 8,
          paddingBottom: 10,
          borderTopWidth: 1,
          borderTopColor: colors.border,
          elevation: 8,
          shadowColor: colors.cardShadow,
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
        },
        tabBarLabelStyle: {
          fontSize: 13,
          fontWeight: "600",
          marginTop: 2,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: "Гра",
          tabBarIcon: ({ color, size }) => (
            <Entypo
              name="game-controller"
              size={size}
              color={color as "string"}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="statictics"
        options={{
          title: "Статистика",
          tabBarIcon: ({ color, size }) => (
            <Ionicons
              name="stats-chart-sharp"
              size={size}
              color={color as "string"}
            />
          ),
        }}
      />
      <Tabs.Screen
        name="history"
        options={{
          title: "Історія",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="history" size={size} color={color as string} />
          ),
        }}
      />
    </Tabs>
  );
}
