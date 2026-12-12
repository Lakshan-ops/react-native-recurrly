import { Text, View } from "react-native";
import { clsx } from "clsx";
import { getPasswordStrength, PASSWORD_MIN_LENGTH } from "../../lib/auth";

const STRENGTH_CLASS = {
  1: "auth-strength-weak",
  2: "auth-strength-good",
  3: "auth-strength-strong",
} as const;

const PasswordStrengthMeter = ({ password }: { password: string }) => {
  const { score, label } = getPasswordStrength(password);

  if (score === 0) {
    return <Text className="auth-helper">At least {PASSWORD_MIN_LENGTH} characters.</Text>;
  }

  return (
    <View
      className="auth-strength-row"
      accessible
      accessibilityLabel={`Password strength: ${label}`}
    >
      {[1, 2, 3].map((step) => (
        <View
          key={step}
          className={clsx("auth-strength-bar", step <= score && STRENGTH_CLASS[score])}
        />
      ))}
      <Text className="auth-strength-label">{label}</Text>
    </View>
  );
};

export default PasswordStrengthMeter;
