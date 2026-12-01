import { useAppStyles } from '@/hooks/use-app-styles';
import { usePreferences, type WeightUnit, type AppTheme } from '@/contexts/PreferencesContext';
import { useActiveWorkout } from '@/contexts/ActiveWorkoutContext';
import { supabase } from '@/services/supabase';
import Constants from 'expo-constants';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import PressableButton from '@/components/ui/PressableButton';


export default function SettingsScreen() {
  const styles = useAppStyles(baseStyles);
  const [email, setEmail] = useState('');
  const { unit, theme, savePreferences } = usePreferences();
  const { active } = useActiveWorkout();
  const [savingPreference, setSavingPreference] = useState(false);
  const [preferenceError, setPreferenceError] = useState('');

  const [username, setUsername] = useState('');
  const [savingUsername, setSavingUsername] = useState(false);
  const [usernameError, setUsernameError] = useState('');
  const [usernameSuccess, setUsernameSuccess] = useState('');

  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [savingPassword, setSavingPassword] = useState(false);
  const [passwordError, setPasswordError] = useState('');
  const [passwordSuccess, setPasswordSuccess] = useState('');

  const appVersion = Constants.expoConfig?.version ?? '1.0.0';

  useEffect(() => {
    const loadUser = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (user?.email) {
        setEmail(user.email);
      }

      if (user) {
        const { data, error } = await supabase.from('profiles').select('username').eq('user_id', user.id).single();
        if (error) setUsernameError(error.message);
        else setUsername(data.username ?? '');
      }
    };

    void loadUser();
  }, []);

  const changePreference = async (changes: { weight_unit?: WeightUnit; app_theme?: AppTheme }) => {
    if (savingPreference || (changes.weight_unit && active)) return;
    setSavingPreference(true);
    setPreferenceError('');
    try { await savePreferences(changes); }
    catch (error) { setPreferenceError(error instanceof Error ? error.message : String(error)); }
    finally { setSavingPreference(false); }
  };
  const chooseUnit = (next: WeightUnit) => changePreference({ weight_unit: next });
  const handleSaveUsername = async () => {
    setUsernameError('');
    setUsernameSuccess('');

    const trimmed = username.trim();

    if (!trimmed) {
      setUsernameError('Username cannot be empty.');
      return;
    }

    setSavingUsername(true);

    try {
      const { data: { user }, error: authError } = await supabase.auth.getUser();
      if (authError) throw authError;
      if (!user) throw new Error('Please sign in again.');
      const { error } = await supabase.from('profiles').update({ username: trimmed }).eq('user_id', user.id).select('user_id').single();
      if (error) throw error;
    } catch (error) {
      setUsernameError(error instanceof Error ? error.message : (error as {message?: string})?.message ?? 'Could not update username.');
      return;
    } finally { setSavingUsername(false); }

    setUsername(trimmed);
    setUsernameSuccess('Username updated.');
  };

  const handleChangePassword = async () => {
    setPasswordError('');
    setPasswordSuccess('');

    if (!newPassword || !confirmPassword) {
      setPasswordError('Please fill in both fields.');
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordError('Passwords do not match.');
      return;
    }

    if (newPassword.length < 6) {
      setPasswordError('Password must contain at least 6 characters.');
      return;
    }

    setSavingPassword(true);

    const { error } = await supabase.auth.updateUser({
      password: newPassword,
    });

    setSavingPassword(false);

    if (error) {
      setPasswordError(error.message);
      return;
    }

    setNewPassword('');
    setConfirmPassword('');
    setPasswordSuccess('Password updated.');
  };

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <PressableButton onPress={() => router.replace('/(tabs)/Profile')}>
        <Text style={styles.back}>← Back</Text>
      </PressableButton>

      <Text style={styles.title}>Settings</Text>

      <Text style={styles.sectionLabel}>ACCOUNT</Text>
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Logged in as</Text>
        <Text style={styles.cardValue}>{email || 'No email found'}</Text>
      </View>

      <Text style={styles.sectionLabel}>USERNAME</Text>
      <View style={styles.card}>
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            value={username}
            onChangeText={setUsername}
            placeholder="Username..."
            placeholderTextColor="#999"
            autoCapitalize="none"
            autoCorrect={false}
            onSubmitEditing={handleSaveUsername}
            returnKeyType="go"
          />
        </View>

        {usernameError ? (
          <Text style={styles.errorText}>{usernameError}</Text>
        ) : null}

        {usernameSuccess ? (
          <Text style={styles.successText}>{usernameSuccess}</Text>
        ) : null}

        <PressableButton
          onPress={handleSaveUsername}
          disabled={savingUsername}
          style={[
            styles.saveButton,
            savingUsername && styles.saveButtonDisabled,
          ]}
        >
          <Text style={styles.saveButtonText}>
            {savingUsername ? 'SAVING...' : 'SAVE USERNAME'}
          </Text>
        </PressableButton>
      </View>

      <Text style={styles.sectionLabel}>CHANGE PASSWORD</Text>
      <View style={styles.card}>
        <View style={styles.inputWrapper}>
          <TextInput
            style={[styles.input, { paddingRight: 60 }]}
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="New password..."
            placeholderTextColor="#999"
            secureTextEntry={!showNew}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="new-password"
          />
          <PressableButton
            onPress={() => setShowNew((prev) => !prev)}
            style={styles.showButton}
          >
            <Text style={styles.showText}>{showNew ? 'Hide' : 'Show'}</Text>
          </PressableButton>
        </View>

        <View style={styles.inputWrapper}>
          <TextInput
            style={[styles.input, { paddingRight: 60 }]}
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Confirm new password..."
            placeholderTextColor="#999"
            secureTextEntry={!showConfirm}
            autoCapitalize="none"
            autoCorrect={false}
            onSubmitEditing={handleChangePassword}
            returnKeyType="go"
          />
          <PressableButton
            onPress={() => setShowConfirm((prev) => !prev)}
            style={styles.showButton}
          >
            <Text style={styles.showText}>
              {showConfirm ? 'Hide' : 'Show'}
            </Text>
          </PressableButton>
        </View>

        {passwordError ? (
          <Text style={styles.errorText}>{passwordError}</Text>
        ) : null}

        {passwordSuccess ? (
          <Text style={styles.successText}>{passwordSuccess}</Text>
        ) : null}

        <PressableButton
          onPress={handleChangePassword}
          disabled={savingPassword}
          style={[
            styles.saveButton,
            savingPassword && styles.saveButtonDisabled,
          ]}
        >
          <Text style={styles.saveButtonText}>
            {savingPassword ? 'SAVING...' : 'UPDATE PASSWORD'}
          </Text>
        </PressableButton>
      </View>

      <Text style={styles.sectionLabel}>PREFERENCES</Text>
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Weight units</Text>
        <View style={styles.unitRow}>
          {(['lbs', 'kg'] as WeightUnit[]).map((option) => (
            <PressableButton
              key={option}
              disabled={active || savingPreference}
              onPress={() => chooseUnit(option)}
              style={[
                styles.unitButton,
                unit === option && styles.unitButtonActive,
                unit === option && theme === 'light' && { backgroundColor: '#426B0B' },
              ]}
            >
              <Text
                style={[
                  styles.unitText,
                  unit === option && styles.unitTextActive,
                  unit === option && theme === 'light' && { color: '#FFFFFF' },
                ]}
              >
                {option}
              </Text>
            </PressableButton>
          ))}
        </View>
      </View>

      {active ? <Text style={styles.sectionLabel}>Finish your active workout before changing units.</Text> : null}
      <View style={styles.card}>
        <Text style={styles.cardLabel}>Appearance</Text>
        <View style={styles.unitRow}>
          {(['light', 'dark'] as AppTheme[]).map(option => (
            <PressableButton key={option} disabled={savingPreference} onPress={() => changePreference({ app_theme: option })}
              style={[styles.unitButton, theme === option && styles.unitButtonActive, theme === option && theme === 'light' && { backgroundColor: '#426B0B' }]}>
              <Text style={[styles.unitText, theme === option && styles.unitTextActive, theme === option && theme === 'light' && { color: '#FFFFFF' }]}>{option === 'light' ? 'Light' : 'Dark'}</Text>
            </PressableButton>
          ))}
        </View>
        {preferenceError ? <Text style={styles.errorText}>{preferenceError}</Text> : null}
      </View>
      <Text style={styles.sectionLabel}>ABOUT</Text>
      <View style={styles.card}>
        <Text style={styles.cardLabel}>App version</Text>
        <Text style={styles.cardValue}>{appVersion}</Text>
      </View>
    </ScrollView>
  );
}

