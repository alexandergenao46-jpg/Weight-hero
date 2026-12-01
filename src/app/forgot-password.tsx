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

export default function ForgotPasswordScreen() {
  const [email, setEmail] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSendReset = async () => {
    if (!email.trim()) {
      setErrorMessage('Please enter your email address.');
      return;
    }

    setLoading(true);
    setErrorMessage('');
    setSuccessMessage('');

    const { error } = await supabase.auth.resetPasswordForEmail(
      email.trim(),
      {
        redirectTo: 'http://localhost:8081/reset-password',
      }
    );

    setLoading(false);

    if (error) {
      setErrorMessage(error.message);
      return;
    }

    setSuccessMessage(
      'Password reset link sent. Check your email and open the link to choose a new password.'
    );
  };

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.bannerContainer}>
          <View style={styles.bannerBorderLine} />
          <View style={styles.bannerBlueLine} />
        </View>

        <View style={styles.content}>
          <Text style={styles.mainTitle}>Forgot</Text>

          <View style={styles.greenCard}>
            <Text style={styles.instructions}>
              Enter your registered email address and we'll send you a password reset link.
            </Text>

            <View style={styles.inputShadow}>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="Email..."
                placeholderTextColor="#999"
                autoCapitalize="none"
                keyboardType="email-address"
                autoComplete="email"
              />
            </View>

            {errorMessage ? (
              <Text style={styles.errorText}>
                {errorMessage}
              </Text>
            ) : null}

            {successMessage ? (
              <Text style={styles.successText}>
                {successMessage}
              </Text>
            ) : null}

            <PressableButton
              style={[
                styles.actionButton,
                loading && styles.buttonDisabled,
              ]}
              onPress={handleSendReset}
              disabled={loading}
            >
              <Text style={styles.buttonText}>
                {loading ? 'SENDING...' : 'SEND RESET LINK'}
              </Text>
            </PressableButton>

            <View style={styles.footerLinksContainer}>
              <PressableButton
                onPress={() => router.replace('/login')}
              >
                <Text style={styles.footerLinkText}>
                  Back to Login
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
    elevation: 4,
  },

  instructions: {
    fontSize: 14,
    color: '#333333',
    textAlign: 'center',
    marginBottom: 5,
  },

  inputShadow: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BBB',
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

  actionButton: {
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

  buttonText: {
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