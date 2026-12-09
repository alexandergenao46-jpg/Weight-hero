import PressableButton from '@/components/ui/PressableButton';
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

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setErrorMessage('Please fill in all fields.');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    setLoading(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    // Successfully logged in, navigate into the app
    router.replace('/');
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Top Banner (Grey/Light Blue Header) */}
        <View style={styles.bannerContainer}>
          <View style={styles.bannerBorderLine} />
          <View style={styles.bannerBlueLine} />
        </View>

        <View style={styles.content}>
          {/* Title: Login */}
          <Text style={styles.mainTitle}>Login</Text>

          {/* The Green Container Box */}
          <View style={styles.greenCard}>
            {/* Email Input Field */}
            <View style={styles.inputShadow}>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="Email..."
                placeholderTextColor="#999"
                autoCapitalize="none"
                autoCorrect={false}
                keyboardType="email-address"
                autoComplete="email"
              />
            </View>

            {/* Password Input Field */}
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
                autoComplete="password"
                onSubmitEditing={handleLogin}
                returnKeyType="go"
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

            {errorMessage ? (
              <Text style={styles.errorText}>{errorMessage}</Text>
            ) : null}

            {/* Action Button */}
            <PressableButton 
              style={[styles.loginButton, loading && styles.buttonDisabled]} 
              onPress={handleLogin}
              disabled={loading}
            >
              <Text style={styles.loginButtonText}>
                {loading ? 'LOGGING IN...' : 'LOG IN'}
              </Text>
            </PressableButton>

            {/* Bottom links: Register & Forgot Password */}
            <View style={styles.footerLinksContainer}>
              <PressableButton onPress={() => router.push('/signup')}>
                <Text style={styles.footerLinkText}>Register</Text>
              </PressableButton>

             <PressableButton onPress={() => {
  console.log('Forgot password clicked!');
  router.push('/forgot-password');
}}>
  <Text style={styles.footerLinkText}>forgot password</Text>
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
  // --- Header/Banner Styles ---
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
  // --- Text Styles ---
  mainTitle: {
    fontSize: 50,
    fontWeight: '900',
    color: '#34A853',
    marginBottom: -45, // Much larger negative margin to pull it down into the box
    zIndex: 10,         // Keeps it layered cleanly on top
    textAlign: 'center',
  },
  // --- Main Green Card Styles ---
  greenCard: {
    width: '100%',
    maxWidth: 380,
    aspectRatio: 1.0,
    backgroundColor: '#BCF16E',
    borderRadius: 20,
    padding: 25,
    paddingTop: 30,
    gap: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 6,
    elevation: 4,
  },
  // --- Input Styles ---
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
  // --- Login Button Styles ---
  loginButton: {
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
  loginButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  // --- Bottom Links Styles ---
  footerLinksContainer: {
    width: '100%',
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 10,
    marginTop: 5,
  },
  footerLinkText: {
    fontSize: 15,
    fontWeight: '600',
    color: '#34A853',
  },
});