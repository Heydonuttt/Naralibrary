import { Tabs } from 'expo-router';
import React from 'react';
import { View, Text, StyleSheet, Platform } from 'react-native';
import { useAuth } from '@/context/AuthContext';

// Theme Colors
const theme = {
  primary: '#F59E0B',
  primaryDark: '#D97706',
  bgDark: '#1A1814',
  bgCard: '#2D2A24',
  textPrimary: '#FFFBEB',
  textMuted: '#9C8E7C',
  border: '#4A4640',
};

const TabIcon = ({ emoji, focused }: { emoji: string; focused: boolean }) => (
  <View style={[styles.iconContainer, focused && styles.iconContainerActive]}>
    <Text style={[styles.iconEmoji, focused && styles.iconEmojiActive]}>{emoji}</Text>
  </View>
);

export default function TabLayout() {
  const { user } = useAuth();
  const isAdmin = user?.role === 'admin';

  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarStyle: {
          backgroundColor: theme.bgCard,
          borderTopColor: theme.border,
          borderTopWidth: 1,
          height: Platform.OS === 'ios' ? 88 : 70,
          paddingBottom: Platform.OS === 'ios' ? 28 : 10,
          paddingTop: 10,
        },
        tabBarActiveTintColor: theme.primary,
        tabBarInactiveTintColor: theme.textMuted,
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: '600',
          marginTop: 4,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: isAdmin ? 'จัดการหนังสือ' : 'หน้าหลัก',
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji={isAdmin ? '📚' : '🏠'} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="cart"
        options={{
          title: isAdmin ? 'Dashboard' : 'หนังสือที่ยืม',
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji={isAdmin ? '📊' : '📖'} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="orders"
        options={{
          title: isAdmin ? 'จัดการผู้ใช้' : 'ประวัติ',
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji={isAdmin ? '👥' : '📋'} focused={focused} />
          ),
        }}
      />
      <Tabs.Screen
        name="profile"
        options={{
          title: 'โปรไฟล์',
          tabBarIcon: ({ focused }) => (
            <TabIcon emoji="👤" focused={focused} />
          ),
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  iconContainer: {
    width: 44,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: 'transparent',
  },
  iconContainerActive: {
    backgroundColor: `${theme.primary}25`,
  },
  iconEmoji: {
    fontSize: 20,
    opacity: 0.7,
  },
  iconEmojiActive: {
    fontSize: 22,
    opacity: 1,
  },
});
