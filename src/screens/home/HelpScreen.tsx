import React, { useState } from 'react';
import { Text, Pressable, View } from 'react-native';
import AccountPage from './AccountPage';

const faqs = [
  ['How do I reserve a ticket?', 'Open an event and select Reserve ticket. Your reservation appears in Events and Calendar.'],
  ['How do I publish an event?', 'Open Add, enter the event details and available places, then select Publish event.'],
  ['Where are my saved events?', 'Select the bookmark icon on an event, then open Bookmark from the menu.'],
  ['What if I cannot sign in?', 'Select Forgot password on the sign-in screen and use the code sent to your email.'],
] as const;

export default function HelpScreen() {
  const [expanded, setExpanded] = useState<number | null>(null);
  return <AccountPage>{faqs.map(([question, answer], index) => (
    <View key={question} style={{ gap: 8 }}>
      <Pressable accessibilityRole="button" accessibilityState={{ expanded: expanded === index }}
        onPress={() => setExpanded(expanded === index ? null : index)}>
        <Text style={{ fontWeight: '600', paddingVertical: 10 }}>{question}</Text>
      </Pressable>
      {expanded === index ? <Text>{answer}</Text> : null}
    </View>
  ))}</AccountPage>;
}
