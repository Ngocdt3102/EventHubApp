import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput } from 'react-native';
import { NavigationProp, ParamListBase, useNavigation } from '@react-navigation/native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useAuthSession } from '../../auth/AuthSession';
import { useAuthSubmit } from '../../auth/useAuthSubmit';
import { colors } from '../../constants/appColor';
import { fontFamilies } from '../../constants/fontFamilies';

const fields = [
  { key: 'title', label: 'Event name', hint: 'International Art Fair' },
  { key: 'category', label: 'Category', hint: 'Art' },
  { key: 'localDate', label: 'Event date', hint: 'YYYY-MM-DD' },
  { key: 'location', label: 'Location', hint: 'Venue and city' },
  { key: 'price', label: 'Price in USD', hint: '0 for free' },
  { key: 'capacity', label: 'Number of places', hint: '100' },
  { key: 'description', label: 'Description', hint: 'Describe your event' },
  { key: 'image', label: 'Cover image URL (optional)', hint: 'https://' },
] as const;

export default function AddEventScreen() {
  const { createEvent } = useAuthSession();
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { busy, message, submit } = useAuthSubmit();
  const [form, setForm] = useState({
    title: '', category: '', localDate: '', location: '', price: '0', capacity: '', description: '', image: '',
  });
  const publish = () => submit(async () => {
    const event = await createEvent({ ...form, price: Number(form.price), capacity: Number(form.capacity) });
    setForm({ title: '', category: '', localDate: '', location: '', price: '0', capacity: '', description: '', image: '' });
    navigation.navigate('EventDetails', { event });
  });

  return (
    <SafeAreaView style={styles.container} edges={['top']}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <Text accessibilityRole="header" style={styles.heading}>Add event</Text>
        {fields.map(({ key, label, hint }) => (
          <React.Fragment key={key}>
            <Text style={styles.label}>{label}</Text>
            <TextInput
              accessibilityLabel={label}
              placeholder={hint}
              value={form[key]}
              onChangeText={(value) => setForm((current) => ({ ...current, [key]: value }))}
              style={[styles.input, key === 'description' && styles.multiline]}
              multiline={key === 'description'}
              keyboardType={key === 'price' || key === 'capacity' ? 'decimal-pad' : key === 'image' ? 'url' : 'default'}
            />
          </React.Fragment>
        ))}
        {message ? <Text accessibilityRole="alert" style={styles.error}>{message}</Text> : null}
        <Pressable accessibilityRole="button" onPress={publish} disabled={busy} style={styles.button}>
          <Text style={styles.buttonText}>{busy ? 'Publishing…' : 'Publish event'}</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.white },
  content: { width: '100%', maxWidth: 520, alignSelf: 'center', padding: 20 },
  heading: { fontFamily: fontFamilies.bold, fontSize: 26, color: colors.text, marginBottom: 15 },
  label: { color: colors.text, fontFamily: fontFamilies.medium, marginTop: 12, marginBottom: 5 },
  input: { minHeight: 46, paddingHorizontal: 12, borderWidth: 1, borderColor: colors.gray3, borderRadius: 12, color: colors.text },
  multiline: { minHeight: 80, paddingVertical: 10, textAlignVertical: 'top' },
  error: { color: '#A32030', marginTop: 12 },
  button: { backgroundColor: colors.primary, borderRadius: 12, alignItems: 'center', padding: 15, marginTop: 20, marginBottom: 10 },
  buttonText: { fontFamily: fontFamilies.bold, color: colors.white },
});
