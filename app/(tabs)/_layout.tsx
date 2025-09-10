// app/(tabs)/_layout.tsx
import { MaterialIcons } from "@expo/vector-icons";
import { Tabs } from "expo-router";

export default function TabLayout() {
  return (
    <Tabs screenOptions={{ headerShown: false }}>
      <Tabs.Screen
        name="index"
        options={{
          title: "Home",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="home" size={size} color={color} />
          ),
        }}
      />
     <Tabs.Screen
  name="cart"
  options={{
    title: "Cart", // 👈 ganti judul supaya tidak 'cart/index'
    tabBarIcon: ({ color, size }) => (
      <MaterialIcons name="shopping-cart" size={size} color={color} />
    ),
  }}
/>

    </Tabs>
  );
}
