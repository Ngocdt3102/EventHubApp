import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { useFocusEffect, useNavigation, NavigationProp, ParamListBase } from '@react-navigation/native';
import { useAuthSession } from '../../auth/AuthSession';
import { useAuthSubmit } from '../../auth/useAuthSubmit';
import AccountPage, { PageButton } from './AccountPage';

type Notice = { id: string; title: string; createdAt: number; type: 'message' | 'booking' | 'invite'; eventId?: string };

export default function NotificationScreen() {
  const { request, events } = useAuthSession();
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const [items, setItems] = useState<Notice[]>([]);
  const [loadError, setLoadError] = useState('');
  const { busy, message, submit } = useAuthSubmit();
  const refresh = useCallback(async () => {
    try {
      setItems((await request<{ notifications: Notice[] }>('notifications')).notifications);
      setLoadError('');
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : 'Could not load notifications.');
    }
  }, [request]);

  useFocusEffect(useCallback(() => { void refresh(); }, [refresh]));

  return <AccountPage>
    <PageButton label="Refresh notifications" onPress={refresh} disabled={busy} />
    {items.length ? <PageButton label="Clear all notifications" disabled={busy} onPress={() => submit(async () => {
      await request('notifications', { ids: items.map(item => item.id) });
      setItems([]);
    })} /> : <Text>No notifications.</Text>}
    {message || loadError ? <Text accessibilityRole="alert">{message || loadError}</Text> : null}
    {items.map(item => {
      const event = events.find(event => event.id === item.eventId);
      return <View key={item.id} style={{ gap: 8 }}>
        <Text style={{ fontWeight: '600' }}>{item.title}</Text>
        <Text>{new Date(item.createdAt).toLocaleString()}</Text>
        {item.type === 'message' ? <PageButton label="Open messages" onPress={() => navigation.navigate('Messages')} /> : null}
        {event ? <PageButton label="View event" onPress={() => navigation.navigate('EventDetails', { event })} /> : null}
      </View>;
    })}
  </AccountPage>;
}
