import { supabase } from '@/services/supabase';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';

import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import PressableButton from '@/components/ui/PressableButton';

export default function ResetPasswordScreen() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [errorMessage, setErrorMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const [checkingSession, setCheckingSession] = useState(true);
  const [recoveryReady, setRecoveryReady] = useState(false);

  useEffect(() => {
    const checkRecoverySession = async () => {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session) {
        setRecoveryReady(true);
      }

      setCheckingSession(false);
    };

    checkRecoverySession();

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY' && session) {
        setRecoveryReady(true);
        setCheckingSession(false);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  const handleUpdatePassword = async () => {
    if (!newPassword || !confirmPassword) {
      setErrorMessage('Please fill in both password fields.');
      return;
    }

    if (newPassword.length < 6) {
      setErrorMessage(
        'Password must be at least 6 characters.'
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage('Passwords do not match.');
      return;
    }

    setLoading(true);
    setErrorMessage('');

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    if (error) {
      setLoading(false);
      setErrorMessage(error.message);
      return;
    }

    // End the recovery session after changing password
    await supabase.auth.signOut();

    setLoading(false);

    router.replace('/login');
  };

  if (checkingSession) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />

        <Text style={styles.loadingText}>
          Verifying reset link...
        </Text>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={
        Platform.OS === 'ios' ? 'padding' : undefined
      }
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        {/* Top Banner */}
        <View style={styles.bannerContainer}>
          <View style={styles.bannerBorderLine} />
          <View style={styles.bannerBlueLine} />
        </View>

        <View style={styles.content}>
          <Text style={styles.mainTitle}>Reset</Text>

          <View style={styles.greenCard}>
            {recoveryReady ? (
              <>
                {/* New Password */}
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

                {/* Confirm Password */}
                <View style={styles.inputShadow}>
                  <TextInput
                    style={styles.input}
                    value={confirmPassword}
                    onChangeText={setConfirmPassword}
                    placeholder="Confirm password..."
                    placeholderTextColor="#999"
                    secureTextEntry
                    autoCapitalize="none"
                    onSubmitEditing={handleUpdatePassword}
                    returnKeyType="go"
                  />
                </View>

                {errorMessage ? (
                  <Text style={styles.errorText}>
                    {errorMessage}
                  </Text>
                ) : null}

                <PressableButton
                  style={[
                    styles.actionButton,
                    loading && styles.buttonDisabled,
                  ]}
                  onPress={handleUpdatePassword}
                  disabled={loading}
                >
                  <Text style={styles.buttonText}>
                    {loading
                      ? 'SAVING...'
                      : 'UPDATE PASSWORD'}
                  </Text>
                </PressableButton>
              </>
            ) : (
              <>
                <Text style={styles.errorText}>
                  This reset link is invalid or has expired.
                </Text>

                <PressableButton
                  style={styles.actionButton}
                  onPress={() => router.replace('/login')}
                >
                  <Text style={styles.buttonText}>
                    BACK TO LOGIN
                  </Text>
                </PressableButton>
              </>
            )}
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
    paddingTop: 50,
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

  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },

  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },
});