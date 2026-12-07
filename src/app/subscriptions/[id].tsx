import { Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from "expo-router";
import {SafeAreaView} from "react-native-safe-area-context";



const SubscriptionDetails = () => {
   const {id} = useLocalSearchParams<{ id: string}>();
    return (
    <SafeAreaView className="flex-1">
      <Text>Subscription Details: {id}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/')}
        >
          <Text>Go to Home</Text>
        </Pressable>
    </SafeAreaView>
  );
};

export default SubscriptionDetails;
