import React, { useEffect, useState } from 'react';
import { Switch, Text, View } from 'react-native';
import { useAuthSession } from '../../auth/AuthSession';
import { useAuthSubmit } from '../../auth/useAuthSubmit';
import AccountPage, { PageButton } from './AccountPage';

export default function SettingsScreen() {
  const { profile, request, setSession } = useAuthSession();
  const [enabled, setEnabled] = useState<boolean>();
  const [error, setError] = useState('');
  const { busy, message, submit } = useAuthSubmit();
  useEffect(() => {
    let active = true;
    request<{ notifications: boolean }>('settings').then(result => {
      if (active) setEnabled(result.notifications);
    }, reason => { if (active) setError(reason.message); });
    return () => { active = false; };
  }, [request]);
  const change = (notifications: boolean) => submit(async () => {
    await request('settings', { notifications });
    setEnabled(notifications);
  });
  return <AccountPage>
    <Text>{profile?.email}</Text>
    <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
      <Text>In-app notifications</Text>
      <Switch accessibilityLabel="In-app notifications" disabled={busy || enabled === undefined}
        value={enabled ?? true} onValueChange={change} />
    </View>
    {message || error ? <Text accessibilityRole="alert">{message || error}</Text> : null}
    <PageButton label="Sign out" disabled={busy} onPress={() => submit(() => setSession(null))} />
  </AccountPage>;
}
