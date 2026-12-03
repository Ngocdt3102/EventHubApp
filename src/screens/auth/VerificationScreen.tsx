import React, { useEffect, useRef, useState } from 'react';
import {
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { NavigationProp, ParamListBase, RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Feather from 'react-native-vector-icons/Feather';
import { colors } from '../../constants/appColor';
import AuthBackdrop from './AuthBackdrop';
import { fontFamilies } from '../../constants/fontFamilies';

import { AuthChallenge, resendChallenge, verifyChallenge } from '../../auth/authApi';
import { useAuthSubmit } from '../../auth/useAuthSubmit';

type VerificationParams = { VerificationScreen: { challenge: AuthChallenge } };

const CODE_LENGTH = 4;

const VerificationScreen = () => {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { params } = useRoute<RouteProp<VerificationParams, 'VerificationScreen'>>();
  const [challenge, setChallenge] = useState(params.challenge);
  const [clock, setClock] = useState(Date.now);
  useEffect(() => {
    const timer = setInterval(() => setClock(Date.now()), 1000);
    return () => clearInterval(timer);
  }, []);
  const waitSeconds = Math.max(0, Math.ceil(((challenge.resendAt ?? 0) - clock) / 1000));
  const [newPassword, setNewPassword] = useState('');
  const [status, setStatus] = useState('');
  const { busy, message, submit } = useAuthSubmit();
  const [code, setCode] = useState(Array(CODE_LENGTH).fill(''));
  const inputRefs = useRef<TextInput[]>([]);

  const updateCode = (value: string, index: number) => {
    const digit = value.replace(/\D/g, '').slice(-1);
    setCode((currentCode) => {
      const nextCode = [...currentCode];
      nextCode[index] = digit;
      return nextCode;
    });

    if (digit && index < CODE_LENGTH - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleBackspace = (index: number) => {
    if (code[index] || index === 0) {
      return;
    }

    inputRefs.current[index - 1]?.focus();
  };

  const isReset = challenge.purpose === 'reset';
  const canVerify = code.every(Boolean) && (!isReset || newPassword.length >= 8);
  const verify = () => submit(async () => {
    await verifyChallenge(challenge, code.join(''), newPassword);
    navigation.reset({
      index: 0,
      routes: [{ name: 'LoginScreen', params: {
        status: isReset ? 'Password updated. Sign in with your new password.' : 'Email verified. You can sign in now.',
      } }],
    });
  });
  const resend = () => submit(async () => {
    setStatus('');
    setChallenge(await resendChallenge(challenge));
    setCode(Array(CODE_LENGTH).fill(''));
    setStatus('A new code was sent.');
    inputRefs.current[0]?.focus();
  });

  return (
    <SafeAreaView style={styles.safeArea}>
      <AuthBackdrop />
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Go back"
          onPress={() => navigation.goBack()}
          style={styles.backButton}
        >
          <Feather name="arrow-left" size={20} color={colors.text} />
        </Pressable>

        <Text style={styles.title}>Verification</Text>
        <Text style={styles.description}>
          We sent a verification code to your email.
        </Text>
        <Text style={styles.email}>{challenge.email}</Text>

        <View style={styles.codeRow}>
          {code.map((digit, index) => (
            <TextInput
              key={index}
              ref={(input) => {
                if (input) {
                  inputRefs.current[index] = input;
                }
              }}
              value={digit}
              onChangeText={(value) => updateCode(value, index)}
              onKeyPress={({ nativeEvent }) => {
                if (nativeEvent.key === 'Backspace') {
                  handleBackspace(index);
                }
              }}
              keyboardType="number-pad"
              placeholder="-"
              placeholderTextColor="#747688"
              maxLength={1}
              selectTextOnFocus
              style={[styles.codeInput, digit ? styles.codeInputFilled : null]}
              accessibilityLabel={`Verification digit ${index + 1}`}
            />
          ))}
        </View>

        <View style={styles.resendRow}>
          <Text style={styles.resendHint}>Didn&apos;t receive the code? </Text>
          <Pressable accessibilityRole="button" onPress={resend} disabled={busy || waitSeconds > 0}>
            <Text style={styles.link}>{waitSeconds > 0 ? `Resend in ${waitSeconds}s` : 'Resend'}</Text>
          </Pressable>
        </View>

        {isReset ? (
          <TextInput
            accessibilityLabel="New password"
            autoComplete="new-password"
            placeholder="New password (at least 8 characters)"
            secureTextEntry
            style={styles.newPassword}
            value={newPassword}
            onChangeText={setNewPassword}
          />
        ) : null}
        {message ? <Text accessibilityRole="alert" style={styles.formError}>{message}</Text> : null}
        {status ? <Text accessibilityLiveRegion="polite" style={styles.status}>{status}</Text> : null}
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !canVerify || busy, busy }}
          disabled={!canVerify || busy}
          onPress={verify}
          style={({ pressed }) => [
            styles.verifyButton,
            !canVerify && styles.verifyButtonDisabled,
            pressed && styles.buttonPressed,
          ]}
        >
          <Text style={styles.verifyButtonText}>{isReset ? 'RESET PASSWORD' : 'VERIFY'}</Text>
          <Feather name="arrow-right" size={18} color={colors.white} />
        </Pressable>

      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  formError: { color: '#A32030', marginTop: 12, fontSize: 14 },
  status: { color: colors.primary, marginTop: 12, fontSize: 14 },
  newPassword: {
    marginTop: 16,
    padding: 12,
    borderWidth: 1,
    borderRadius: 12,
    borderColor: colors.gray3,
    color: colors.text,
  },
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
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
    marginTop: 9,
    color: '#858593',
    fontFamily: fontFamilies.regular,
    fontSize: 13,
  },
  email: {
    marginTop: 5,
    color: colors.text,
    fontFamily: fontFamilies.medium,
    fontSize: 13,
  },
  codeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 26,
  },
  codeInput: {
    flex: 1,
    minWidth: 0,
    height: 58,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.gray3,
    backgroundColor: '#FFFFFF',
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 22,
    textAlign: 'center',
  },
  codeInputFilled: {
    borderColor: colors.primary,
    backgroundColor: '#F7F7FF',
  },
  resendRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 23,
  },
  resendHint: {
    color: '#858593',
    fontFamily: fontFamilies.regular,
    fontSize: 12,
  },
  link: {
    color: colors.primary,
    fontFamily: fontFamilies.medium,
    fontSize: 12,
  },
  verifyButton: {
    minHeight: 56,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 30,
    borderRadius: 12,
    backgroundColor: colors.primary,
  },
  verifyButtonDisabled: {
    backgroundColor: '#B8BDFB',
  },
  verifyButtonText: {
    color: colors.white,
    fontFamily: fontFamilies.bold,
    fontSize: 13,
    letterSpacing: 0.6,
  },
  buttonPressed: {
    opacity: 0.82,
  },
});

export default VerificationScreen;
