import { Text } from "react-native";
import {Link} from "expo-router";
import {SafeAreaView as RnSafeAreaView} from "react-native-safe-area-context";
import {styled} from "nativewind";
const SafeAreaView = styled(RnSafeAreaView);

export default function App() {
  return (
      <SafeAreaView className="flex-1 bg-background p-5">
        <Text className="text-5xl font-sans-extrabold">
         Home
        </Text>
          <Link href="/onboarding" className="mt-4 rounded bg-primary text-white p-4">go to onboarding</Link>
          <Link href="/(auth)/sign-in" className="mt-4 rounded bg-primary text-white p-4">go to sign-in</Link>
          <Link href="/(auth)/sign-up" className="mt-4 rounded bg-primary text-white p-4">go to sign-up</Link>

      </SafeAreaView>
  );
}
