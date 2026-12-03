import React, { useState } from 'react';
import { Linking, Text } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useAuthSession } from '../../auth/AuthSession';
import { useAuthSubmit } from '../../auth/useAuthSubmit';
import AccountPage, { PageButton } from './AccountPage';

type Status = 'unpaid' | 'open' | 'paid' | 'free' | 'pending';

export default function CheckoutScreen() {
  const { params } = useRoute<RouteProp<{ Checkout: { eventId: string } }, 'Checkout'>>();
  const { request, events } = useAuthSession();
  const { busy, message, submit } = useAuthSubmit();
  const [status, setStatus] = useState<Status>();
  const event = events.find(item => item.id === params.eventId);
  const check = (start: boolean) => submit(async () => {
    const result = await request<{ status: Status; url?: string }>('checkout/ticket', { eventId: params.eventId, start });
    setStatus(result.status);
    if (start && result.status === 'open' && result.url) await Linking.openURL(result.url);
  });
  return <AccountPage>
    <Text accessibilityRole="header">{event?.title ?? 'Event ticket'}</Text>
    {event ? <Text>{event.price}</Text> : null}
    <Text>After completing checkout, return here and refresh the payment status.</Text>
    {status ? <Text accessibilityLiveRegion="polite">Payment status: {status}</Text> : null}
    {message ? <Text accessibilityRole="alert">{message}</Text> : null}
    {status !== 'paid' && status !== 'free' && status !== 'pending' ? <PageButton label="Continue to Stripe" disabled={busy} onPress={() => check(true)} /> : null}
    <PageButton label="Refresh payment status" disabled={busy} onPress={() => check(false)} />
  </AccountPage>;
}
