import { Tabs } from 'expo-router';
import { StyleSheet, ColorValue } from 'react-native';
import Svg, {
  Path,
  Circle,
  Polyline,
  Line,
} from 'react-native-svg';

import { useTheme } from '../../context/themecontext';

function HomeIcon({ color }: { color: ColorValue }) {
  return (
    <Svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    >
      <Path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
      <Polyline points="9,22 9,12 15,12 15,22" />
    </Svg>
  );
}

function SettingsIcon({ color }: { color: ColorValue }) {
  return (
    <Svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Circle cx={12} cy={12} r={3} />
      <Path d="M19.4 15a1.7 1.7 0 00.34 1.88l.06.06-1.42 1.42-.06-.06a1.7 1.7 0 00-1.88-.34 1.7 1.7 0 00-1.03 1.56V19.6h-2v-.08a1.7 1.7 0 00-1.03-1.56 1.7 1.7 0 00-1.88.34l-.06.06-1.42-1.42.06-.06A1.7 1.7 0 009.4 15a1.7 1.7 0 00-1.56-1.03H7.75v-2h.09a1.7 1.7 0 001.56-1.03 1.7 1.7 0 00-.34-1.88L9 9l1.42-1.42.06.06a1.7 1.7 0 001.88.34 1.7 1.7 0 001.03-1.56v-.09h2v.09a1.7 1.7 0 001.03 1.56 1.7 1.7 0 001.88-.34l.06-.06L19.78 9l-.06.06a1.7 1.7 0 00-.34 1.88 1.7 1.7 0 001.56 1.03h.08v2h-.08A1.7 1.7 0 0019.4 15z" />
    </Svg>
  );
}

function ReportsIcon({ color }: { color: ColorValue }) {
  return (
    <Svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
    >
      <Path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
      <Polyline points="14,2 14,8 20,8" />
    </Svg>
  );
}

function GuideIcon({ color }: { color: ColorValue }) {
  return (
    <Svg
      width={22}
      height={22}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={2}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d="M4 5.5A2.5 2.5 0 016.5 3H20v17H6.5A2.5 2.5 0 014 17.5v-12z" />
      <Path d="M4 17.5A2.5 2.5 0 016.5 20" />
      <Line x1={8} y1={7} x2={16} y2={7} />
      <Line x1={8} y1={11} x2={16} y2={11} />
    </Svg>
  );
}

export default function TabLayout() {
  const { theme } = useTheme();

  return (
    <Tabs
      screenOptions={({ route }) => ({
        headerShown: false,

        tabBarStyle: [
          styles.tabBar,
          {
            backgroundColor: theme.surface,
            borderTopColor: theme.border,
          },
        ],

        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,

        tabBarLabelStyle: [
          styles.tabLabel,
          {
            color: theme.textMuted,
          },
        ],

        tabBarIcon: ({ color }) => {
          if (route.name === 'index') {
            return <HomeIcon color={color} />;
          }

          if (route.name === "analyze") {
            return <SettingsIcon color={color} />;
          }

          if (route.name === 'reports') {
            return <ReportsIcon color={color} />;
          }

          if (route.name === 'guide') {
  return <GuideIcon color={color} />;
}

          return null;
        },
      })}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
        }}
      />

      <Tabs.Screen
  name="analyze"
  options={{
    title: "Settings",
  }}
/>

      <Tabs.Screen
        name="reports"
        options={{
          title: 'Reports',
        }}
      />

      <Tabs.Screen
  name="guide"
  options={{
    title: 'Guide',
  }}
/>
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    borderTopWidth: 1,
    paddingTop: 8,
    height: 80,
  },

  tabLabel: {
    fontSize: 10,
    fontWeight: '500',
  },
});