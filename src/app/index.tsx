import { Redirect } from 'expo-router';

// Make the Home tab the first screen when the app launches.
export default function IndexRoute() {
  return <Redirect href="/home" />;
}
