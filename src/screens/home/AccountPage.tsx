import React, { PropsWithChildren } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, Pressable } from 'react-native';
import { colors } from '../../constants/appColor';
import { fontFamilies } from '../../constants/fontFamilies';

export default function AccountPage({ children }: PropsWithChildren) {
  return <ScrollView style={styles.page} contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">{children}</ScrollView>;
}

export function PageInput({ label, value, onChangeText, multiline = false }: {
  label: string; value: string; onChangeText: (value: string) => void; multiline?: boolean;
}) {
  return <TextInput accessibilityLabel={label} placeholder={label} value={value} onChangeText={onChangeText}
    multiline={multiline} style={[styles.input, multiline && styles.multiline]} />;
}

export function PageButton({ label, onPress, disabled }: { label: string; onPress: () => void; disabled?: boolean }) {
  return <Pressable accessibilityRole="button" onPress={onPress} disabled={disabled} style={[styles.button, disabled && styles.disabled]}>
    <Text style={styles.label}>{label}</Text>
  </Pressable>;
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: colors.white },
  content: { padding: 20, gap: 16, width: '100%', maxWidth: 600, alignSelf: 'center' },
  input: { minHeight: 48, borderWidth: 1, borderColor: colors.gray3, borderRadius: 12, padding: 12, color: colors.text },
  multiline: { minHeight: 90, textAlignVertical: 'top' },
  button: { padding: 14, borderRadius: 12, alignItems: 'center', backgroundColor: colors.primary },
  disabled: { opacity: 0.5 },
  label: { color: colors.white, fontFamily: fontFamilies.medium },
});
