import { Pressable, Text, TextInput, View } from 'react-native';
import { Link, useLocalSearchParams } from 'expo-router';
import { useSignIn } from '@clerk/expo';
import { useRef, useState, type ComponentRef } from 'react';
import AuthScreen from '../../../components/auth/AuthScreen';
import AuthField from '../../../components/auth/AuthField';
import AuthButton from '../../../components/auth/AuthButton';
import AuthAlert from '../../../components/auth/AuthAlert';
import EmailCodeForm from '../../../components/auth/EmailCodeForm';
import {
  getAuthErrorMessage,
  normalizeEmail,
  validateEmail,
  validateSignInPassword,
} from '../../../lib/auth';

type Step = 'credentials' | 'verify';

const UNSUPPORTED_STEP_MESSAGE =
  "Your account needs an extra verification step that isn't available in the app yet. Contact support for help.";

const SignIn = () => {
  const { signIn } = useSignIn();
  const params = useLocalSearchParams<{ email?: string }>();
  const passwordRef = useRef<ComponentRef<typeof TextInput>>(null);

  const [step, setStep] = useState<Step>('credentials');
  const [email, setEmail] = useState(params.email ?? '');
  const [password, setPassword] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const emailError = submitted ? validateEmail(email) : null;
  const passwordError = submitted ? validateSignInPassword(password) : null;

  // On success the session becomes active and the root Stack.Protected guard
  // moves the user into the app, so no manual navigation is needed here.
  const finalize = async (): Promise<string | null> => {
    let hasPendingTask = false;
    const { error } = await signIn.finalize({
      navigate: ({ session }) => {
        hasPendingTask = !!session?.currentTask;
      },
    });
    if (error) return getAuthErrorMessage(error);
    if (hasPendingTask) return UNSUPPORTED_STEP_MESSAGE;
    return null;
  };

  const handleSignIn = async () => {
    if (submitting) return;
    setSubmitted(true);
    setFormError(null);
    if (validateEmail(email) || validateSignInPassword(password)) return;

    setSubmitting(true);
    try {
      const { error } = await signIn.password({
        identifier: normalizeEmail(email),
        password,
      });
      if (error) {
        setFormError(getAuthErrorMessage(error));
        return;
      }

      if (signIn.status === 'complete') {
        setFormError(await finalize());
        return;
      }

      // New device or MFA: confirm it's really them with a code sent by email.
      if (signIn.status === 'needs_client_trust' || signIn.status === 'needs_second_factor') {
        const canUseEmailCode = signIn.supportedSecondFactors.some(
          (factor) => factor.strategy === 'email_code',
        );
        if (!canUseEmailCode) {
          setFormError(UNSUPPORTED_STEP_MESSAGE);
          return;
        }

        const { error: sendError } = await signIn.mfa.sendEmailCode();
        if (sendError) {
          setFormError(getAuthErrorMessage(sendError));
          return;
        }
        setStep('verify');
        return;
      }

      setFormError(UNSUPPORTED_STEP_MESSAGE);
    } catch (error) {
      setFormError(getAuthErrorMessage(error));
    } finally {
      setSubmitting(false);
    }
  };

  const handleVerify = async (code: string) => {
    try {
      const { error } = await signIn.mfa.verifyEmailCode({ code });
      if (error) return getAuthErrorMessage(error);
      if (signIn.status !== 'complete') return UNSUPPORTED_STEP_MESSAGE;
      return await finalize();
    } catch (error) {
      return getAuthErrorMessage(error);
    }
  };

  const handleResend = async () => {
    try {
      const { error } = await signIn.mfa.sendEmailCode();
      return error ? getAuthErrorMessage(error) : null;
    } catch (error) {
      return getAuthErrorMessage(error);
    }
  };

  const handleStartOver = () => {
    void signIn.reset();
    setPassword('');
    setSubmitted(false);
    setFormError(null);
    setStep('credentials');
  };

  if (step === 'verify') {
    return (
      <AuthScreen
        title="Confirm it's you"
        subtitle={`We sent a 6-digit code to ${normalizeEmail(email)}. Enter it to finish signing in.`}
      >
        <EmailCodeForm
          submitLabel="Verify and sign in"
          backLabel="Use a different account"
          onVerify={handleVerify}
          onResend={handleResend}
          onBack={handleStartOver}
        />
      </AuthScreen>
    );
  }

  return (
    <AuthScreen
      title="Welcome back"
      subtitle="Sign in to keep every renewal and charge in one place."
      footer={
        <View className="auth-trust-row">
          <View className="auth-trust-dot" />
          <Text className="auth-trust-text">Secured with encrypted sessions</Text>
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

        <View className="auth-field">
          <AuthField
            ref={passwordRef}
            label="Password"
            value={password}
            onChangeText={(value) => {
              setPassword(value);
              setFormError(null);
            }}
            error={passwordError}
            placeholder="Enter your password"
            isPassword
            autoCapitalize="none"
            autoComplete="current-password"
            textContentType="password"
            returnKeyType="go"
            onSubmitEditing={() => void handleSignIn()}
          />
          <Link
            href={{ pathname: '/forgot-password', params: email ? { email: email.trim() } : {} }}
            asChild
          >
            <Pressable className="self-end" accessibilityRole="link" hitSlop={8}>
              <Text className="auth-link">Forgot password?</Text>
            </Pressable>
          </Link>
        </View>

        <AuthAlert message={formError} />

        <AuthButton label="Sign in" onPress={() => void handleSignIn()} loading={submitting} />
      </View>

      <View className="auth-link-row">
        <Text className="auth-link-copy">New to Recurly?</Text>
        <Link href="/sign-up" replace asChild>
          <Pressable accessibilityRole="link" hitSlop={8}>
            <Text className="auth-link">Create an account</Text>
          </Pressable>
        </Link>
      </View>
    </AuthScreen>
  );
};

export default SignIn;
