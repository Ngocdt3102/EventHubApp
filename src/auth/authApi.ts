export type AuthChallenge = {
  challengeId: string;
  email: string;
  purpose: 'signup' | 'reset';
  resendAt?: number;
};

const usesReferenceLogin = process.env.EXPO_PUBLIC_AUTH_API_PROTOCOL === 'reference';

function requireChallengeSupport() {
  if (usesReferenceLogin) {
    throw new Error('Registration and password reset require a server that verifies one-time codes.');
  }
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export const apiBaseUrl = process.env.EXPO_PUBLIC_AUTH_API_URL?.trim().replace(/\/+$/, '');

export async function api<T = Record<string, unknown>>(path: string, body?: object, token?: string | null): Promise<T> {
  if (!apiBaseUrl) throw new Error('Authentication service is currently unavailable.');

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(apiBaseUrl + '/' + path, {
      method: body ? 'POST' : 'GET',
      headers: {
        Accept: 'application/json',
        ...(body ? { 'Content-Type': 'application/json' } : {}),
        ...(token ? { Authorization: 'Bearer ' + token } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });
    if (response.status === 204) return {} as T;
    const result = await response.json().catch(() => null);
    if (!response.ok) {
      throw new Error(typeof result?.message === 'string' && result.message.length <= 300
        ? result.message : 'The request could not be completed. Try again.');
    }
    if (!result || typeof result !== 'object') throw new Error('Invalid server response.');
    return result as T;
  } catch (error) {
    if (error instanceof TypeError || (error instanceof Error && error.name === 'AbortError')) {
      throw new Error('Could not reach the authentication service. Try again.');
    }
    if (error instanceof SyntaxError) throw new Error('Invalid authentication response.');
    throw error;
  } finally {
    clearTimeout(timer);
  }
}

export async function signIn(email: string, password: string): Promise<string> {
  const result = await api(usesReferenceLogin ? 'auth/login' : 'login', { email, password });
  const data = result.data;
  const accessToken = usesReferenceLogin
    ? (data && typeof data === 'object' && 'accesstoken' in data ? data.accesstoken : undefined)
    : result.accessToken;
  if (typeof accessToken !== 'string' || !accessToken.trim()) {
    throw new Error('Invalid sign-in response.');
  }
  return accessToken;
}

export async function startChallenge(
  purpose: AuthChallenge['purpose'],
  email: string,
  registration?: { name: string; password: string },
): Promise<AuthChallenge> {
  requireChallengeSupport();
  const path = purpose === 'signup' ? 'signup' : 'password/reset/request';
  const { challengeId, resendAt } = await api(path, { email, ...registration });
  if (typeof challengeId !== 'string' || !challengeId.trim()) {
    throw new Error('Invalid verification response.');
  }
  return { challengeId, email, purpose, resendAt: typeof resendAt === 'number' ? resendAt : undefined };
}

export async function resendChallenge(challenge: AuthChallenge): Promise<AuthChallenge> {
  requireChallengeSupport();
  const { challengeId, resendAt } = await api('verification/resend', { challengeId: challenge.challengeId });
  if (typeof challengeId !== 'string' || !challengeId.trim()) {
    throw new Error('Invalid verification response.');
  }
  return { ...challenge, challengeId, resendAt: typeof resendAt === 'number' ? resendAt : undefined };
}

export async function verifyChallenge(
  challenge: AuthChallenge,
  code: string,
  newPassword: string,
): Promise<void> {
  requireChallengeSupport();
  const { challengeId, purpose } = challenge;
  const path = purpose === 'reset' ? 'password/reset/confirm' : 'verification/confirm';
  await api(path, purpose === 'reset' ? { challengeId, code, newPassword } : { challengeId, code });
}
