import { Tabs } from "expo-router";
import Entypo from "@expo/vector-icons/Entypo";
import Ionicons from "@expo/vector-icons/Ionicons";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#007bff", // Колір активної вкладки (синій)
        tabBarInactiveTintColor: "#8e8e93", // Колір неактивної вкладки (сірий)
        tabBarStyle: {
          backgroundColor: "#ffffff",
          height: 80,
          paddingTop: 8,
          paddingBottom: 10,
          borderTopWidth: 1,
          borderTopColor: "#e0e0e0",
          elevation: 8,
          shadowColor: "#000",
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.06,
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
    </Tabs>
  );
}
