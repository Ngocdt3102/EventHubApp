import { Linking } from 'react-native';
import { api } from './authApi';

type SocialSession = { accessToken: string; remember: boolean };

export async function startSocialLogin(provider: 'google' | 'facebook', remember: boolean): Promise<SocialSession | null> {
  const { url, grant } = await api<{ url: string; grant: string }>('oauth/native/start', { provider, remember });
  const target = new URL(url);
  if (!(target.protocol === 'https:' || (target.protocol === 'http:' && ['127.0.0.1', 'localhost'].includes(target.hostname)))) {
    throw new Error('Social sign-in requires a secure browser URL.');
  }
  await Linking.openURL(url);
  const deadline = Date.now() + 5 * 60 * 1000;
  while (Date.now() < deadline) {
    const result = await api<SocialSession | { pending: true }>('oauth/native/poll', { grant });
    if ('accessToken' in result) return result;
    await new Promise<void>((resolve) => setTimeout(resolve, 3000));
  }
  throw new Error('Social sign-in expired. Try again.');
}

export async function finishSocialLogin(): Promise<SocialSession | null> {
  return null;
}
