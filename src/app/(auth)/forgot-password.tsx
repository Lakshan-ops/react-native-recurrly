import { Pressable, Text, View } from 'react-native';
import { Link, useLocalSearchParams } from 'expo-router';
import { useSignIn } from '@clerk/expo';
import { useState } from 'react';
import AuthScreen from '../../../components/auth/AuthScreen';
import AuthField from '../../../components/auth/AuthField';
import AuthButton from '../../../components/auth/AuthButton';
import AuthAlert from '../../../components/auth/AuthAlert';
import EmailCodeForm from '../../../components/auth/EmailCodeForm';
import PasswordStrengthMeter from '../../../components/auth/PasswordStrengthMeter';
import {
  getAuthErrorMessage,
  normalizeEmail,
  PASSWORD_MIN_LENGTH,
  validateEmail,
  validateNewPassword,
} from '../../../lib/auth';

type Step = 'email' | 'code' | 'password';

const ForgotPassword = () => {
  const { signIn } = useSignIn();
  const params = useLocalSearchParams<{ email?: string }>();

  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState(params.email ?? '');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const emailError = submitted && step === 'email' ? validateEmail(email) : null;
  const passwordError = submitted && step === 'password' ? validateNewPassword(password) : null;

  const handleSendCode = async () => {
    if (submitting) return;
    setSubmitted(true);
    setFormError(null);
    if (validateEmail(email)) return;

    setSubmitting(true);
    try {
      const { error } = await signIn.create({ identifier: normalizeEmail(email) });
      if (error) {
        setFormError(getAuthErrorMessage(error));
        return;
      }

      const { error: sendError } = await signIn.resetPasswordEmailCode.sendCode();
      if (sendError) {
        setFormError(getAuthErrorMessage(sendError));
        return;
      }

      setSubmitted(false);
      setStep('code');
    } catch (error) {
      setFormError(getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (code: string) => {
    try {
      const { error } = await signIn.resetPasswordEmailCode.verifyCode({ code });
      if (error) return getAuthErrorMessage(error);
      setStep('password');
      return null;
    } catch (error) {
      return getAuthErrorMessage(error);
    }
  };

  const handleResend = async () => {
    try {
      const { error } = await signIn.resetPasswordEmailCode.sendCode();
      return error ? getAuthErrorMessage(error) : null;
    } catch (error) {
      return getAuthErrorMessage(error);
    }
  };

  const handleSetPassword = async () => {
    if (submitting) return;
    setSubmitted(true);
    setFormError(null);
    if (validateNewPassword(password)) return;

    setSubmitting(true);
    try {
      const { error } = await signIn.resetPasswordEmailCode.submitPassword({
        password,
        signOutOfOtherSessions: true,
      });
      if (error) {
        setFormError(getAuthErrorMessage(error));
        return;
      }

      if (signIn.status !== 'complete') {
        setFormError('Your password was updated. Sign in with your new password to continue.');
        return;
      }

      // Activating the session lets the root Stack.Protected guard move the user into the app.
      const { error: finalizeError } = await signIn.finalize();
      if (finalizeError) setFormError(getAuthErrorMessage(finalizeError));
    } catch (error) {
      setFormError(getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleStartOver = () => {
    void signIn.reset();
    setFormError(null);
    setSubmitted(false);
    setStep('email');
  };

  const backToSignIn = (
    <View className="auth-link-row">
      <Text className="auth-link-copy">Remembered it?</Text>
      <Link href={{ pathname: '/sign-in', params: email ? { email: email.trim() } : {} }} replace asChild>
        <Pressable accessibilityRole="link" hitSlop={8}>
          <Text className="auth-link">Back to sign in</Text>
        </Pressable>
      </Link>
    </View>
  );

  if (step === 'code') {
    return (
      <AuthScreen
        title="Check your email"
        subtitle={`We sent a 6-digit reset code to ${normalizeEmail(email)}.`}
      >
        <EmailCodeForm
          submitLabel="Continue"
          backLabel="Use a different email"
          onVerify={handleVerify}
          onResend={handleResend}
          onBack={handleStartOver}
        />
      </AuthScreen>
    );
  }

  if (step === 'password') {
    return (
      <AuthScreen
        title="Set a new password"
        subtitle="Choose something strong. You'll be signed out on your other devices."
      >
        <View className="auth-form">
          <AuthField
            label="New password"
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              setFormError(null);
            }}
            error={passwordError}
            hint={<PasswordStrengthMeter password={password} />}
            placeholder="Create a new password"
            isPassword
            autoFocus
            autoCapitalize="none"
            autoComplete="new-password"
            textContentType="newPassword"
            passwordRules={`minlength: ${PASSWORD_MIN_LENGTH};`}
            returnKeyType="go"
            onSubmitEditing={() => void handleSetPassword()}
          />

          <AuthAlert message={formError} />

          <AuthButton
            label="Update password and sign in"
            onPress={() => void handleSetPassword()}
            loading={submitting}
          />
        </View>
      </AuthScreen>
    );
  }

  return (
    <AuthScreen
      title="Reset your password"
      subtitle="Enter the email you signed up with and we'll send you a code to reset it."
    >
      <View className="auth-form">
        <AuthField
          label="Email"
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            setFormError(null);
          }}
          error={emailError}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="send"
          onSubmitEditing={() => void handleSendCode()}
        />

        <AuthAlert message={formError} />

        <AuthButton label="Send reset code" onPress={() => void handleSendCode()} loading={submitting} />
      </View>

      {backToSignIn}
    </AuthScreen>
  );
};

export default ForgotPassword;
