import React from 'react';
import { Tabs } from 'expo-router';
import { FontAwesome } from '@expo/vector-icons'; 
import { Platform } from 'react-native';

const COLORS = {
  indigo: '#4F46E5',
  grey: '#94A3B8',
  white: '#FFFFFF',
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: COLORS.indigo,
        tabBarInactiveTintColor: COLORS.grey,
        
        tabBarStyle: {
          backgroundColor: COLORS.white,
          borderTopWidth: 1,
          borderTopColor: '#F1F5F9',
          elevation: 0,
          shadowOpacity: 0,
          
          // --- UPDATED DIMENSIONS ---
          // Increased height to allow content to move up
          height: Platform.OS === 'android' ? 80 : 100, 
          
          // Increased padding pushes the icons UPWARDS
          paddingBottom: Platform.OS === 'android' ? 20 : 34,
          paddingTop: 10,
        },
        
        tabBarLabelStyle: {
          fontFamily: 'Inter_600SemiBold',
          fontSize: 11,
          marginTop: 4,
        },
      }}
    >
      <Tabs.Screen
        name="index"
        options={{
          title: 'Bytes',
          tabBarIcon: ({ color }) => <FontAwesome name="flash" size={20} color={color} />,
        }}
      />

      <Tabs.Screen
        name="reels"
        options={{
          title: 'Reels',
          tabBarIcon: ({ color }) => <FontAwesome name="play-circle" size={20} color={color} />,
          // Video feed: dark tab bar so it doesn't glare under the reel.
          tabBarActiveTintColor: COLORS.white,
          tabBarStyle: {
            backgroundColor: '#05070B',
            borderTopWidth: 0,
            elevation: 0,
            shadowOpacity: 0,
            height: Platform.OS === 'android' ? 80 : 100,
            paddingBottom: Platform.OS === 'android' ? 20 : 34,
            paddingTop: 10,
          },
        }}
      />

      <Tabs.Screen
        name="explore"
        options={{
          title: 'Library',
          tabBarIcon: ({ color }) => <FontAwesome name="th-large" size={20} color={color} />,
        }}
      />
    </Tabs>
  );
}