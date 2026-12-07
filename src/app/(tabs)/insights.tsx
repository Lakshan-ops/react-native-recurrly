import {  Text } from 'react-native';
import {SafeAreaView as RnSafeAreaView} from "react-native-safe-area-context";
import {styled} from "nativewind";
const SafeAreaView = styled(RnSafeAreaView);

const Insights = () => {
  return (
    <SafeAreaView className=" flex-1 border-y-background p-5">
      <Text>Insights</Text>
    </SafeAreaView>
  );
};

export default Insights;