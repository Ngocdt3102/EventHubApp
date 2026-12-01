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
import { fontFamilies } from '../../constants/fontFamilies';

const LoginScreen = () => {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.keyboardAvoid}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.logoMark}>
            <Feather name="calendar" size={27} color={colors.white} />
          </View>
          <Text style={styles.brand}>EventHub</Text>
          <Text style={styles.title}>Sign in</Text>
          <Text style={styles.subtitle}>
            Welcome back! Sign in to continue.
          </Text>

          <View style={styles.form}>
            <Text style={styles.label}>Email</Text>
            <View style={styles.inputContainer}>
              <Feather name="mail" size={18} color="#9B9BA8" />
              <TextInput
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
                placeholderTextColor="#A6A6B0"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="next"
                style={styles.input}
                accessibilityLabel="Email"
              />
            </View>

            <View style={styles.passwordLabelRow}>
              <Text style={styles.label}>Password</Text>
              <Pressable
                accessibilityRole="button"
                onPress={() => navigation.navigate('ResetPasswordScreen')}
              >
                <Text style={styles.link}>Forgot password?</Text>
              </Pressable>
            </View>
            <View style={styles.inputContainer}>
              <Feather name="lock" size={18} color="#9B9BA8" />
              <TextInput
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your password"
                placeholderTextColor="#A6A6B0"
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

            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.signInButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.signInText}>SIGN IN</Text>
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
              style={({ pressed }) => [
                styles.socialButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.googleIcon}>G</Text>
              <Text style={styles.socialText}>Continue with Google</Text>
            </Pressable>
            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.socialButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Feather name="facebook" size={18} color="#1877F2" />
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
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  keyboardAvoid: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    paddingHorizontal: 28,
    paddingTop: 32,
    paddingBottom: 28,
    alignItems: 'center',
  },
  logoMark: {
    width: 52,
    height: 52,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 17,
    backgroundColor: colors.primary,
    shadowColor: colors.primary,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.22,
    shadowRadius: 10,
    elevation: 4,
  },
  brand: {
    marginTop: 9,
    color: colors.primary,
    fontFamily: fontFamilies.bold,
    fontSize: 16,
  },
  title: {
    marginTop: 35,
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 27,
  },
  subtitle: {
    marginTop: 8,
    color: '#858593',
    fontFamily: fontFamilies.regular,
    fontSize: 13,
  },
  form: {
    width: '100%',
    marginTop: 32,
  },
  label: {
    color: colors.text,
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    marginBottom: 9,
  },
  inputContainer: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 15,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#E8E8EF',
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
  passwordLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  link: {
    color: colors.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 12,
  },
  signInButton: {
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 26,
    borderRadius: 14,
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
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#E8E8EF',
    backgroundColor: colors.white,
  },
  googleIcon: {
    color: '#4285F4',
    fontFamily: fontFamilies.bold,
    fontSize: 17,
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
