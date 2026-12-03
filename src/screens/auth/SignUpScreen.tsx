import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { NavigationProp, ParamListBase, useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import { colors } from '../../constants/appColor';
import AuthBackdrop from './AuthBackdrop';
import { fontFamilies } from '../../constants/fontFamilies';

import { isValidEmail, startChallenge } from '../../auth/authApi';
import { useAuthSubmit } from '../../auth/useAuthSubmit';

const SignUpScreen = () => {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [confirmedPassword, setConfirmedPassword] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const { busy, message, setMessage, submit } = useAuthSubmit();
  async function handleSubmit() {
    const address = email.trim();
    if (!name.trim() || !isValidEmail(address) || password.length < 8) {
      setMessage('Enter your name, a valid email address, and a password with at least 8 characters.');
      return;
    }
    if (password !== confirmedPassword) {
      setMessage('The passwords do not match.');
      return;
    }
    await submit(async () => {
      const challenge = await startChallenge('signup', address, { name: name.trim(), password });
      navigation.navigate('VerificationScreen', { challenge });
    });
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <AuthBackdrop />
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Feather name="arrow-left" size={20} color={colors.text} />
          </Pressable>

          <Text style={styles.title}>Sign up</Text>

          <View style={styles.form}>
            <Text style={styles.label}>Full name</Text>
            <View style={styles.inputContainer}>
              <Feather name="user" size={18} color="#9B9BA8" />
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Enter your full name"
                placeholderTextColor="#747688"
                autoComplete="name"
                textContentType="name"
                returnKeyType="next"
                style={styles.input}
                accessibilityLabel="Full name"
              />
            </View>

            <Text style={[styles.label, styles.spacedLabel]}>Email</Text>
            <View style={styles.inputContainer}>
              <Feather name="mail" size={18} color="#9B9BA8" />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
                placeholderTextColor="#747688"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                style={styles.input}
                accessibilityLabel="Email"
              />
            </View>

            <Text style={[styles.label, styles.spacedLabel]}>Password</Text>
            <View style={styles.inputContainer}>
              <Feather name="lock" size={18} color="#9B9BA8" />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Create a password"
                placeholderTextColor="#747688"
                secureTextEntry={!isPasswordVisible}
                autoComplete="new-password"
                textContentType="newPassword"
                returnKeyType="done"
                style={styles.input}
                accessibilityLabel="Password"
              />
              <Pressable
                accessibilityRole="button"
                accessibilityLabel={
                  isPasswordVisible ? 'Hide password' : 'Show password'
                }
                onPress={() => setIsPasswordVisible((visible) => !visible)}
                hitSlop={8}
              >
                <Feather
                  name={isPasswordVisible ? 'eye-off' : 'eye'}
                  size={18}
                  color="#9B9BA8"
                />
              </Pressable>
            </View>

            <Text style={styles.passwordHint}>
              Use at least 8 characters for your password.
            </Text>

            <Text style={styles.label}>Confirm password</Text>
            <View style={styles.inputContainer}>
              <Feather name="lock" size={18} color="#9B9BA8" />
              <TextInput
                accessibilityLabel="Confirm password"
                autoComplete="new-password"
                onChangeText={setConfirmedPassword}
                placeholder="Re-enter your password"
                placeholderTextColor="#747688"
                secureTextEntry={!isPasswordVisible}
                style={styles.input}
                value={confirmedPassword}
              />
            </View>

            {message ? <Text accessibilityRole="alert" style={styles.formError}>{message}</Text> : null}

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ busy }}
              disabled={busy}
              onPress={handleSubmit}
              style={({ pressed }) => [
                styles.createButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.createButtonText}>{busy ? 'PLEASE WAIT...' : 'CREATE ACCOUNT'}</Text>
              <Feather name="arrow-right" size={18} color={colors.white} />
            </Pressable>
          </View>

          <View style={styles.signInRow}>
            <Text style={styles.signInPrompt}>Already have an account? </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('LoginScreen')}
            >
              <Text style={styles.link}>Sign in</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  formError: { color: '#A32030', marginTop: 12, fontSize: 14 },
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  keyboardAvoid: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    width: '100%',
    maxWidth: 460,
    alignSelf: 'center',
    paddingHorizontal: 16,
    paddingTop: 30,
    paddingBottom: 24,
  },
  backButton: {
    alignSelf: 'flex-start',
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: 'transparent',
    marginBottom: 10,
  },
  title: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 24,
  },
  form: {
    width: '100%',
    marginTop: 21,
  },
  label: {
    color: colors.text,
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    marginBottom: 8,
  },
  spacedLabel: {
    marginTop: 16,
  },
  inputContainer: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gray3,
    backgroundColor: colors.white,
  },
  input: {
    flex: 1,
    minWidth: 0,
    paddingVertical: 0,
    paddingHorizontal: 11,
    color: colors.text,
    fontFamily: fontFamilies.regular,
    fontSize: 13,
  },
  passwordHint: {
    marginTop: 8,
    color: '#9999A5',
    fontFamily: fontFamilies.regular,
    fontSize: 11,
  },
  createButton: {
    minHeight: 53,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 22,
    borderRadius: 12,
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.18,
    shadowRadius: 8,
    elevation: 3,
  },
  createButtonText: {
    color: colors.white,
    fontFamily: fontFamilies.bold,
    fontSize: 12,
    letterSpacing: 0.5,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  signInRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 'auto',
    paddingTop: 26,
  },
  signInPrompt: {
    color: '#858593',
    fontFamily: fontFamilies.regular,
    fontSize: 12,
  },
  link: {
    color: colors.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 12,
  },
});

export default SignUpScreen;
