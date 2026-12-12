import { Pressable, Text, TextInput, View } from "react-native";
import { clsx } from "clsx";
import { useEffect, useState } from "react";
import AuthAlert from "./AuthAlert";
import AuthButton from "./AuthButton";
import { colors } from "../../constants/theme";
import { CODE_LENGTH, RESEND_COOLDOWN_SECONDS, validateCode } from "../../lib/auth";

type EmailCodeFormProps = {
  /** Resolves to an error message, or null on success. */
  onVerify: (code: string) => Promise<string | null>;
  /** Resolves to an error message, or null once a new code is on its way. */
  onResend: () => Promise<string | null>;
  onBack: () => void;
  backLabel: string;
  submitLabel: string;
};

const EmailCodeForm = ({ onVerify, onResend, onBack, backLabel, submitLabel }: EmailCodeFormProps) => {
  const [code, setCode] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);
  const [resending, setResending] = useState(false);
  const [cooldown, setCooldown] = useState(RESEND_COOLDOWN_SECONDS);

  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setTimeout(() => setCooldown((seconds) => seconds - 1), 1000);
    return () => clearTimeout(timer);
  }, [cooldown]);

  const verify = async (value: string) => {
    if (verifying) return;
    const validationError = validateCode(value);
    if (validationError) {
      setError(validationError);
      return;
    }

    setVerifying(true);
    setError(null);
    setNotice(null);
    const message = await onVerify(value);
    setVerifying(false);

    if (message) {
      setError(message);
      setCode("");
    }
  };

  const handleChange = (value: string) => {
    const digits = value.replace(/\D/g, "").slice(0, CODE_LENGTH);
    setCode(digits);
    setError(null);
    // Submit as soon as the full code is in, including when it's autofilled from the email.
    if (digits.length === CODE_LENGTH) void verify(digits);
  };

  const handleResend = async () => {
    if (cooldown > 0 || resending) return;
    setResending(true);
    setError(null);
    setNotice(null);
    const message = await onResend();
    setResending(false);

    if (message) {
      setError(message);
    } else {
      setNotice("A new code is on its way. It can take a minute to arrive.");
      setCooldown(RESEND_COOLDOWN_SECONDS);
    }
  };

  const resendDisabled = cooldown > 0 || resending;

  return (
    <View className="auth-form">
      <View className="auth-field">
        <Text className="auth-label" nativeID="verification-code-label">
          Verification code
        </Text>
        <TextInput
          className={clsx("auth-code-input", error && "auth-code-input-error")}
          value={code}
          onChangeText={handleChange}
          placeholder={"0".repeat(CODE_LENGTH)}
          placeholderTextColor={colors.border}
          selectionColor={colors.accent}
          cursorColor={colors.accent}
          keyboardType="number-pad"
          textContentType="oneTimeCode"
          autoComplete="one-time-code"
          maxLength={CODE_LENGTH}
          autoFocus
          returnKeyType="done"
          onSubmitEditing={() => void verify(code)}
          accessibilityLabel="Verification code"
          accessibilityLabelledBy="verification-code-label"
        />
        {notice && !error && <Text className="auth-helper">{notice}</Text>}
      </View>

      <AuthAlert message={error} />

      <AuthButton label={submitLabel} onPress={() => void verify(code)} loading={verifying} />

      <View className="auth-link-row">
        <Text className="auth-link-copy">Didn&apos;t get it?</Text>
        <Pressable
          onPress={() => void handleResend()}
          disabled={resendDisabled}
          accessibilityRole="button"
          accessibilityState={{ disabled: resendDisabled }}
          hitSlop={8}
        >
          <Text className={clsx("auth-link", resendDisabled && "opacity-50")}>
            {resending ? "Sending…" : cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code"}
          </Text>
        </Pressable>
      </View>

      <Pressable className="auth-text-button" onPress={onBack} accessibilityRole="button" hitSlop={8}>
        <Text className="auth-link-copy">{backLabel}</Text>
      </Pressable>
    </View>
  );
};

export default EmailCodeForm;
