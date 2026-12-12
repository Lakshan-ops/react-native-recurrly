import { Pressable, Text, TextInput, View } from 'react-native';
import { Link } from 'expo-router';
import { useSignUp } from '@clerk/expo';
import { useRef, useState, type ComponentRef } from 'react';
import AuthScreen from '../../../components/auth/AuthScreen';
import AuthField from '../../../components/auth/AuthField';
import AuthButton from '../../../components/auth/AuthButton';
import AuthAlert from '../../../components/auth/AuthAlert';
import EmailCodeForm from '../../../components/auth/EmailCodeForm';
import PasswordStrengthMeter from '../../../components/auth/PasswordStrengthMeter';
import {
  getAuthErrorCode,
  getAuthErrorMessage,
  normalizeEmail,
  PASSWORD_MIN_LENGTH,
  validateEmail,
  validateNewPassword,
} from '../../../lib/auth';

type Step = 'details' | 'verify';

const INCOMPLETE_MESSAGE =
  "We couldn't finish creating your account. Go back and try again, or contact support if it keeps happening.";

const SignUp = () => {
  const { signUp } = useSignUp();
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [step, setStep] = useState<Step>('details');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [accountExists, setAccountExists] = useState(false);

  const emailError = submitted ? validateEmail(email) : null;
  const passwordError = submitted ? validateNewPassword(password) : null;

  const handleSignUp = async () => {
    if (submitting) return;
    setSubmitted(true);
    setFormError(null);
    setAccountExists(false);
    if (validateEmail(email) || validateNewPassword(password)) return;

    setSubmitting(true);
    try {
      const { error } = await signUp.password({
        emailAddress: normalizeEmail(email),
        password,
      });
      if (error) {
        setAccountExists(getAuthErrorCode(error) === 'form_identifier_exists');
        setFormError(getAuthErrorMessage(error));
        return;
      }

      const { error: sendError } = await signUp.verifications.sendEmailCode();
      if (sendError) {
        setFormError(getAuthErrorMessage(sendError));
        return;
      }

      setStep('verify');
    } catch (error) {
      setFormError(getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (code: string) => {
    try {
      const { error } = await signUp.verifications.verifyEmailCode({ code });
      if (error) return getAuthErrorMessage(error);
      if (signUp.status !== 'complete') return INCOMPLETE_MESSAGE;

      // Activating the session lets the root Stack.Protected guard move the
      // user into the app; no manual navigation is needed.
      let hasPendingTask = false;
      const { error: finalizeError } = await signUp.finalize({
        navigate: ({ session }) => {
          hasPendingTask = !!session?.currentTask;
        },
      });
      if (finalizeError) return getAuthErrorMessage(finalizeError);
      if (hasPendingTask) return INCOMPLETE_MESSAGE;
      return null;
    } catch (error) {
      return getAuthErrorMessage(error);
    }
  };

  const handleResend = async () => {
    try {
      const { error } = await signUp.verifications.sendEmailCode();
      return error ? getAuthErrorMessage(error) : null;
    } catch (error) {
      return getAuthErrorMessage(error);
    }
  };

  const handleChangeEmail = () => {
    setFormError(null);
    setSubmitted(false);
    setStep('details');
  };

  if (step === 'verify') {
    return (
      <AuthScreen
        title="Verify your email"
        subtitle={`Enter the 6-digit code we sent to ${normalizeEmail(email)} to activate your account.`}
      >
        <EmailCodeForm
          submitLabel="Verify and continue"
          backLabel="Use a different email"
          onVerify={handleVerify}
          onResend={handleResend}
          onBack={handleChangeEmail}
        />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen
      title="Create your account"
      subtitle="Track every subscription, catch renewals early, and stop paying for what you don't use."
      footer={
        <View className="auth-trust-row">
          <View className="auth-trust-dot" />
          <Text className="auth-trust-text">Takes less than a minute</Text>
        </View>
      }
    >
      <View className="auth-form">
        <AuthField
          label="Email"
          value={email}
          onChangeText={(value) => {
            setEmail(value);
            setFormError(null);
            setAccountExists(false);
          }}
          error={emailError}
          placeholder="you@example.com"
          keyboardType="email-address"
          autoCapitalize="none"
          autoComplete="email"
          textContentType="emailAddress"
          returnKeyType="next"
          submitBehavior="submit"
          onSubmitEditing={() => passwordRef.current?.focus()}
        />

        <AuthField
          ref={passwordRef}
          label="Password"
          value={password}
          onChangeText={(value) => {
            setPassword(value);
            setFormError(null);
          }}
          error={passwordError}
          hint={<PasswordStrengthMeter password={password} />}
          placeholder="Create a password"
          isPassword
          autoCapitalize="none"
          autoComplete="new-password"
          textContentType="newPassword"
          passwordRules={`minlength: ${PASSWORD_MIN_LENGTH};`}
          returnKeyType="go"
          onSubmitEditing={() => void handleSignUp()}
        />

        <AuthAlert message={formError} />

        {accountExists && (
          <Link href={{ pathname: '/sign-in', params: { email: email.trim() } }} replace asChild>
            <Pressable className="auth-secondary-button active:opacity-80" accessibilityRole="link">
              <Text className="auth-secondary-button-text">Sign in with this email</Text>
            </Pressable>
          </Link>
        )}

        <AuthButton label="Create account" onPress={() => void handleSignUp()} loading={submitting} />

        <Text className="auth-helper text-center text-xs">
          We&apos;ll email you a code to confirm it&apos;s really you.
        </Text>
      </View>

      <View className="auth-link-row">
        <Text className="auth-link-copy">Already have an account?</Text>
        <Link href="/sign-in" replace asChild>
          <Pressable accessibilityRole="link" hitSlop={8}>
            <Text className="auth-link">Sign in</Text>
          </Pressable>
        </Link>
      </View>
    </AuthScreen>
  );
};

export default SignUp;
