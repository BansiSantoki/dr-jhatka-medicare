import { useCallback, useRef, useState } from 'react';
import { Platform } from 'react-native';
import * as AuthSession from 'expo-auth-session';
import * as Crypto from 'expo-crypto';
import * as Google from 'expo-auth-session/providers/google';
import * as Linking from 'expo-linking';
import * as WebBrowser from 'expo-web-browser';
import { AppEnv } from '../config/env';
import { useApp } from '../context/AppContext';
import { ApiError } from '../services/apiClient';
import { authApi } from '../services/authApi';
import { BackendPatientProfile } from '../types/models';

WebBrowser.maybeCompleteAuthSession();

const POLL_INTERVAL_MS = 1500;
const POLL_TIMEOUT_MS = 180000;

function getReadableError(err: unknown): string {
  if (err instanceof ApiError) {
    if (err.status === 405) {
      return 'Backend POST /api/auth/google returned 405. Please deploy the latest backend auth routes.';
    }
    return err.message;
  }
  if (err instanceof Error) {
    return err.message;
  }
  return 'Failed to sign in with Google. Please try again.';
}

function safeDismissAuthBrowser() {
  try {
    if (Platform.OS === 'ios') {
      WebBrowser.dismissAuthSession();
    } else if (Platform.OS !== 'web') {
      WebBrowser.dismissBrowser();
    }
  } catch {
    // Not supported on all platforms (e.g., Android Custom Tabs ignores dismissBrowser)
  }
}

