import { ActivityIndicator, Pressable, Text } from "react-native";
import { clsx } from "clsx";
import { colors } from "../../constants/theme";

type AuthButtonProps = {
  label: string;
  onPress: () => void;
  loading?: boolean;
  disabled?: boolean;
};

const AuthButton = ({ label, onPress, loading = false, disabled = false }: AuthButtonProps) => {
  const inactive = disabled || loading;

  return (
    <Pressable
      className={clsx("auth-button active:opacity-80", inactive && "auth-button-disabled")}
      onPress={onPress}
      disabled={inactive}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled: inactive, busy: loading }}
    >
      {loading ? (
        <ActivityIndicator color={colors.primary} />
      ) : (
        <Text className="auth-button-text">{label}</Text>
      )}
    </Pressable>
  );
};

export default AuthButton;
