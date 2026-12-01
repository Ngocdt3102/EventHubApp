import React, { useRef, useState } from 'react';
import {
  Pressable,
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

const CODE_LENGTH = 4;

const VerificationScreen = () => {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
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

  const isCodeComplete = code.every(Boolean);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.content}>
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
            <Feather name="mail" size={34} color={colors.primary} />
          </View>
          <View style={styles.illustrationBadge}>
            <Feather name="check" size={14} color={colors.white} />
          </View>
        </View>

        <Text style={styles.title}>Verification</Text>
        <Text style={styles.description}>
          We sent a verification code to your email.
        </Text>
        <Text style={styles.email}>ngoc@example.com</Text>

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
              maxLength={1}
              selectTextOnFocus
              style={[styles.codeInput, digit ? styles.codeInputFilled : null]}
              accessibilityLabel={`Verification digit ${index + 1}`}
            />
          ))}
        </View>

        <View style={styles.resendRow}>
          <Text style={styles.resendHint}>Didn&apos;t receive the code? </Text>
          <Pressable accessibilityRole="button">
            <Text style={styles.link}>Resend</Text>
          </Pressable>
        </View>

        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !isCodeComplete }}
          disabled={!isCodeComplete}
          style={({ pressed }) => [
            styles.verifyButton,
            !isCodeComplete && styles.verifyButtonDisabled,
            pressed && isCodeComplete ? styles.buttonPressed : null,
          ]}
        >
          <Text style={styles.verifyButtonText}>VERIFY</Text>
          <Feather name="arrow-right" size={18} color={colors.white} />
        </Pressable>

        <View style={styles.footer}>
          <Feather name="shield" size={15} color="#9999A5" />
          <Text style={styles.footerText}>Your information is secure</Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.white,
  },
  content: {
    flex: 1,
    paddingHorizontal: 28,
    paddingTop: 16,
    paddingBottom: 22,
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
    marginTop: 42,
    marginBottom: 24,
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
    backgroundColor: '#37C77F',
  },
  title: {
    color: colors.text,
    fontFamily: fontFamilies.bold,
    fontSize: 25,
    textAlign: 'center',
  },
  description: {
    marginTop: 9,
    color: '#858593',
    fontFamily: fontFamilies.regular,
    fontSize: 13,
    textAlign: 'center',
  },
  email: {
    marginTop: 5,
    color: colors.text,
    fontFamily: fontFamilies.medium,
    fontSize: 13,
    textAlign: 'center',
  },
  codeRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: 12,
    marginTop: 38,
  },
  codeInput: {
    flex: 1,
    height: 58,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: '#E8E8EF',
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
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
    marginTop: 30,
    borderRadius: 14,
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
  footer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 7,
    marginTop: 'auto',
    paddingTop: 28,
  },
  footerText: {
    color: '#9999A5',
    fontFamily: fontFamilies.regular,
    fontSize: 11,
  },
});

export default VerificationScreen;