export function useGoogleAuth() {
  const { completeGoogleLoginSession, showToast } = useApp();
  const [googleLoading, setGoogleLoading] = useState(false);
  const [googleError, setGoogleError] = useState<string | null>(null);
  const completedSessionRef = useRef<string | null>(null);

  const hasPlatformClientId =
    Platform.OS === 'web'
      ? Boolean(AppEnv.googleWebClientId)
      : Platform.OS === 'android'
      ? Boolean(AppEnv.googleAndroidClientId)
      : Boolean(AppEnv.googleIosClientId);

  const nativeRedirectUri = AuthSession.makeRedirectUri({
    scheme: AppEnv.appScheme,
    path: 'auth/callback',
  });

  const [request, , promptAsync] = Google.useAuthRequest(
    {
      clientId: AppEnv.googleWebClientId || 'unconfigured-client-id',
      webClientId: AppEnv.googleWebClientId || 'unconfigured-client-id',
      androidClientId: AppEnv.googleAndroidClientId || AppEnv.googleWebClientId || 'unconfigured-client-id',
      iosClientId: AppEnv.googleIosClientId || AppEnv.googleWebClientId || 'unconfigured-client-id',
      scopes: ['openid', 'profile', 'email'],
      selectAccount: true,
    },
    {
      scheme: AppEnv.appScheme,
      path: 'auth/callback',
    }
  );

  const finalizeBackendSession = useCallback(
    async (token: string, patient: BackendPatientProfile, sessionId?: string): Promise<boolean> => {
      if (sessionId && completedSessionRef.current === sessionId) {
        return true;
      }
      if (sessionId) {
        completedSessionRef.current = sessionId;
      }

      const loggedInUser = await completeGoogleLoginSession(token, patient);
      if (sessionId) {
        authApi.deleteMobileSession(sessionId).catch(() => {});
      }
      safeDismissAuthBrowser();
      showToast(`Welcome, ${loggedInUser.name}!`);
      return true;
    },
    [completeGoogleLoginSession, showToast]
  );

  const exchangeWithBackend = useCallback(
    async (payload: {
      accessToken?: string;
      idToken?: string;
      code?: string;
      redirectUri?: string;
    }): Promise<boolean> => {
      const response = await authApi.loginWithGoogle({
        ...payload,
        redirectUri: payload.redirectUri ?? nativeRedirectUri,
      });

      if (!response?.success || !response?.token || !response?.patient) {
        throw new Error(response?.message || 'Google authentication failed on server.');
      }

      return finalizeBackendSession(response.token, response.patient);
    },
    [finalizeBackendSession, nativeRedirectUri]
  );

  const signInWithBackendSession = useCallback(async (): Promise<boolean> => {
    const sessionId = Crypto.randomUUID();
    completedSessionRef.current = null;
    const returnUrl = Linking.createURL('auth/callback');
    const state = `mobile_session:${sessionId}|${returnUrl}`;
    const authUrl = `${AppEnv.webBaseUrl}/api/auth/google?state=${encodeURIComponent(state)}`;

    let stopped = false;

    const pollSessionUntilReady = async (): Promise<boolean | null> => {
      const deadline = Date.now() + POLL_TIMEOUT_MS;
      while (!stopped && Date.now() < deadline) {
        await new Promise((resolve) => setTimeout(resolve, POLL_INTERVAL_MS));
        if (stopped) return null;

        try {
          const res = await authApi.pollMobileSession(sessionId);
          if (res?.ready && res.token && res.patient) {
            stopped = true;
            return await finalizeBackendSession(res.token, res.patient, sessionId);
          }
        } catch {
          // Ignore transient network errors while user is still authenticating in browser
        }
      }
      return null;
    };

    const runBrowserFlow = async (): Promise<boolean> => {
      const result = await WebBrowser.openAuthSessionAsync(authUrl, returnUrl);
      stopped = true;

      if (result.type === 'success' && result.url) {
        const parsed = Linking.parse(result.url);
        const params = parsed.queryParams ?? {};

        const errorParam = typeof params.error === 'string' ? params.error : null;
        if (errorParam) {
          const details = typeof params.details === 'string' ? `: ${params.details}` : '';
          throw new Error(`Google login failed (${errorParam}${details})`);
        }

        const token = typeof params.token === 'string' ? params.token : '';
        const patientRaw = typeof params.patient === 'string' ? params.patient : '';

        if (token && patientRaw) {
          const patient = JSON.parse(patientRaw) as BackendPatientProfile;
          return await finalizeBackendSession(token, patient, sessionId);
        }
      }

      // Even if user closed/dismissed Chrome Custom Tabs manually, check if backend session succeeded
      try {
        const finalCheck = await authApi.pollMobileSession(sessionId);
        if (finalCheck?.ready && finalCheck.token && finalCheck.patient) {
          return await finalizeBackendSession(finalCheck.token, finalCheck.patient, sessionId);
        }
      } catch {
        // Ignore poll check failure on cancel
      }

      if (result.type === 'cancel' || result.type === 'dismiss') {
        return false;
      }

      throw new Error('Google sign-in did not complete.');
    };

    try {
      const browserRace = runBrowserFlow().catch((err) => {
        if (stopped) return false;
        throw err;
      });
      const pollRace = pollSessionUntilReady().then((val) => {
        if (val === null) {
          // Keep waiting on browser flow if polling timed out without result
          return new Promise<boolean>(() => {});
        }
        return val;
      });
      const outcome = await Promise.race([browserRace, pollRace]);
      return outcome;
    } finally {
      stopped = true;
    }
  }, [finalizeBackendSession]);

  const signInWithGoogle = useCallback(async (): Promise<boolean> => {
    setGoogleError(null);
    setGoogleLoading(true);

    try {
      if (hasPlatformClientId && request) {
        const result = await promptAsync();

        if (result.type === 'cancel' || result.type === 'dismiss') {
          return false;
        }

        if (result.type !== 'success') {
          throw new Error('Google sign-in was not completed.');
        }

        const accessToken =
          result.authentication?.accessToken ||
          (typeof result.params?.access_token === 'string' ? result.params.access_token : undefined);
        const idToken =
          result.authentication?.idToken ||
          (typeof result.params?.id_token === 'string' ? result.params.id_token : undefined);
        const code = typeof result.params?.code === 'string' ? result.params.code : undefined;

        if (!accessToken && !idToken && !code) {
          throw new Error('No Google token or authorization code received.');
        }

        return await exchangeWithBackend({ accessToken, idToken, code });
      }

      return await signInWithBackendSession();
    } catch (err) {
      const message = getReadableError(err);
      setGoogleError(message);
      showToast(message);
      return false;
    } finally {
      setGoogleLoading(false);
    }
  }, [exchangeWithBackend, hasPlatformClientId, promptAsync, request, showToast, signInWithBackendSession]);

  return {
    signInWithGoogle,
    googleLoading,
    googleError,
    clearGoogleError: () => setGoogleError(null),
  };
}
