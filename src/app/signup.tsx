import { supabase } from '@/services/supabase';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import PressableButton from '@/components/ui/PressableButton';

export default function Signup() {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [showPassword, setShowPassword] = useState(false);   // <-- added to toggle password visibility
  const [showConfirm, setShowConfirm] = useState(false);     // <-- added to toggle confirm password visibility
  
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
      setErrorMessage('Password must contain at least 6 characters.');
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

    // Root Stack.Protected opens the app when signup creates a session.
    if (!data.session) {
      setMessage(
        'Account created. Check your email to confirm your account, then sign in.'
      );
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Top Banner */}
        <View style={styles.bannerContainer}>
          <View style={styles.bannerBorderLine} />
          <View style={styles.bannerBlueLine} />
        </View>

        <View style={styles.content}>
          {/* Main Title */}
          <Text style={styles.mainTitle}>Register</Text>

          {/* Green Card Box */}
          <View style={styles.greenCard}>
            <View style={styles.inputShadow}>
              <TextInput
                style={styles.input}
                value={username}
                onChangeText={setUsername}
                placeholder="Username..."
                placeholderTextColor="#999"
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.inputShadow}>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="Email..."
                placeholderTextColor="#999"
                keyboardType="email-address"
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="email"
              />
            </View>
            
                      <View style={styles.inputShadow}>
              <TextInput
                style={[styles.input, { paddingRight: 60 }]}
                value={password}
                onChangeText={setPassword}
                placeholder="Password..."
                placeholderTextColor="#999"
                secureTextEntry={!showPassword}
                autoCapitalize="none"
                autoCorrect={false}
                autoComplete="new-password"
              />
              <PressableButton
                onPress={() => setShowPassword((prev) => !prev)}
                style={{ position: 'absolute', right: 12, top: 0, bottom: 0, justifyContent: 'center' }}
              >
                <Text style={{ color: '#34A853', fontWeight: '600' }}>
                  {showPassword ? 'Hide' : 'Show'}
                </Text>
              </PressableButton>
            </View>
            

            <View style={styles.inputShadow}>
              <TextInput
                style={[styles.input, { paddingRight: 60 }]}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm Password..."
                placeholderTextColor="#999"
                secureTextEntry={!showConfirm}
                autoCapitalize="none"
                autoCorrect={false}
                onSubmitEditing={handleSignup}
                returnKeyType="go"
              />
              <PressableButton
                onPress={() => setShowConfirm((prev) => !prev)}
                style={{ position: 'absolute', right: 12, top: 0, bottom: 0, justifyContent: 'center' }}
              >
                <Text style={{ color: '#34A853', fontWeight: '600' }}>
                  {showConfirm ? 'Hide' : 'Show'}
                </Text>
              </PressableButton>
            </View>

            {errorMessage ? (
              <Text style={styles.errorText}>{errorMessage}</Text>
            ) : null}

            {message ? (
              <Text style={styles.successText}>{message}</Text>
            ) : null}

            <PressableButton
              onPress={handleSignup}
              disabled={loading}
              style={[styles.signupButton, loading && styles.buttonDisabled]}
            >
              <Text style={styles.signupButtonText}>
                {loading ? 'CREATING ACCOUNT...' : 'REGISTER'}
              </Text>
            </PressableButton>

            <View style={styles.footerLinksContainer}>
              <PressableButton onPress={() => router.push('/login')}>
                <Text style={styles.footerLinkText}>
                  Already have an account? Sign In
                </Text>
              </PressableButton>
            </View>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
  },
  content: {
    flex: 1,
    padding: 20,
    marginTop: -20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bannerContainer: {
    width: '100%',
    height: 120,
    backgroundColor: '#E5E9EC',
    borderBottomWidth: 1,
    borderColor: '#CCC',
  },
  bannerBorderLine: {
    width: '100%',
    height: 3,
    backgroundColor: '#CCC',
    marginTop: 40,
  },
  bannerBlueLine: {
    width: '100%',
    height: 15,
    backgroundColor: '#98CAF9',
    marginTop: 10,
  },
  mainTitle: {
    fontSize: 50,
    fontWeight: '900',
    color: '#34A853',
    marginBottom: -45,
    zIndex: 10,
    textAlign: 'center',
  },
  greenCard: {
    width: '100%',
    maxWidth: 380,
    backgroundColor: '#BCF16E',
    borderRadius: 20,
    padding: 25,
    paddingTop: 35,
    gap: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  inputShadow: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BBB',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 3,
    elevation: 3,
  },
  input: {
    width: '100%',
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#333333',
  },
  errorText: {
    color: '#D32F2F',
    fontSize: 14,
    textAlign: 'center',
    },
  successText: {
    color: '#155724',
    fontSize: 14,
    textAlign: 'center',
  },
  signupButton: {
    width: '100%',
    padding: 12,
    backgroundColor: '#1E293B',
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 5,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  signupButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  footerLinksContainer: {
    width: '100%',
    alignItems: 'center',
    marginTop: 5,
  },
  footerLinkText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#34A853',
  },
});