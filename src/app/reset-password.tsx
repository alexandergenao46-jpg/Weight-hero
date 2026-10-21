import { supabase } from '@/services/supabase';
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import {
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

export default function ResetPasswordScreen() {
  const params = useLocalSearchParams<{ email?: string }>();

  const [email, setEmail] = useState(params.email || '');
  const [token, setToken] = useState(''); // The code sent to email
  const [newPassword, setNewPassword] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const handleUpdatePassword = async () => {
    if (!email.trim() || !token.trim() || !newPassword) {
      setErrorMessage('Please fill in all fields.');
      return;
    }

    if (newPassword.length < 6) {
      setErrorMessage('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    // 1. Verify OTP code from email
    const { error: verifyError } = await supabase.auth.verifyOtp({
      email: email.trim(),
      token: token.trim(),
      type: 'recovery',
    });

    if (verifyError) {
      setLoading(false);
      setErrorMessage(verifyError.message);
      return;
    }

    // 2. Set new password in Supabase
    const { error: updateError } = await supabase.auth.updateUser({
      password: newPassword,
    });

    setLoading(false);

    if (updateError) {
      setErrorMessage(updateError.message);
      return;
    }

    // Password updated! Send back to login screen
    router.replace('/login');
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
          <Text style={styles.mainTitle}>Reset</Text>

          {/* Green Card Box */}
          <View style={styles.greenCard}>
            {/* Email Field */}
            <View style={styles.inputShadow}>
              <TextInput
                style={styles.input}
                value={email}
                onChangeText={setEmail}
                placeholder="Email..."
                placeholderTextColor="#999"
                autoCapitalize="none"
                keyboardType="email-address"
              />
            </View>

            {/* Code Field */}
            <View style={styles.inputShadow}>
              <TextInput
                style={styles.input}
                value={token}
                onChangeText={setToken}
                placeholder="Enter reset code..."
                placeholderTextColor="#999"
                keyboardType="number-pad"
              />
            </View>

            {/* New Password Field */}
            <View style={styles.inputShadow}>
              <TextInput
                style={styles.input}
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="New password..."
                placeholderTextColor="#999"
                secureTextEntry
                autoCapitalize="none"
              />
            </View>

            {errorMessage ? <Text style={styles.errorText}>{errorMessage}</Text> : null}

            <TouchableOpacity
              style={[styles.actionButton, loading && styles.buttonDisabled]}
              onPress={handleUpdatePassword}
              disabled={loading}
            >
              <Text style={styles.buttonText}>
                {loading ? 'SAVING...' : 'UPDATE PASSWORD'}
              </Text>
            </TouchableOpacity>

            <View style={styles.footerLinksContainer}>
              <TouchableOpacity onPress={() => router.push('/login')}>
                <Text style={styles.footerLinkText}>Back to Login</Text>
              </TouchableOpacity>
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