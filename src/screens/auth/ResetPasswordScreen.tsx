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

const ResetPasswordScreen = () => {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const [email, setEmail] = useState('');

  const { busy, message, setMessage, submit } = useAuthSubmit();
  async function handleSubmit() {
    const address = email.trim();
    if (!isValidEmail(address)) {
      setMessage('Enter a valid email address.');
      return;
    }
    await submit(async () => {
      const challenge = await startChallenge('reset', address);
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

          <Text style={styles.title}>Reset password</Text>
          <Text style={styles.description}>
            Enter the email linked to your account and we&apos;ll help you reset
            your password.
          </Text>

          <View style={styles.form}>
            <Text style={styles.label}>Email</Text>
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
                returnKeyType="done"
                style={styles.input}
                accessibilityLabel="Email"
              />
            </View>

            {message ? <Text accessibilityRole="alert" style={styles.formError}>{message}</Text> : null}

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ busy }}
              disabled={busy}
              onPress={handleSubmit}
              style={({ pressed }) => [
                styles.resetButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.resetButtonText}>{busy ? 'PLEASE WAIT...' : 'SEND CODE'}</Text>
              <Feather name="arrow-right" size={18} color={colors.white} />
            </Pressable>
          </View>

          <View style={styles.helpBox}>
            <Feather name="info" size={16} color={colors.primary} />
            <Text style={styles.helpText}>
              Check your inbox and spam folder for the password reset email.
            </Text>
          </View>

          <View style={styles.footer}>
            <Text style={styles.footerPrompt}>Remembered your password? </Text>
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
  description: {
    marginTop: 10,
    color: '#858593',
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
  },
  form: {
    marginTop: 21,
  },
  label: {
    color: colors.text,
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    marginBottom: 9,
  },
  inputContainer: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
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
  resetButton: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
  },
  resetButtonText: {
    color: colors.white,
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    letterSpacing: 0.6,
  },
  buttonPressed: {
    opacity: 0.82,
  },
  helpBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginTop: 24,
    padding: 14,
    borderRadius: 12,
    backgroundColor: '#F3F4FF',
  },
  helpText: {
    flex: 1,
    color: '#707080',
    fontFamily: fontFamilies.regular,
    fontSize: 11,
    lineHeight: 17,
  },
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 'auto',
    paddingTop: 28,
  },
  footerPrompt: {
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

export default ResetPasswordScreen;
