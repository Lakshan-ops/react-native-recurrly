import { Redirect } from 'expo-router';
import { useAuth } from '@clerk/expo';

// Entry route: send signed-in users to Home and everyone else to sign in.
export default function IndexRoute() {
  const { isSignedIn } = useAuth();
  return <Redirect href={isSignedIn ? '/home' : '/sign-in'} />;
}
