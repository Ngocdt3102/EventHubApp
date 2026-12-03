import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useNavigation, NavigationProp, ParamListBase } from '@react-navigation/native';
import { useAuthSession } from '../../auth/AuthSession';
import { useAuthSubmit } from '../../auth/useAuthSubmit';
import AccountPage from './AccountPage';

export default function BookmarksScreen() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { events, bookmarks, saveBookmark } = useAuthSession();
  const { busy, message, submit } = useAuthSubmit();
  const saved = events.filter(event => bookmarks.includes(event.id));
  return (
    <AccountPage>
      {message ? <Text accessibilityRole="alert">{message}</Text> : null}
      {saved.length ? saved.map(event => (
        <View key={event.id} style={{ paddingVertical: 12, gap: 8 }}>
          <Pressable accessibilityRole="button" onPress={() => navigation.navigate('EventDetails', { event })}>
            <Text>{event.title}</Text>
            <Text>{event.date} · {event.location}</Text>
          </Pressable>
          <Pressable accessibilityRole="button" disabled={busy} onPress={() => submit(() => saveBookmark(event.id, false))}>
            <Text>Remove bookmark</Text>
          </Pressable>
        </View>
      )) : <Text>Save events from Explore or event details to see them here.</Text>}
    </AccountPage>
  );
}
