import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Switch,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { NavigationProp, ParamListBase, RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { SvgXml } from 'react-native-svg';
import { facebookLogo, googleLogo } from '../../assets/socialLogos';
import Feather from 'react-native-vector-icons/Feather';
import { colors } from '../../constants/appColor';
import AuthBackdrop from './AuthBackdrop';
import { fontFamilies } from '../../constants/fontFamilies';

import { isValidEmail, signIn } from '../../auth/authApi';
import { startSocialLogin } from '../../auth/socialLogin';
import { useAuthSession } from '../../auth/AuthSession';
import { useAuthSubmit } from '../../auth/useAuthSubmit';

const LoginScreen = () => {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { params } = useRoute<RouteProp<{ LoginScreen: { status?: string } | undefined }, 'LoginScreen'>>();
  const [email, setEmail] = useState('');
  const [remember, setRemember] = useState(true);
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const { setSession, socialError } = useAuthSession();
  const { busy, message, setMessage, submit } = useAuthSubmit();
  const socialLogin = (provider: 'google' | 'facebook') => submit(async () => {
    const result = await startSocialLogin(provider, remember);
    if (result) await setSession(result.accessToken, result.remember);
  });
  async function handleSubmit() {
    const address = email.trim();
    if (!isValidEmail(address) || !password) {
      setMessage('Enter a valid email address and your password.');
      return;
    }
    await submit(async () => setSession(await signIn(address, password), remember));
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
          <Image
            accessibilityLabel="EventHub"
            source={require('../../assets/images/text-logo.png')}
            resizeMode="contain"
            style={styles.logo}
          />
          <Text accessibilityRole="header" style={styles.title}>Sign in</Text>

          {params?.status ? <Text accessibilityLiveRegion="polite" style={styles.status}>{params.status}</Text> : null}
          <View style={styles.form}>
            <View style={styles.inputContainer}>
              <Feather name="mail" size={18} color="#9B9BA8" />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Email"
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

            <View style={styles.inputContainer}>
              <Feather name="lock" size={18} color="#9B9BA8" />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Password"
                placeholderTextColor="#747688"
                secureTextEntry={!isPasswordVisible}
                autoComplete="password"
                textContentType="password"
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

            <View style={styles.options}>
              <View style={styles.remember}>
                <Switch
                  accessibilityLabel="Remember me"
                  onValueChange={setRemember}
                  trackColor={{ true: colors.primary }}
                  thumbColor={colors.white}
                  {...Platform.select({ web: { activeThumbColor: colors.white } })}
                  value={remember}
                />
                <Text style={styles.rememberLabel}>Remember me</Text>
              </View>
              <Pressable accessibilityRole="button" onPress={() => navigation.navigate('ResetPasswordScreen')}>
                <Text style={styles.link}>Forgot password?</Text>
              </Pressable>
            </View>

            {message || socialError ? <Text accessibilityRole="alert" style={styles.formError}>{message || socialError}</Text> : null}

            <Pressable
              accessibilityRole="button"
              accessibilityState={{ busy }}
              disabled={busy}
              onPress={handleSubmit}
              style={({ pressed }) => [
                styles.signInButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.signInText}>{busy ? 'PLEASE WAIT...' : 'SIGN IN'}</Text>
              <Feather name="arrow-right" size={18} color={colors.white} />
            </Pressable>
          </View>

          <View style={styles.separator}>
            <View style={styles.separatorLine} />
            <Text style={styles.separatorText}>OR</Text>
            <View style={styles.separatorLine} />
          </View>

          <View style={styles.socialButtons}>
            <Pressable
              accessibilityRole="button"
              onPress={() => socialLogin('google')}
              disabled={busy}
              style={({ pressed }) => [
                styles.socialButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <SvgXml xml={googleLogo} width={20} height={20} />
              <Text style={styles.socialText}>Continue with Google</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => socialLogin('facebook')}
              disabled={busy}
              style={({ pressed }) => [
                styles.socialButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <SvgXml xml={facebookLogo} width={20} height={20} />
              <Text style={styles.socialText}>Continue with Facebook</Text>
            </Pressable>
          </View>

          <View style={styles.signUpRow}>
            <Text style={styles.signUpPrompt}>Don&apos;t have an account? </Text>
            <Pressable
              accessibilityRole="button"
              onPress={() => navigation.navigate('SignUpScreen')}
            >
              <Text style={styles.link}>Sign up</Text>
            </Pressable>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  status: { color: colors.primary, marginTop: 12, textAlign: 'center' },
  logo: { width: 162, height: 114, alignSelf: 'center', marginTop: 62, marginBottom: 35 },
  options: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  remember: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  rememberLabel: { fontFamily: fontFamilies.regular, fontSize: 14, color: colors.text },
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
  title: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 24,
  },
  form: {
    width: '100%',
    marginTop: 21,
  },
  inputContainer: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    marginBottom: 19,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gray3,
    backgroundColor: '#FFFFFF',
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
  link: {
    color: colors.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 12,
  },
  signInButton: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 26,
    borderRadius: 12,
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 5 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 3,
  },
  signInText: {
    color: colors.white,
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    letterSpacing: 0.7,
  },
  buttonPressed: {
    opacity: 0.8,
  },
  separator: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 14,
    marginTop: 27,
  },
  separatorLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#ECECF1',
  },
  separatorText: {
    color: '#9999A5',
    fontFamily: fontFamilies.medium,
    fontSize: 11,
  },
  socialButtons: {
    width: '100%',
    gap: 12,
    marginTop: 22,
  },
  socialButton: {
    minHeight: 52,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 11,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gray3,
    backgroundColor: colors.white,
  },
  socialText: {
    color: colors.text,
    fontFamily: fontFamilies.medium,
    fontSize: 12,
  },
  signUpRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 'auto',
    paddingTop: 28,
  },
  signUpPrompt: {
    color: '#858593',
    fontFamily: fontFamilies.regular,
    fontSize: 12,
  },
});

export default LoginScreen;
