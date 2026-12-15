import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppAssets } from '../constants/assets';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { useGoogleAuth } from '../hooks/useGoogleAuth';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const { authLoading, sendOtp, verifyOtp, showToast } = useApp();
  const { signInWithGoogle, googleLoading, googleError, clearGoogleError } = useGoogleAuth();
  const [isEmail, setIsEmail] = useState(false);
  const [inputValue, setInputValue] = useState('9876543210');
  const [errorText, setErrorText] = useState<string | null>(null);

  // OTP Modal state
  const [otpModalVisible, setOtpModalVisible] = useState(false);
  const [otpTarget, setOtpTarget] = useState('');
  const [otpDigits, setOtpDigits] = useState(['1', '2', '3', '4', '5', '6']);
  const otpRefs = useRef<Array<React.ComponentRef<typeof TextInput> | null>>([
    null,
    null,
    null,
    null,
    null,
    null,
  ]);

  const openOtpModal = (target: string) => {
    setOtpTarget(target);
    setOtpDigits(['1', '2', '3', '4', '5', '6']);
    setOtpModalVisible(true);
  };

  const onGetOtp = async () => {
    const val = inputValue.trim();
    if (!val) {
      setErrorText(!isEmail ? 'Please enter mobile number' : 'Please enter email');
      return;
    }
    if (!isEmail && val.length < 10) {
      setErrorText('Please enter a valid 10-digit mobile number');
      return;
    }
    if (isEmail && (!val.includes('@') || !val.includes('.'))) {
      setErrorText('Please enter a valid email address');
      return;
    }
    setErrorText(null);
    const ok = await sendOtp(val);
    if (ok) {
      openOtpModal(val);
    }
  };

  const onVerifyOtp = async () => {
    const code = otpDigits.join('');
    if (code.length < 6) return;
    const ok = await verifyOtp(otpTarget, code);
    if (ok) {
      setOtpModalVisible(false);
      navigation.replace('SelectLocation', { isChangingLocation: false });
    }
  };

  const onGoogleSignIn = async () => {
    if (googleLoading || authLoading) return;
    clearGoogleError();
    const ok = await signInWithGoogle();
    if (ok) {
      navigation.replace('SelectLocation', { isChangingLocation: false });
    }
  };

  const handleOtpChange = (val: string, idx: number) => {
    const digit = val.slice(-1);
    setOtpDigits((prev) => {
      const next = [...prev];
      next[idx] = digit;
      return next;
    });
    if (digit && idx < 5) {
      otpRefs.current[idx + 1]?.focus();
    } else if (!digit && idx > 0) {
      otpRefs.current[idx - 1]?.focus();
    }
  };

  const isTargetEmail = otpTarget.includes('@');
  const displayTarget = isTargetEmail
    ? otpTarget
    : otpTarget.startsWith('+91')
    ? otpTarget
    : `+91 ${otpTarget}`;

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={{ height: 36 }} />

          <Image source={AppAssets.dmLogo} style={styles.logo} resizeMode="contain" />
          <View style={{ height: 28 }} />

          <Text style={styles.welcomeTitle}>Welcome Back</Text>
          <Text style={styles.welcomeSubtitle}>Login to continue</Text>
          <View style={{ height: 30 }} />

          {/* Mobile / Email Toggle */}
          <View style={styles.toggleContainer}>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                if (isEmail) {
                  setIsEmail(false);
                  setInputValue('9876543210');
                  setErrorText(null);
                }
              }}
              style={[styles.toggleBtn, !isEmail && styles.toggleBtnActive]}
            >
              <Text style={[styles.toggleText, !isEmail && styles.toggleTextActive]}>
                Mobile Number
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              activeOpacity={0.8}
              onPress={() => {
                if (!isEmail) {
                  setIsEmail(true);
                  setInputValue('patient@gmail.com');
                  setErrorText(null);
                }
              }}
              style={[styles.toggleBtn, isEmail && styles.toggleBtnActive]}
            >
              <Text style={[styles.toggleText, isEmail && styles.toggleTextActive]}>
                Email Address
              </Text>
            </TouchableOpacity>
          </View>
          <View style={{ height: 18 }} />

          {/* Dynamic Input Field */}
          <View style={[styles.inputBox, errorText ? styles.inputBoxError : null]}>
            <View style={styles.prefixBox}>
              <Text style={styles.prefixText}>{!isEmail ? '+91' : '@'}</Text>
            </View>
            <TextInput
              value={inputValue}
              onChangeText={(v) => {
                setInputValue(v);
                if (errorText) setErrorText(null);
              }}
              placeholder={!isEmail ? 'Mobile Number' : 'Email Address'}
              placeholderTextColor={AppColors.textLight}
              keyboardType={!isEmail ? 'phone-pad' : 'email-address'}
              autoCapitalize="none"
              style={styles.textInput}
            />
          </View>
          {errorText && <Text style={styles.errorText}>{errorText}</Text>}

          <View style={{ height: 24 }} />

          {/* Get OTP Button */}
          <TouchableOpacity
            activeOpacity={0.85}
            disabled={authLoading}
            onPress={onGetOtp}
            style={styles.otpBtn}
          >
            {authLoading ? (
              <ActivityIndicator color="#FFFFFF" size="small" />
            ) : (
              <Text style={styles.otpBtnText}>Get OTP</Text>
            )}
          </TouchableOpacity>

          <View style={{ height: 38 }} />

          {/* Divider */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerLabel}>or continue with</Text>
            <View style={styles.dividerLine} />
          </View>
          <View style={{ height: 28 }} />

          {/* Social Buttons */}
          <View style={styles.socialRow}>
            <TouchableOpacity
              activeOpacity={0.8}
              disabled={googleLoading || authLoading}
              onPress={onGoogleSignIn}
              style={[styles.socialBtn, googleLoading && styles.socialBtnLoading]}
              accessibilityRole="button"
              accessibilityLabel="Continue with Google"
            >
              {googleLoading ? (
                <ActivityIndicator size="small" color="#4285F4" />
              ) : (
                <Text style={styles.googleGlyph}>G</Text>
              )}
            </TouchableOpacity>
            <View style={{ width: 20 }} />
            <TouchableOpacity
              activeOpacity={0.8}
              disabled={googleLoading || authLoading}
              onPress={() => openOtpModal('user@icloud.com')}
              style={styles.socialBtn}
            >
              <MaterialIcons name="apple" size={26} color="#000000" />
            </TouchableOpacity>
          </View>
          {googleError ? <Text style={styles.socialErrorText}>{googleError}</Text> : null}

          <View style={{ height: 40 }} />

          <TouchableOpacity
            onPress={() => navigation.replace('SelectLocation', { isChangingLocation: false })}
            style={styles.guestBtn}
          >
            <Text style={styles.guestText}>Explore App as Guest</Text>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* OTP Bottom Sheet Modal */}
      <Modal
        visible={otpModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setOtpModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <TouchableOpacity
            style={styles.modalDismiss}
            activeOpacity={1}
            onPress={() => setOtpModalVisible(false)}
          />
          <View style={styles.modalSheet}>
            <View style={styles.modalHandle} />
            <Text style={styles.modalTitle}>Verify OTP</Text>
            <Text style={styles.modalSub}>
              Enter the 6-digit code sent to {displayTarget}
            </Text>

            <View style={styles.otpRow}>
              {[0, 1, 2, 3, 4, 5].map((idx) => (
                <View key={idx} style={[styles.otpCell, { width: 46, height: 54, marginHorizontal: 4 }]}>
                  <TextInput
                    ref={(r) => {
                      otpRefs.current[idx] = r;
                    }}
                    value={otpDigits[idx]}
                    onChangeText={(val) => handleOtpChange(val, idx)}
                    keyboardType="number-pad"
                    maxLength={1}
                    style={styles.otpCellInput}
                    textAlign="center"
                  />
                </View>
              ))}
            </View>

            <TouchableOpacity
              activeOpacity={0.85}
              disabled={authLoading}
              onPress={onVerifyOtp}
              style={styles.verifyBtn}
            >
              {authLoading ? (
                <ActivityIndicator color="#FFFFFF" size="small" />
              ) : (
                <Text style={styles.verifyBtnText}>Verify & Proceed</Text>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => showToast('Demo OTP: 1234 auto-filled')}
              style={styles.resendBtn}
            >
              <Text style={styles.resendText}>Resend Code in 00:30</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    paddingHorizontal: 24,
    paddingVertical: 24,
    alignItems: 'center',
  },
  logo: {
    height: 100,
    width: 180,
  },
  welcomeTitle: {
    fontFamily: FontFamily.extraBold,
    fontSize: 24,
    color: AppColors.textDark,
    letterSpacing: -0.3,
  },
  welcomeSubtitle: {
    fontFamily: FontFamily.regular,
    fontSize: 14,
    color: AppColors.textMedium,
    marginTop: 6,
  },
  toggleContainer: {
    width: '100%',
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    padding: 4,
  },
  toggleBtn: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleBtnActive: {
    backgroundColor: '#FFFFFF',
    ...createShadow('#000000', 0.06, 4, 1, 2),
  },
  toggleText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: AppColors.textMedium,
  },
  toggleTextActive: {
    fontFamily: FontFamily.bold,
    color: AppColors.primaryDark,
  },
  inputBox: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.inputBg,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.border,
    overflow: 'hidden',
  },
  inputBoxError: {
    borderColor: AppColors.error,
  },
  prefixBox: {
    paddingHorizontal: 14,
    paddingVertical: 16,
    borderRightWidth: 1,
    borderRightColor: AppColors.border,
  },
  prefixText: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    color: AppColors.textDark,
  },
  textInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontFamily: FontFamily.semiBold,
    fontSize: 15,
    color: AppColors.textDark,
  },
  errorText: {
    alignSelf: 'flex-start',
    marginTop: 6,
    marginLeft: 4,
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: AppColors.error,
  },
  otpBtn: {
    width: '100%',
    height: 52,
    borderRadius: 26,
    backgroundColor: AppColors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: '#FFFFFF',
  },
  dividerRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: AppColors.border,
  },
  dividerLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: AppColors.textLight,
    marginHorizontal: 14,
  },
  socialRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  socialBtn: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: AppColors.border,
    alignItems: 'center',
    justifyContent: 'center',
    ...createShadow('#000000', 0.05, 6, 2, 2),
  },
  socialBtnLoading: {
    opacity: 0.7,
  },
  socialErrorText: {
    marginTop: 12,
    paddingHorizontal: 12,
    textAlign: 'center',
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: AppColors.error,
  },
  googleGlyph: {
    fontFamily: FontFamily.extraBold,
    fontSize: 22,
    color: '#4285F4',
  },
  guestBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
  },
  guestText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 14,
    color: AppColors.primaryDark,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'flex-end',
  },
  modalDismiss: {
    flex: 1,
  },
  modalSheet: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 28,
    alignItems: 'center',
  },
  modalHandle: {
    width: 44,
    height: 4,
    borderRadius: 2,
    backgroundColor: AppColors.border,
    marginBottom: 20,
  },
  modalTitle: {
    fontFamily: FontFamily.extraBold,
    fontSize: 20,
    color: AppColors.textDark,
  },
  modalSub: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: AppColors.textMedium,
    textAlign: 'center',
    marginTop: 8,
    marginBottom: 24,
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginBottom: 24,
  },
  otpCell: {
    width: 58,
    height: 60,
    marginHorizontal: 6,
    backgroundColor: AppColors.inputBg,
    borderRadius: 16,
    borderWidth: 2,
    borderColor: AppColors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  otpCellInput: {
    width: '100%',
    height: '100%',
    fontFamily: FontFamily.extraBold,
    fontSize: 24,
    color: AppColors.primaryDark,
  },
  verifyBtn: {
    width: '100%',
    height: 52,
    borderRadius: 26,
    backgroundColor: AppColors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  verifyBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: '#FFFFFF',
  },
  resendBtn: {
    marginTop: 12,
    paddingVertical: 8,
  },
  resendText: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: AppColors.textMedium,
  },
});
