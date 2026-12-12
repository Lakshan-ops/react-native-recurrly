import { ActivityIndicator, Alert, Pressable, Text, View } from 'react-native';
import { SafeAreaView as RnSafeAreaView } from "react-native-safe-area-context";
import { styled } from "nativewind";
import { useClerk, useUser } from '@clerk/expo';
import { useState } from 'react';
import { clsx } from 'clsx';
import { colors } from '../../../constants/theme';
import { getAuthErrorMessage } from '../../../lib/auth';

const SafeAreaView = styled(RnSafeAreaView);

const Settings = () => {
  const { signOut } = useClerk();
  const { user } = useUser();
  const [signingOut, setSigningOut] = useState(false);

  const email = user?.primaryEmailAddress?.emailAddress ?? '—';
  const memberSince = user?.createdAt
    ? user.createdAt.toLocaleDateString('en-US', { month: 'long', year: 'numeric' })
    : null;

  // Clearing the session flips the root Stack.Protected guard, which sends the user to sign in.
  const handleSignOut = async () => {
    setSigningOut(true);
    try {
      await signOut();
    } catch (error) {
      setSigningOut(false);
      Alert.alert("Couldn't sign out", getAuthErrorMessage(error));
    }
  };

  const confirmSignOut = () => {
    Alert.alert('Sign out of Recurly?', "You'll need to sign in again to see your subscriptions.", [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign out', style: 'destructive', onPress: () => void handleSignOut() },
    ]);
  };

  return (
    <SafeAreaView className="flex-1 bg-background p-5">
      <Text className="settings-title" accessibilityRole="header">Settings</Text>

      <View className="settings-card">
        <Text className="settings-label">Signed in as</Text>
        <Text className="settings-value" numberOfLines={1}>{email}</Text>
        {memberSince && <Text className="auth-helper">Member since {memberSince}</Text>}
      </View>

      <Pressable
        className={clsx('settings-signout active:opacity-80', signingOut && 'opacity-60')}
        onPress={confirmSignOut}
        disabled={signingOut}
        accessibilityRole="button"
        accessibilityState={{ disabled: signingOut, busy: signingOut }}
      >
        {signingOut ? (
          <ActivityIndicator color={colors.background} />
        ) : (
          <Text className="settings-signout-text">Sign out</Text>
        )}
      </Pressable>
    </SafeAreaView>
  );
};

export default Settings;
