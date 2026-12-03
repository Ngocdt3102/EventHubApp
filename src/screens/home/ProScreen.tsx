import React, { useState } from 'react';
import { Linking, Text } from 'react-native';
import { useAuthSession } from '../../auth/AuthSession';
import { useAuthSubmit } from '../../auth/useAuthSubmit';
import AccountPage, { PageButton } from './AccountPage';

type Status = 'unpaid' | 'open' | 'active' | 'action_required';

export default function ProScreen() {
  const { request } = useAuthSession();
  const { busy, message, submit } = useAuthSubmit();
  const [status, setStatus] = useState<Status>();
  const action = (command: 'start' | 'status' | 'manage') => submit(async () => {
    const result = await request<{ status?: Status; url?: string }>('checkout/pro', { command });
    if (result.status) setStatus(result.status);
    if (command !== 'status' && result.url) await Linking.openURL(result.url);
  });
  return <AccountPage>
    <Text accessibilityRole="header" style={{ fontSize: 24, fontWeight: '700' }}>EventHub Pro</Text>
    <Text>Review the subscription price and billing terms at checkout, then return here to refresh your membership status.</Text>
    {status ? <Text accessibilityLiveRegion="polite">Membership status: {status.replace('_', ' ')}</Text> : null}
    {message ? <Text accessibilityRole="alert">{message}</Text> : null}
    {status === 'active' || status === 'action_required'
      ? <PageButton label="Manage subscription" disabled={busy} onPress={() => action('manage')} />
      : <PageButton label="View plan and subscribe" disabled={busy} onPress={() => action('start')} />}
    <PageButton label="Refresh membership status" disabled={busy} onPress={() => action('status')} />
  </AccountPage>;
}