const baseStyles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#282828',
  },
  content: {
    padding: 25,
    paddingTop: 50,
    paddingBottom: 60,
  },
  back: {
    color: '#BCF16E',
    fontSize: 16,
    marginBottom: 20,
  },
  title: {
    fontSize: 36,
    fontWeight: '900',
    color: '#BCF16E',
    marginBottom: 25,
  },
  sectionLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#9ca3af',
    marginBottom: 8,
    marginTop: 10,
  },
  card: {
    backgroundColor: '#BCF16E',
    padding: 22,
    borderRadius: 16,
    marginBottom: 20,
  },
  cardLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: '#555555',
    marginBottom: 5,
  },
  cardValue: {
    fontSize: 18,
    fontWeight: '800',
    color: '#4f7911',
  },
  inputWrapper: {
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#BBB',
    marginBottom: 12,
  },
  input: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    fontSize: 16,
    color: '#333333',
  },
  showButton: {
    position: 'absolute',
    right: 12,
    top: 0,
    bottom: 0,
    justifyContent: 'center',
  },
  showText: {
    color: '#34A853',
    fontWeight: '600',
  },
  errorText: {
    color: '#D32F2F',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 12,
  },
  successText: {
    color: '#155724',
    fontSize: 14,
    fontWeight: '700',
    marginBottom: 12,
  },
  saveButton: {
    backgroundColor: '#1E293B',
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
  },
  saveButtonDisabled: {
    opacity: 0.6,
  },
  saveButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '700',
  },
  unitRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  unitButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: '#BBB',
  },
  unitButtonActive: {
    backgroundColor: '#1E293B',
    borderColor: '#4f7911',
  },
  unitText: {
    fontSize: 16,
    fontWeight: '800',
    color: '#333333',
  },
  unitTextActive: {
    color: '#FFFFFF',
  },
});