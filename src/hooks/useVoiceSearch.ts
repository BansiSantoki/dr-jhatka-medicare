import { useCallback, useEffect, useRef, useState } from 'react';
import { Alert, Linking, PermissionsAndroid, Platform } from 'react-native';
import { requireOptionalNativeModule } from 'expo';
import type {
  ExpoSpeechRecognitionErrorEvent,
  ExpoSpeechRecognitionOptions,
  ExpoSpeechRecognitionResultEvent,
} from 'expo-speech-recognition';

interface SpeechPermissionResult {
  granted: boolean;
  canAskAgain?: boolean;
}

interface SpeechSubscription {
  remove: () => void;
}

interface SpeechRecognitionBridge {
  start: (options: ExpoSpeechRecognitionOptions) => void;
  stop: () => void;
  abort: () => void;
  requestPermissionsAsync: () => Promise<SpeechPermissionResult>;
  isRecognitionAvailable?: () => boolean;
  addListener: (
    eventName: string,
    listener: (event: unknown) => void
  ) => SpeechSubscription;
}

function resolveSpeechModule(): SpeechRecognitionBridge | null {
  try {
    if (Platform.OS === 'web') {
      if (
        typeof window === 'undefined' ||
        (!('SpeechRecognition' in window) && !('webkitSpeechRecognition' in window))
      ) {
        return null;
      }
      // eslint-disable-next-line @typescript-eslint/no-require-imports
      const webMod = require('expo-speech-recognition') as {
        ExpoSpeechRecognitionModule?: SpeechRecognitionBridge;
      };
      return webMod.ExpoSpeechRecognitionModule ?? null;
    }

    return requireOptionalNativeModule<SpeechRecognitionBridge>('ExpoSpeechRecognition');
  } catch {
    return null;
  }
}

function getFriendlySpeechError(event: ExpoSpeechRecognitionErrorEvent): string {
  switch (event.error) {
    case 'not-allowed':
      return 'Microphone or speech recognition permission was denied. Please enable it in device settings.';
    case 'service-not-allowed':
      return 'Speech recognition service is unavailable on this device.';
    case 'no-speech':
    case 'speech-timeout':
      return 'No speech detected. Please tap the mic and try speaking again.';
    case 'network':
      return 'Network error while recognizing speech. Please check your internet connection.';
    case 'audio-capture':
      return 'Unable to capture audio from the microphone.';
    case 'language-not-supported':
      return 'Selected speech language is not supported on this device.';
    case 'busy':
      return 'Speech recognizer is currently busy. Please try again.';
    default:
      return event.message || 'Voice search failed. Please try again or type your search.';
  }
}

interface UseVoiceSearchOptions {
  onTranscript: (text: string) => void;
  onError?: (message: string) => void;
}

/**
 * Provides safe, permission-aware voice search using ExpoSpeechRecognition when available,
 * with graceful permission checks and error reporting in unsupported environments (such as Expo Go).
 */
export function useVoiceSearch({ onTranscript, onError }: UseVoiceSearchOptions) {
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const speechModuleRef = useRef<SpeechRecognitionBridge | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  const onErrorRef = useRef(onError);

  useEffect(() => {
    onTranscriptRef.current = onTranscript;
    onErrorRef.current = onError;
  }, [onTranscript, onError]);

  const reportError = useCallback((message: string) => {
    setVoiceError(message);
    onErrorRef.current?.(message);
  }, []);

  const clearVoiceError = useCallback(() => {
    setVoiceError(null);
  }, []);

  useEffect(() => {
    const mod = resolveSpeechModule();
    speechModuleRef.current = mod;
    if (!mod) return;

    const subs: SpeechSubscription[] = [
      mod.addListener('start', () => {
        setIsListening(true);
        setVoiceError(null);
      }),
      mod.addListener('end', () => {
        setIsListening(false);
      }),
      mod.addListener('result', (raw) => {
        const event = raw as ExpoSpeechRecognitionResultEvent;
        const transcript = event?.results?.[0]?.transcript?.trim();
        if (transcript) {
          onTranscriptRef.current(transcript);
        }
        if (event?.isFinal) {
          setIsListening(false);
        }
      }),
      mod.addListener('error', (raw) => {
        const event = raw as ExpoSpeechRecognitionErrorEvent;
        setIsListening(false);
        if (event?.error === 'aborted') return;
        reportError(getFriendlySpeechError(event));
      }),
    ];

    return () => {
      subs.forEach((s) => s.remove());
      try {
        mod.abort();
      } catch {
        // Ignore cleanup errors when recognizer is already inactive
      }
    };
  }, [reportError]);

  const stopListening = useCallback(() => {
    const mod = speechModuleRef.current;
    if (mod) {
      try {
        mod.stop();
      } catch {
        // Ignore stop errors
      }
    }
    setIsListening(false);
  }, []);

  const toggleVoiceSearch = useCallback(async () => {
    setVoiceError(null);

    if (isListening) {
      stopListening();
      return;
    }

    const mod = speechModuleRef.current ?? resolveSpeechModule();
    speechModuleRef.current = mod;

    if (!mod) {
      if (Platform.OS === 'android') {
        try {
          const granted = await PermissionsAndroid.request(
            PermissionsAndroid.PERMISSIONS.RECORD_AUDIO,
            {
              title: 'Microphone Permission',
              message: 'Dr Jhatka Medicare needs microphone access for voice search.',
              buttonPositive: 'Allow',
              buttonNegative: 'Cancel',
            }
          );
          if (granted !== PermissionsAndroid.RESULTS.GRANTED) {
            const deniedMsg = 'Microphone permission denied. Please enable it in app settings to use voice search.';
            reportError(deniedMsg);
            if (granted === PermissionsAndroid.RESULTS.NEVER_ASK_AGAIN) {
              Alert.alert('Microphone Permission Required', deniedMsg, [
                { text: 'Cancel', style: 'cancel' },
                { text: 'Open Settings', onPress: () => Linking.openSettings() },
              ]);
            }
            return;
          }
        } catch {
          // Proceed to unavailability message below
        }
      }

      const unavailableMsg =
        Platform.OS === 'web'
          ? 'Voice search is not supported in this browser. Please type to search services.'
          : 'Voice recognition is unavailable in this app runtime. Use a development/production build or type to search.';
      reportError(unavailableMsg);
      return;
    }

    try {
      const permission = await mod.requestPermissionsAsync();
      if (!permission.granted) {
        const deniedMsg =
          'Microphone permission is required for voice search. Please allow access and try again.';
        reportError(deniedMsg);
        if (permission.canAskAgain === false && Platform.OS !== 'web') {
          Alert.alert('Microphone Permission Required', deniedMsg, [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Open Settings', onPress: () => Linking.openSettings() },
          ]);
        }
        return;
      }

      if (typeof mod.isRecognitionAvailable === 'function' && !mod.isRecognitionAvailable()) {
        reportError('Speech recognition is unavailable on this device. Please install or enable Google Voice Services.');
        return;
      }

      setIsListening(true);
      mod.start({
        lang: 'en-IN',
        interimResults: true,
        maxAlternatives: 1,
        continuous: false,
      });
    } catch {
      setIsListening(false);
      reportError('Unable to start voice search. Please check microphone permissions and try again.');
    }
  }, [isListening, reportError, stopListening]);

  return {
    isListening,
    voiceError,
    clearVoiceError,
    toggleVoiceSearch,
    stopListening,
  };
}
