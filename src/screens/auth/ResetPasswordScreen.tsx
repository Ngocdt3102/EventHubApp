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

const ResetPasswordScreen = () => {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const [email, setEmail] = useState('');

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
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Go back"
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Feather name="arrow-left" size={20} color={colors.text} />
          </Pressable>

          <View style={styles.illustration}>
            <View style={styles.illustrationCircle}>
              <Feather name="key" size={34} color={colors.primary} />
            </View>
            <View style={styles.illustrationBadge}>
              <Feather name="refresh-cw" size={14} color={colors.white} />
            </View>
          </View>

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
                placeholderTextColor="#A6A6B0"
                keyboardType="email-address"
                autoCapitalize="none"
                autoComplete="email"
                textContentType="emailAddress"
                returnKeyType="done"
                style={styles.input}
                accessibilityLabel="Email"
              />
            </View>

            <Pressable
              accessibilityRole="button"
              style={({ pressed }) => [
                styles.resetButton,
                pressed && styles.buttonPressed,
              ]}
            >
              <Text style={styles.resetButtonText}>SEND CODE</Text>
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
    paddingTop: 16,
    paddingBottom: 26,
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 13,
    backgroundColor: '#F6F6FA',
  },
  illustration: {
    alignSelf: 'center',
    position: 'relative',
    marginTop: 48,
    marginBottom: 26,
  },
  illustrationCircle: {
    width: 100,
    height: 100,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 50,
    backgroundColor: '#EEF0FF',
  },
  illustrationBadge: {
    position: 'absolute',
    right: 0,
    bottom: 1,
    width: 30,
    height: 30,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 15,
    borderWidth: 3,
    borderColor: colors.white,
    backgroundColor: colors.primary,
  },
  title: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 25,
    textAlign: 'center',
  },
  description: {
    marginTop: 10,
    color: '#858593',
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    lineHeight: 20,
    textAlign: 'center',
  },
  form: {
    marginTop: 34,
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
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 24,
    borderRadius: 14,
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
    borderRadius: 13,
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
