import { Tabs } from "expo-router/js-tabs";
import { Icon, type IconName } from "../../ui/Icon";
import { useColors } from "../../ui/theme";

const TABS: [string, string, IconName][] = [
  ["index", "Today", "home"], ["schedule", "Schedule", "calendar"], ["tasks", "Tasks", "tasks"],
  ["gpa", "GPA", "target"], ["attendance", "Attendance", "attend"], ["settings", "Settings", "sliders"],
];

export default function TabsLayout() {
  const c = useColors();
  return (
    <Tabs screenOptions={{ headerShown: false, tabBarActiveTintColor: c.brand, tabBarInactiveTintColor: c.faint, tabBarStyle: { backgroundColor: c.surface, borderTopColor: c.line }, tabBarLabelStyle: { fontSize: 10.5, fontWeight: "700" } }}>
      {TABS.map(([name, title, icon]) => (
        <Tabs.Screen key={name} name={name} options={{ title, tabBarIcon: ({ color }) => <Icon name={icon} color={color} size={22} /> }} />
      ))}
    </Tabs>
  );
}
