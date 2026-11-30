import { StatusBar } from 'expo-status-bar';
import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { isFirebaseConfigured } from './src/config/firebaseConfig';
import { AuthProvider } from './src/context/AuthContext';
import RootNavigation from './src/navigation';

export default function App() {
  if (!isFirebaseConfigured) {
    return (
      <View style={{ flex: 1, justifyContent: 'center', padding: 28, backgroundColor: '#F7F9F6' }}>
        <Text style={{ fontSize: 20, fontWeight: '800', color: '#2E7D32', marginBottom: 10 }}>Firebase not configured</Text>
        <Text style={{ color: '#182B20' }}>
          Paste your Firebase web app settings into src/config/firebaseConfig.ts, then reload the app. See README.md, step 4.
        </Text>
      </View>
    );
  }
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <RootNavigation />
        <StatusBar style="dark" />
      </AuthProvider>
    </SafeAreaProvider>
  );
}
