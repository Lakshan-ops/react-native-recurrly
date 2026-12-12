import { Pressable, Text, TextInput, View } from "react-native";
import { clsx } from "clsx";
import { useState, type ComponentPropsWithRef, type ReactNode } from "react";
import { colors } from "../../constants/theme";

type AuthFieldProps = Omit<ComponentPropsWithRef<typeof TextInput>, "className"> & {
  label: string;
  error?: string | null;
  /** Renders a Show/Hide toggle and masks the value. */
  isPassword?: boolean;
  /** Extra content under the input, e.g. a strength meter or hint. */
  hint?: ReactNode;
};

const AuthField = ({
  label,
  error,
  isPassword = false,
  hint,
  onFocus,
  onBlur,
  ...inputProps
}: AuthFieldProps) => {
  const [focused, setFocused] = useState(false);
  const [revealed, setRevealed] = useState(false);

  return (
    <View className="auth-field">
      <Text className="auth-label" nativeID={`${label}-label`}>
        {label}
      </Text>

      <View
        className={clsx(
          "auth-input-wrap",
          focused && "auth-input-wrap-focused",
          error && "auth-input-wrap-error",
        )}
      >
        <TextInput
          className="auth-input-field"
          placeholderTextColor={colors.mutedForeground}
          selectionColor={colors.accent}
          cursorColor={colors.accent}
          secureTextEntry={isPassword && !revealed}
          autoCorrect={false}
          accessibilityLabel={label}
          accessibilityLabelledBy={`${label}-label`}
          accessibilityHint={error ?? undefined}
          onFocus={(event) => {
            setFocused(true);
            onFocus?.(event);
          }}
          onBlur={(event) => {
            setFocused(false);
            onBlur?.(event);
          }}
          {...inputProps}
        />

        {isPassword && (
          <Pressable
            className="auth-input-toggle"
            onPress={() => setRevealed((value) => !value)}
            accessibilityRole="button"
            accessibilityLabel={revealed ? "Hide password" : "Show password"}
            hitSlop={8}
          >
            <Text className="auth-input-toggle-text">{revealed ? "Hide" : "Show"}</Text>
          </Pressable>
        )}
      </View>

      {error ? (
        <Text className="auth-error" accessibilityLiveRegion="polite" accessibilityRole="alert">
          {error}
        </Text>
      ) : (
        hint
      )}
    </View>
  );
};

export default AuthField;
