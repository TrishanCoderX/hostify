import { Tabs } from 'expo-router';
import { View, Text, StyleSheet } from 'react-native';
import { BlurView } from 'expo-blur';
import { Home, ChefHat, Camera, Zap, User, Utensils } from 'lucide-react-native';

function TabIcon({
  icon: Icon,
  color,
  focused,
  label,
}: {
  icon: any;
  color: string;
  focused: boolean;
  label: string;
}) {
  return (
    <View style={styles.tabIconContainer}>
      <Icon size={22} color={focused ? '#D4AF37' : '#6B7280'} strokeWidth={focused ? 2 : 1.5} />
      <Text style={[styles.tabLabel, focused && styles.tabLabelActive]}>{label}</Text>
    </View>
  );
}

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: styles.tabBar,
        tabBarBackground: () => (
          <BlurView intensity={80} tint="dark" style={StyleSheet.absoluteFill} />
        ),
        tabBarActiveTintColor: '#D4AF37',
        tabBarInactiveTintColor: '#6B7280',
        tabBarShowLabel: false,
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon icon={Home} color={color} focused={focused} label="Home" />
          ),
        }}
      />
      <Tabs.Screen
        name="command"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon icon={ChefHat} color={color} focused={focused} label="AI Chef" />
          ),
        }}
      />
      <Tabs.Screen
        name="scan"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon icon={Camera} color={color} focused={focused} label="Scan" />
          ),
        }}
      />
      <Tabs.Screen
        name="plating"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon icon={Utensils} color={color} focused={focused} label="Plating" />
          ),
        }}
      />
      <Tabs.Screen
        name="workflow"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon icon={Zap} color={color} focused={focused} label="Workflow" />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          tabBarIcon: ({ color, focused }) => (
            <TabIcon icon={User} color={color} focused={focused} label="Profile" />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    position: 'absolute',
    bottom: 0,
    left: 16,
    right: 16,
    borderTopWidth: 0,
    height: 80,
    borderRadius: 24,
    marginBottom: 20,
    overflow: 'hidden',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    backgroundColor: 'transparent',
    elevation: 0,
  },
  tabIconContainer: {
    alignItems: 'center',
    gap: 4,
  },
  tabLabel: {
    fontSize: 10,
    color: '#6B7280',
    fontWeight: '500',
  },
  tabLabelActive: {
    color: '#D4AF37',
  },
});
