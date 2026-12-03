import { api, apiBaseUrl } from './authApi';

export function startSocialLogin(provider: 'google' | 'facebook', remember: boolean) {
  if (apiBaseUrl !== window.location.origin) {
    throw new Error('Social sign-in requires the app and API on the same origin.');
  }
  window.location.assign(apiBaseUrl + '/oauth/' + provider + '/start?remember=' + Number(remember));
  return null;
}

export async function finishSocialLogin() {
  const params = new URLSearchParams(window.location.hash.slice(1));
  const ticket = params.get('oauth');
  const error = params.get('oauth_error');
  if (!ticket && !error) return null;
  window.history.replaceState(null, '', window.location.pathname + window.location.search);
  if (error === 'unconfigured') throw new Error('Social sign-in is not configured on the server.');
  if (error) throw new Error('Social sign-in was not completed.');
  return api<{ accessToken: string; remember: boolean }>('oauth/exchange', { ticket });
}
