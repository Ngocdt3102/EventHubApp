import React, { useState } from 'react';
import { Text } from 'react-native';
import { RouteProp, useRoute } from '@react-navigation/native';
import { useAuthSession } from '../../auth/AuthSession';
import { useAuthSubmit } from '../../auth/useAuthSubmit';
import AccountPage, { PageButton, PageInput } from './AccountPage';

export default function InviteFriendScreen() {
  const { params } = useRoute<RouteProp<{ InviteFriend: { eventId: string; title: string } }, 'InviteFriend'>>();
  const { request } = useAuthSession();
  const { busy, message, submit } = useAuthSubmit();
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  return <AccountPage>
    <Text accessibilityRole="header">Invite someone to {params.title}</Text>
    <PageInput label="Member email" value={email} onChangeText={value => { setEmail(value); setSent(false); }} />
    <Text>The invitation will appear in the member’s EventHub notifications.</Text>
    {message ? <Text accessibilityRole="alert">{message}</Text> : null}
    {sent ? <Text accessibilityLiveRegion="polite">Invitation sent.</Text> : null}
    <PageButton label="Send invitation" disabled={busy || !email.trim()} onPress={() => submit(async () => {
      await request('invitations', { email, eventId: params.eventId });
      setEmail('');
      setSent(true);
    })} />
  </AccountPage>;
}
