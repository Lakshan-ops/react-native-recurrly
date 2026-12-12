import { Text, View } from "react-native";

const AuthAlert = ({ message }: { message: string | null }) => {
  if (!message) return null;

  return (
    <View className="auth-alert" accessibilityRole="alert" accessibilityLiveRegion="assertive">
      <Text className="auth-alert-text">{message}</Text>
    </View>
  );
};

export default AuthAlert;
