import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { useAuthSession } from '../../auth/AuthSession';
import { useAuthSubmit } from '../../auth/useAuthSubmit';
import AccountPage, { PageInput, PageButton } from './AccountPage';

type Message = { id: string; name: string; content: string; outgoing: boolean; sentAt: number };

export default function MessagesScreen() {
  const { request } = useAuthSession();
  const [email, setEmail] = useState('');
  const [content, setContent] = useState('');
  const [items, setItems] = useState<Message[]>([]);
  const [loadError, setLoadError] = useState('');
  const { busy, message, submit } = useAuthSubmit();
  const load = useCallback(async () => {
    try {
      setItems((await request<{ messages: Message[] }>('messages')).messages);
      setLoadError('');
    } catch (error) { setLoadError(error instanceof Error ? error.message : 'Could not load messages.'); }
  }, [request]);
  useFocusEffect(useCallback(() => { void load(); }, [load]));
  return <AccountPage>
    <PageInput label="Recipient email" value={email} onChangeText={setEmail} />
    <PageInput label="Message" value={content} onChangeText={setContent} multiline />
    <PageButton label="Send message" disabled={busy || !email.trim() || !content.trim()} onPress={() => submit(async () => {
      await request('messages', { email, content });
      setContent('');
      await load();
    })} />
    {message || loadError ? <Text accessibilityRole="alert">{message || loadError}</Text> : null}
    <PageButton label="Refresh inbox" onPress={load} disabled={busy} />
    {items.length ? items.map(item => <View key={item.id} style={{ gap: 6 }}>
      <Text style={{ fontWeight: '600' }}>{item.outgoing ? 'To' : 'From'} {item.name}</Text>
      <Text>{item.content}</Text>
      <Text>{new Date(item.sentAt).toLocaleString()}</Text>
    </View>) : <Text>No messages yet.</Text>}
  </AccountPage>;
}
