import React, { useState } from 'react';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { useNavigation, NavigationProp, ParamListBase } from '@react-navigation/native';
import { useAuthSession } from '../../auth/AuthSession';
import { localDateKey } from '../../data/eventDates';
import { colors } from '../../constants/appColor';

export default function CalendarScreen() {
  const navigation = useNavigation<NavigationProp<ParamListBase>>();
  const { bookings, events, dataError } = useAuthSession();
  const [month, setMonth] = useState(() => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), 1);
  });
  const key = localDateKey(month).slice(0, 7);
  const scheduled = events.filter(event => event.localDate?.startsWith(key) &&
    bookings.some(booking => booking.eventId === event.id))
    .sort((a, b) => (a.localDate ?? '').localeCompare(b.localDate ?? ''));
  const move = (offset: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + offset, 1));

  return (
    <ScrollView style={{ backgroundColor: colors.white }} contentContainerStyle={{ padding: 20, gap: 16 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Pressable accessibilityRole="button" onPress={() => move(-1)}><Text>Previous month</Text></Pressable>
        <Text accessibilityRole="header">{month.toLocaleDateString(undefined, { month: 'long', year: 'numeric' })}</Text>
        <Pressable accessibilityRole="button" onPress={() => move(1)}><Text>Next month</Text></Pressable>
      </View>
      {dataError ? <Text accessibilityRole="alert">{dataError}</Text> : null}
      {scheduled.length ? scheduled.map(event => (
        <Pressable key={event.id} accessibilityRole="button" onPress={() => navigation.navigate('EventDetails', { event })}
          style={{ padding: 16, borderWidth: 1, borderColor: colors.gray3, borderRadius: 12 }}>
          <Text style={{ color: colors.primary }}>{event.localDate}</Text>
          <Text>{event.title}</Text>
          <Text>{event.location}</Text>
        </Pressable>
      )) : <Text>No reserved events this month.</Text>}
    </ScrollView>
  );
}
