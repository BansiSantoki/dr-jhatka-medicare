function stripTrailingSlash(url: string): string {
  return url.replace(/\/+$/, '');
}

const DEFAULT_WEB_BASE_URL = 'https://jatka-doctor-ten.vercel.app';
const DEFAULT_API_BASE_URL = `${DEFAULT_WEB_BASE_URL}/api`;
const DEFAULT_RECAPTCHA_SITE_KEY = '6LfwM-YsAAAAAHmEJ3u32vf5rlcyFM-cbr8Ct9iQ';

export const AppEnv = {
  apiBaseUrl: stripTrailingSlash(process.env.EXPO_PUBLIC_API_BASE_URL || DEFAULT_API_BASE_URL),
  webBaseUrl: stripTrailingSlash(process.env.EXPO_PUBLIC_WEB_BASE_URL || DEFAULT_WEB_BASE_URL),
  razorpayKeyId: process.env.EXPO_PUBLIC_RAZORPAY_KEY_ID || '',
  supportPhone: process.env.EXPO_PUBLIC_SUPPORT_PHONE || '918707790677',
  googleWebClientId: process.env.EXPO_PUBLIC_GOOGLE_CLIENT_ID || '',
  googleAndroidClientId: process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID || '',
  googleIosClientId: process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID || '',
  recaptchaSiteKey:
    process.env.EXPO_PUBLIC_RECAPTCHA_SITE_KEY || DEFAULT_RECAPTCHA_SITE_KEY,
  appScheme: 'drjhatka',
} as const;
