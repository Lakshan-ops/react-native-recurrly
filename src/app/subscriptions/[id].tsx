import { Pressable, Text, View } from 'react-native';
import { router, useLocalSearchParams } from "expo-router";


const SubscriptionDetails = () => {
   const {id} = useLocalSearchParams<{ id: string}>();
    return (
    <View>
      <Text>Subscription Details: {id}</Text>
        <Pressable
          accessibilityRole="button"
          onPress={() => router.replace('/')}
        >
          <Text>Go to Home</Text>
        </Pressable>
    </View>
  );
};

export default SubscriptionDetails;
