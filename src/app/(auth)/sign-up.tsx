import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Link } from 'expo-router';

const Signup = () => {
  return (
    <View style={styles.screen}>
      <Text style={styles.title}>Sign up</Text>
      <Link href="/" replace asChild>
        <Pressable style={styles.button} accessibilityRole="button">
          <Text style={styles.buttonText}>Go to Home</Text>
        </Pressable>
      </Link>
    </View>
  );
};

export default Signup;

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#fff9e3',
  },
  title: {
    color: '#081126',
    fontSize: 24,
    fontWeight: '700',
    marginBottom: 20,
  },
  button: {
    minHeight: 48,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#081126',
    paddingHorizontal: 20,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
});
