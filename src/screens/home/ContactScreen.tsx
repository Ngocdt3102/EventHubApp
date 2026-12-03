import React, { useState } from 'react';
import { Text } from 'react-native';
import { useAuthSession } from '../../auth/AuthSession';
import { useAuthSubmit } from '../../auth/useAuthSubmit';
import AccountPage, { PageInput, PageButton } from './AccountPage';

export default function ContactScreen() {
  const { request } = useAuthSession();
  const { busy, message, submit } = useAuthSubmit();
  const [subject, setSubject] = useState('');
  const [body, setBody] = useState('');
  const [reference, setReference] = useState('');
  return <AccountPage>
    <PageInput label="Subject" value={subject} onChangeText={setSubject} />
    <PageInput label="Describe your issue" value={body} onChangeText={setBody} multiline />
    {message ? <Text accessibilityRole="alert">{message}</Text> : null}
    {reference ? <Text accessibilityLiveRegion="polite">Request received. Reference: {reference}</Text> : null}
    <PageButton label="Send request" disabled={busy || !subject.trim() || !body.trim()} onPress={() => submit(async () => {
      setReference('');
      const { id } = await request<{ id: string }>('support', { subject, body });
      setReference(id);
      setSubject('');
      setBody('');
    })} />
  </AccountPage>;
}
