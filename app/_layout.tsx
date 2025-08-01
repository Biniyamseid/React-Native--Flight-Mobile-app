import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Platform } from 'react-native';
import Toast from 'react-native-toast-message';
import { AuthProvider } from '../contexts/AuthContext';

export default function RootLayout() {
  return (
    <AuthProvider>
      <StatusBar 
        style="dark" 
        backgroundColor="#ffffff" 
        translucent={Platform.OS === 'android'}
      />
      <Stack screenOptions={{ 
        headerShown: false,
        contentStyle: { backgroundColor: '#ffffff' }
      }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="flight-results" />
        <Stack.Screen name="booking" />
      </Stack>
      <Toast />
    </AuthProvider>
  );
}
