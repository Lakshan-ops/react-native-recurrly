import { Stack } from "expo-router";
import '@/global.css';
import { useFonts } from 'expo-font';
import { useEffect } from "react";
import * as SplashScreen from 'expo-splash-screen';

void SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
  const [fontsLoaded, fontError] = useFonts({
    "PlusJakartaSans-Regular" : require('../../assets/fonts/PlusJakartaSans-Regular.ttf'),
    "PlusJakartaSans-Bold" : require('../../assets/fonts/PlusJakartaSans-Bold.ttf'),
    "PlusJakartaSans-Medium" : require('../../assets/fonts/PlusJakartaSans-Medium.ttf'),
    "PlusJakartaSans-SemiBold" : require('../../assets/fonts/PlusJakartaSans-SemiBold.ttf'),
    "PlusJakartaSans-ExtraBold" : require('../../assets/fonts/PlusJakartaSans-ExtraBold.ttf'),
    "PlusJakartaSans-Light" : require('../../assets/fonts/PlusJakartaSans-Light.ttf')
  });

  useEffect(() => {
    if (fontError) {
      console.error('Failed to load Plus Jakarta Sans fonts:', fontError);
    }

    if (fontsLoaded || fontError) {
      void SplashScreen.hideAsync();
    }
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;
  return <Stack screenOptions={{ headerShown: false }} />;
}
