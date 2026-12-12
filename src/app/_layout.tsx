import { Stack } from "expo-router";
import '@/global.css';
import { useFonts } from 'expo-font';
import { useEffect } from "react";
import * as SplashScreen from 'expo-splash-screen';
import { ClerkProvider, useAuth } from '@clerk/expo';
import { View } from 'react-native';
import { colors } from '../../constants/theme';
import { tokenCache } from '@clerk/expo/token-cache';

void SplashScreen.preventAutoHideAsync();

const publishableKey = process.env.EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY;

if (!publishableKey) {
  throw new Error('Missing EXPO_PUBLIC_CLERK_PUBLISHABLE_KEY in your .env file');
}

function RootNavigator() {
  const { isLoaded: authLoaded, isSignedIn } = useAuth();
  const [fontsLoaded, fontError] = useFonts({
    "PlusJakartaSans-Regular" : require('../../assets/fonts/PlusJakartaSans-Regular.ttf'),
    "PlusJakartaSans-Bold" : require('../../assets/fonts/PlusJakartaSans-Bold.ttf'),
    "PlusJakartaSans-Medium" : require('../../assets/fonts/PlusJakartaSans-Medium.ttf'),
    "PlusJakartaSans-SemiBold" : require('../../assets/fonts/PlusJakartaSans-SemiBold.ttf'),
    "PlusJakartaSans-ExtraBold" : require('../../assets/fonts/PlusJakartaSans-ExtraBold.ttf'),
    "PlusJakartaSans-Light" : require('../../assets/fonts/PlusJakartaSans-Light.ttf')
  });

  const fontsReady = fontsLoaded || !!fontError;
  const ready = fontsReady && authLoaded;

  useEffect(() => {
    if (fontError) {
      console.error('Failed to load Plus Jakarta Sans fonts:', fontError);
    }
  }, [fontError]);

  // Keep the splash screen up until fonts and the stored session are both resolved,
  // so users never see a flash of the sign-in screen on cold start.
  useEffect(() => {
    if (ready) {
      void SplashScreen.hideAsync();
    }
  }, [ready]);

  // Brand background (not white) while the splash hides or auth state settles.
  if (!ready) return <View style={{ flex: 1, backgroundColor: colors.background }} />;

  const signedIn = !!isSignedIn;

  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="onboarding" />

      <Stack.Protected guard={signedIn} redirectTo="/sign-in">
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="subscriptions/[id]" />
      </Stack.Protected>

      <Stack.Protected guard={!signedIn} redirectTo="/home">
        <Stack.Screen name="(auth)" />
      </Stack.Protected>
    </Stack>
  );
}

export default function RootLayout() {
  return (
    <ClerkProvider publishableKey={publishableKey!} tokenCache={tokenCache}>
      <RootNavigator />
    </ClerkProvider>
  );
}
