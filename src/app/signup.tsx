import { useState } from 'react';

import {
    KeyboardAvoidingView,
    Platform,
    Pressable,
    StyleSheet,
    Text,
    TextInput,
    View,
} from 'react-native';

import { router } from 'expo-router';

import { supabase } from '@/services/supabase';

export default function Signup() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] =
    useState('');

  const [errorMessage, setErrorMessage] = useState('');
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSignup = async () => {
    if (
      !username.trim() ||
      !email.trim() ||
      !password ||
      !confirmPassword
    ) {
      setErrorMessage('Please complete all fields.');
      return;
    }

    if (password !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    if (password.length < 6) {
      setErrorMessage(
        'Password must contain at least 6 characters.'
      );
      return;
    }

    setLoading(true);
    setErrorMessage('');
    setMessage('');

    const { data, error } = await supabase.auth.signUp({
      email: email.trim(),
      password,
      options: {
        data: {
          username: username.trim(),
        },
      },
    });

    setLoading(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    if (data.session) {
      // Email confirmation is disabled.
      router.replace('/');
    } else {
      // Email confirmation is enabled.
      setMessage(
        'Account created. Check your email to confirm your account, then sign in.'
      );
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === 'ios' ? 'padding' : undefined
      }
    >
      <View style={styles.content}>
        <Text style={styles.title}>Create Account</Text>

        <Text style={styles.subtitle}>
          Join Weight Hero
        </Text>

        <View style={styles.form}>
          <View>
            <Text style={styles.label}>Username:</Text>

            <TextInput
              style={styles.input}
              value={username}
              onChangeText={setUsername}
              placeholder="Enter a username"
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          <View>
            <Text style={styles.label}>Email:</Text>

            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              autoComplete="email"
            />
          </View>

          <View>
            <Text style={styles.label}>Password:</Text>

            <TextInput
              style={styles.input}
              value={password}
              onChangeText={setPassword}
              placeholder="Enter a password"
              secureTextEntry
              autoCapitalize="none"
              autoComplete="new-password"
            />
          </View>

          <View>
            <Text style={styles.label}>
              Confirm Password:
            </Text>

            <TextInput
              style={styles.input}
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Enter password again"
              secureTextEntry
              autoCapitalize="none"
              onSubmitEditing={handleSignup}
              returnKeyType="go"
            />
          </View>

          {errorMessage ? (
            <Text style={styles.errorText}>
              {errorMessage}
            </Text>
          ) : null}

          {message ? (
            <Text style={styles.successText}>
              {message}
            </Text>
          ) : null}

          <Pressable
            onPress={handleSignup}
            disabled={loading}
            style={({ pressed }) => [
              styles.button,
              pressed && styles.buttonPressed,
              loading && styles.buttonDisabled,
            ]}
          >
            <Text style={styles.buttonText}>
              {loading
                ? 'Creating Account...'
                : 'Create Account'}
            </Text>
          </Pressable>

          <Pressable
            onPress={() => router.push('/login')}
          >
            <Text style={styles.link}>
              Already have an account? Sign In
            </Text>
          </Pressable>
        </View>
      </View>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#fff',
    justifyContent: 'center',
  },

  content: {
    padding: 40,
    width: '100%',
    maxWidth: 400,
    alignSelf: 'center',
  },

  title: {
    fontSize: 28,
    fontWeight: '700',
    marginBottom: 5,
  },

  subtitle: {
    fontSize: 16,
    marginBottom: 20,
  },

  form: {
    gap: 15,
  },

  label: {
    marginBottom: 5,
    fontWeight: '500',
  },

  input: {
    width: '100%',
    padding: 10,
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 4,
  },

  errorText: {
    color: '#b00020',
  },

  successText: {
    color: '#155724',
  },

  button: {
    padding: 12,
    backgroundColor: '#007bff',
    borderRadius: 4,
    alignItems: 'center',
  },

  buttonPressed: {
    opacity: 0.8,
  },

  buttonDisabled: {
    opacity: 0.6,
  },

  buttonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },

  link: {
    color: '#007bff',
    textAlign: 'center',
    marginTop: 5,
  },
});