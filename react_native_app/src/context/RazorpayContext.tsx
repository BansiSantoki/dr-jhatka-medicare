import React, { createContext, useCallback, useContext, useRef, useState } from 'react';
import {
  ActivityIndicator,
  Linking,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { WebView, WebViewMessageEvent } from 'react-native-webview';
import { AppColors } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { AppEnv } from '../config/env';
import { bookingsApi } from '../services/bookingsApi';

export interface RazorpayCheckoutParams {
  bookingId: string;
  amount: number;
  patientName: string;
  patientPhone: string;
  patientEmail?: string;
  description?: string;
}

export interface RazorpayCheckoutResult {
  success: boolean;
  paymentId?: string;
  cancelled?: boolean;
  error?: string;
}

interface RazorpayContextValue {
  startRazorpayCheckout: (params: RazorpayCheckoutParams) => Promise<RazorpayCheckoutResult>;
  paymentLoading: boolean;
}

const RazorpayContext = createContext<RazorpayContextValue | undefined>(undefined);

interface ActiveCheckoutState {
  params: RazorpayCheckoutParams;
  orderId: string;
  amountInPaise: number;
  currency: string;
  keyId: string;
}

function buildRazorpayCheckoutHtml(checkout: ActiveCheckoutState): string {
  const cleanPhone = checkout.params.patientPhone.replace(/\D/g, '').slice(-10);
  const configJson = JSON.stringify({
    key: checkout.keyId,
    amount: checkout.amountInPaise,
    currency: checkout.currency || 'INR',
    order_id: checkout.orderId,
    name: 'Dr Jhatka Medicare',
    description: checkout.params.description || `Healthcare payment for ${checkout.params.bookingId}`,
    prefill: {
      name: checkout.params.patientName || 'Patient',
      email: checkout.params.patientEmail || '',
      contact: cleanPhone,
    },
  });

  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no" />
  <title>Razorpay Checkout</title>
  <script src="https://checkout.razorpay.com/v1/checkout.js"></script>
  <style>
    html, body {
      margin: 0;
      padding: 0;
      width: 100%;
      height: 100%;
      background: #ffffff;
      display: flex;
      align-items: center;
      justify-content: center;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #0F172A;
    }
    .loader-wrap {
      text-align: center;
      padding: 24px;
    }
    .spinner {
      width: 36px;
      height: 36px;
      border: 3px solid #E2E8F0;
      border-top-color: #006837;
      border-radius: 50%;
      animation: spin 0.8s linear infinite;
      margin: 0 auto 14px;
    }
    .label { font-size: 14px; font-weight: 600; color: #334155; }
    @keyframes spin { to { transform: rotate(360deg); } }
  </style>
</head>
<body>
  <div class="loader-wrap">
    <div class="spinner"></div>
    <div class="label" id="status-label">Opening secure Razorpay checkout...</div>
  </div>
  <script>
    (function() {
      var CFG = ${configJson};
      var settled = false;

      function sendToApp(payload) {
        try {
          if (window.ReactNativeWebView && window.ReactNativeWebView.postMessage) {
            window.ReactNativeWebView.postMessage(JSON.stringify(payload));
          }
        } catch (e) {}
      }

      function launch() {
        if (typeof Razorpay === 'undefined') {
          document.getElementById('status-label').textContent = 'Unable to load Razorpay. Check internet connection.';
          sendToApp({ type: 'failed', error: 'Razorpay SDK failed to load. Check internet connection.' });
          return;
        }

        var options = {
          key: CFG.key,
          amount: CFG.amount,
          currency: CFG.currency,
          name: CFG.name,
          description: CFG.description,
          order_id: CFG.order_id,
          prefill: CFG.prefill,
          theme: { color: '#006837' },
          handler: function(response) {
            settled = true;
            document.getElementById('status-label').textContent = 'Verifying payment...';
            sendToApp({
              type: 'success',
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_signature: response.razorpay_signature
            });
          },
          modal: {
            ondismiss: function() {
              if (!settled) {
                settled = true;
                sendToApp({ type: 'cancelled' });
              }
            }
          }
        };

        var rzp = new Razorpay(options);
        rzp.on('payment.failed', function(resp) {
          settled = true;
          var errObj = (resp && resp.error) || {};
          sendToApp({
            type: 'failed',
            error: errObj.description || 'Payment failed. Please try again.',
            rawError: errObj
          });
        });

        sendToApp({ type: 'ready' });
        rzp.open();
      }

      if (document.readyState === 'complete') {
        setTimeout(launch, 120);
      } else {
        window.addEventListener('load', function() {
          setTimeout(launch, 120);
        });
      }
    })();
  </script>
</body>
</html>`;
}

export const RazorpayProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [checkout, setCheckout] = useState<ActiveCheckoutState | null>(null);
  const [paymentLoading, setPaymentLoading] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [webViewReady, setWebViewReady] = useState(false);
  const resolverRef = useRef<((result: RazorpayCheckoutResult) => void) | null>(null);

  const settleCheckout = useCallback((result: RazorpayCheckoutResult) => {
    const resolve = resolverRef.current;
    resolverRef.current = null;
    setCheckout(null);
    setVerifying(false);
    setWebViewReady(false);
    setPaymentLoading(false);
    if (resolve) {
      resolve(result);
    }
  }, []);

  const startRazorpayCheckout = useCallback(
    async (params: RazorpayCheckoutParams): Promise<RazorpayCheckoutResult> => {
      const roundedAmount = Math.round(params.amount || 0);
      if (roundedAmount <= 0) {
        return { success: true };
      }

      setPaymentLoading(true);
      try {
        const order = await bookingsApi.createRazorpayOrder({
          bookingId: params.bookingId,
          amount: roundedAmount,
        });

        const keyId = order.keyId || AppEnv.razorpayKeyId;
        if (!order?.id || !keyId) {
          throw new Error('Could not initialize Razorpay order on server.');
        }

        return await new Promise<RazorpayCheckoutResult>((resolve) => {
          resolverRef.current = resolve;
          setWebViewReady(false);
          setVerifying(false);
          setCheckout({
            params: { ...params, amount: roundedAmount },
            orderId: order.id,
            amountInPaise: order.amount || roundedAmount * 100,
            currency: order.currency || 'INR',
            keyId,
          });
        });
      } catch (err) {
        setPaymentLoading(false);
        return {
          success: false,
          error: err instanceof Error ? err.message : 'Unable to start Razorpay checkout.',
        };
      }
    },
    []
  );

  const handleWebViewMessage = useCallback(
    async (event: WebViewMessageEvent) => {
      if (!checkout) return;
      try {
        const msg = JSON.parse(event.nativeEvent.data) as {
          type?: string;
          razorpay_payment_id?: string;
          razorpay_order_id?: string;
          razorpay_signature?: string;
          error?: string;
          rawError?: unknown;
        };

        if (msg.type === 'ready') {
          setWebViewReady(true);
          return;
        }

        if (msg.type === 'cancelled') {
          settleCheckout({
            success: false,
            cancelled: true,
            error: 'Payment cancelled.',
          });
          return;
        }

        if (msg.type === 'failed') {
          bookingsApi
            .logRazorpayFailure({
              bookingId: checkout.params.bookingId,
              amount: checkout.params.amount,
              error: msg.rawError || { description: msg.error || 'Payment failed' },
            })
            .catch(() => {});
          settleCheckout({
            success: false,
            error: msg.error || 'Payment failed. Please try again.',
          });
          return;
        }

        if (
          msg.type === 'success' &&
          msg.razorpay_payment_id &&
          msg.razorpay_order_id &&
          msg.razorpay_signature
        ) {
          setVerifying(true);
          try {
            const verifyRes = await bookingsApi.verifyRazorpayPayment({
              bookingId: checkout.params.bookingId,
              amount: checkout.params.amount,
              razorpay_payment_id: msg.razorpay_payment_id,
              razorpay_order_id: msg.razorpay_order_id,
              razorpay_signature: msg.razorpay_signature,
            });
            if (verifyRes?.success) {
              settleCheckout({
                success: true,
                paymentId: msg.razorpay_payment_id,
              });
            } else {
              settleCheckout({
                success: false,
                error: verifyRes?.message || 'Payment verification failed on server.',
              });
            }
          } catch (verifyErr) {
            settleCheckout({
              success: false,
              error:
                verifyErr instanceof Error
                  ? verifyErr.message
                  : 'Unable to verify payment signature.',
            });
          }
        }
      } catch {
        // Ignore malformed WebView messages
      }
    },
    [checkout, settleCheckout]
  );

  const handleShouldStartLoad = useCallback((request: { url: string }) => {
    const url = request.url || '';
    if (
      url.startsWith('http://') ||
      url.startsWith('https://') ||
      url.startsWith('about:') ||
      url.startsWith('data:') ||
      url.startsWith('blob:')
    ) {
      return true;
    }

    // Handle native UPI app intents (GPay, PhonePe, Paytm, BHIM) inside the app cleanly
    Linking.openURL(url).catch(() => {});
    return false;
  }, []);

  return (
    <RazorpayContext.Provider value={{ startRazorpayCheckout, paymentLoading }}>
      {children}

      <Modal
        visible={checkout !== null}
        animationType="slide"
        presentationStyle={Platform.OS === 'ios' ? 'pageSheet' : 'fullScreen'}
        onRequestClose={() => {
          if (!verifying) {
            settleCheckout({
              success: false,
              cancelled: true,
              error: 'Payment cancelled.',
            });
          }
        }}
      >
        <SafeAreaView style={styles.modalContainer}>
          <View style={styles.header}>
            <View style={{ flex: 1 }}>
              <Text style={styles.headerTitle}>Razorpay Secure Payment</Text>
              {checkout && (
                <Text style={styles.headerSub}>
                  {checkout.params.bookingId} • ₹{Math.round(checkout.params.amount)}
                </Text>
              )}
            </View>
            <TouchableOpacity
              disabled={verifying}
              onPress={() =>
                settleCheckout({
                  success: false,
                  cancelled: true,
                  error: 'Payment cancelled.',
                })
              }
              style={styles.closeBtn}
            >
              <MaterialIcons name="close" size={22} color={AppColors.textDark} />
            </TouchableOpacity>
          </View>

          <View style={styles.webWrap}>
            {checkout && (
              <WebView
                originWhitelist={['*']}
                source={{
                  html: buildRazorpayCheckoutHtml(checkout),
                  baseUrl: AppEnv.webBaseUrl,
                }}
                javaScriptEnabled
                domStorageEnabled
                mixedContentMode="always"
                setSupportMultipleWindows={false}
                onMessage={handleWebViewMessage}
                onShouldStartLoadWithRequest={handleShouldStartLoad}
                onError={() =>
                  settleCheckout({
                    success: false,
                    error: 'Payment gateway could not load. Please check internet connection.',
                  })
                }
                style={styles.webView}
              />
            )}

            {(!webViewReady || verifying) && (
              <View style={styles.overlayLoader}>
                <ActivityIndicator size="large" color={AppColors.primaryDark} />
                <Text style={styles.overlayText}>
                  {verifying ? 'Verifying payment with server...' : 'Loading Razorpay...'}
                </Text>
              </View>
            )}
          </View>
        </SafeAreaView>
      </Modal>
    </RazorpayContext.Provider>
  );
};

export function useRazorpayContext(): RazorpayContextValue {
  const ctx = useContext(RazorpayContext);
  if (!ctx) {
    throw new Error('useRazorpayContext must be used inside RazorpayProvider');
  }
  return ctx;
}

const styles = StyleSheet.create({
  modalContainer: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
    backgroundColor: '#FFFFFF',
  },
  headerTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: AppColors.textDark,
  },
  headerSub: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.primaryDark,
    marginTop: 2,
  },
  closeBtn: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#F1F5F9',
    alignItems: 'center',
    justifyContent: 'center',
  },
  webWrap: {
    flex: 1,
    position: 'relative',
  },
  webView: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  overlayLoader: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(255,255,255,0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  overlayText: {
    marginTop: 12,
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: AppColors.textDark,
  },
});
