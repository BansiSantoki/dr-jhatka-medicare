import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { MaterialIcons } from '@expo/vector-icons';
import { AppColors } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { AppEnv } from '../config/env';

export interface RecaptchaRequestResult {
  success: boolean;
  token?: string;
  cancelled?: boolean;
  error?: string;
}

interface RecaptchaContextValue {
  requestRecaptchaToken: () => Promise<RecaptchaRequestResult>;
}

const RecaptchaContext = createContext<RecaptchaContextValue | undefined>(undefined);

function buildRecaptchaHtml(siteKey: string): string {
  const safeKey = JSON.stringify(siteKey);
  return `<!DOCTYPE html>
<html>
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0" />
    <title>Human Verification</title>
    <style>
      * { box-sizing: border-box; }
      body {
        margin: 0;
        padding: 24px 16px;
        font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
        background: #F8FAF9;
        color: #0F172A;
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        min-height: 100vh;
      }
      .card {
        width: 100%;
        max-width: 360px;
        background: #FFFFFF;
        border: 1px solid #E2E8F0;
        border-radius: 18px;
        padding: 20px 16px;
        text-align: center;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.06);
      }
      h3 {
        margin: 0 0 8px;
        font-size: 16px;
        color: #005B32;
      }
      p {
        margin: 0 0 18px;
        font-size: 13px;
        color: #475569;
        line-height: 1.45;
      }
      #recaptcha-wrap {
        display: flex;
        justify-content: center;
        min-height: 78px;
      }
      .status {
        margin-top: 12px;
        font-size: 12px;
        color: #64748B;
      }
    </style>
    <script>
      function sendToApp(payload) {
        if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
          window.ReactNativeWebView.postMessage(JSON.stringify(payload));
        }
      }
      window.onRecaptchaLoad = function () {
        try {
          if (typeof grecaptcha === 'undefined') {
            sendToApp({ type: 'error', error: 'Unable to load Google reCAPTCHA.' });
            return;
          }
          grecaptcha.render('recaptcha-container', {
            sitekey: ${safeKey},
            callback: function (token) {
              document.getElementById('status-text').textContent = 'Verified! Completing booking...';
              sendToApp({ type: 'token', token: token });
            },
            'expired-callback': function () {
              document.getElementById('status-text').textContent = 'Verification expired. Please try again.';
            },
            'error-callback': function () {
              sendToApp({ type: 'error', error: 'Verification failed to load. Check internet connection.' });
            }
          });
          sendToApp({ type: 'ready' });
        } catch (err) {
          sendToApp({ type: 'error', error: (err && err.message) || 'reCAPTCHA initialization error.' });
        }
      };
    </script>
    <script src="https://www.google.com/recaptcha/api.js?onload=onRecaptchaLoad&render=explicit" async defer></script>
  </head>
  <body>
    <div class="card">
      <h3>Verify You Are Human</h3>
      <p>Please complete the security check below to submit your Dr Jhatka Medicare appointment booking.</p>
      <div id="recaptcha-wrap">
        <div id="recaptcha-container"></div>
      </div>
      <div class="status" id="status-text">Complete the checkbox above to continue</div>
    </div>
  </body>
</html>`;
}

export const RecaptchaProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [visible, setVisible] = useState(false);
  const [webViewReady, setWebViewReady] = useState(false);
  const resolverRef = useRef<((result: RecaptchaRequestResult) => void) | null>(null);

  const settle = useCallback((result: RecaptchaRequestResult) => {
    const resolve = resolverRef.current;
    resolverRef.current = null;
    setVisible(false);
    setWebViewReady(false);
    if (resolve) {
      resolve(result);
    }
  }, []);

  const requestRecaptchaToken = useCallback(async (): Promise<RecaptchaRequestResult> => {
    const siteKey = AppEnv.recaptchaSiteKey.trim();
    if (!siteKey) {
      return {
        success: false,
        error:
          'Google reCAPTCHA site key (EXPO_PUBLIC_RECAPTCHA_SITE_KEY) is missing in app configuration.',
      };
    }

    return await new Promise<RecaptchaRequestResult>((resolve) => {
      resolverRef.current = resolve;
      setWebViewReady(false);
      setVisible(true);
    });
  }, []);

  const handleMessage = useCallback(
    (event: WebViewMessageEvent) => {
      try {
        const msg = JSON.parse(event.nativeEvent.data) as {
          type?: string;
          token?: string;
          error?: string;
        };
        if (msg.type === 'ready') {
          setWebViewReady(true);
          return;
        }
        if (msg.type === 'token' && msg.token) {
          settle({ success: true, token: msg.token });
          return;
        }
        if (msg.type === 'error') {
          settle({
            success: false,
            error: msg.error || 'Unable to verify reCAPTCHA. Please try again.',
          });
        }
      } catch {
        // Ignore malformed WebView messages
      }
    },
    [settle]
  );

  return (
    <RecaptchaContext.Provider value={{ requestRecaptchaToken }}>
      {children}

      <Modal
        visible={visible}
        animationType="slide"
        onRequestClose={() =>
          settle({ success: false, cancelled: true, error: 'Verification cancelled.' })
        }
      >
        <SafeAreaView style={styles.container}>
          <View style={styles.header}>
            <TouchableOpacity
              onPress={() =>
                settle({ success: false, cancelled: true, error: 'Verification cancelled.' })
              }
              style={styles.closeBtn}
              accessibilityRole="button"
              accessibilityLabel="Cancel verification"
            >
              <MaterialIcons name="close" size={24} color={AppColors.textDark} />
            </TouchableOpacity>
            <Text style={styles.headerTitle}>Security Verification</Text>
            <View style={{ width: 32 }} />
          </View>

          <View style={styles.webViewWrap}>
            {AppEnv.recaptchaSiteKey ? (
              <WebView
                source={{
                  html: buildRecaptchaHtml(AppEnv.recaptchaSiteKey.trim()),
                  baseUrl: AppEnv.webBaseUrl,
                }}
                originWhitelist={['*']}
                javaScriptEnabled
                domStorageEnabled
                thirdPartyCookiesEnabled
                sharedCookiesEnabled
                onMessage={handleMessage}
                onError={() =>
                  settle({
                    success: false,
                    error: 'Failed to load reCAPTCHA verification. Check internet connection.',
                  })
                }
                style={styles.webView}
              />
            ) : null}

            {!webViewReady && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color={AppColors.primaryDark} />
                <Text style={styles.loadingText}>Loading Google reCAPTCHA...</Text>
              </View>
            )}
          </View>
        </SafeAreaView>
      </Modal>
    </RecaptchaContext.Provider>
  );
};

export function useRecaptcha(): RecaptchaContextValue {
  const ctx = useContext(RecaptchaContext);
  if (!ctx) throw new Error('useRecaptcha must be used inside RecaptchaProvider');
  return ctx;
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 14,
    height: 52,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
  },
  closeBtn: {
    padding: 4,
  },
  headerTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: AppColors.textDark,
  },
  webViewWrap: {
    flex: 1,
    position: 'relative',
  },
  webView: {
    flex: 1,
    backgroundColor: '#F8FAF9',
  },
  loadingOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontFamily: FontFamily.semiBold,
    fontSize: 13.5,
    color: AppColors.textMedium,
  },
});
