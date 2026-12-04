import React, { useState, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  SafeAreaView,
  ScrollView,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { StatusBar } from 'expo-status-bar';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { RootStackParamList } from '../../types/navigation';
import { AppAssets } from '../../constants/assets';
import { AppColors } from '../../constants/colors';
import { useAuth } from '../../context/AuthContext';

type LoginNavigationProp = NativeStackNavigationProp<RootStackParamList, 'Login'>;

interface Props {
  navigation: LoginNavigationProp;
}

export const LoginScreen: React.FC<Props> = ({ navigation }) => {
  const { login } = useAuth();
  const [isEmail, setIsEmail] = useState<boolean>(false);
  const [inputVal, setInputVal] = useState<string>('9876543210');
  const [errorMsg, setErrorMsg] = useState<string>('');
  const [isOtpModalVisible, setIsOtpModalVisible] = useState<boolean>(false);

  // OTP inputs
  const [otpDigits, setOtpDigits] = useState<string[]>(['1', '2', '3', '4']);
  const otpInputRefs = [
    useRef<any>(null),
    useRef<any>(null),
    useRef<any>(null),
    useRef<any>(null),
  ];

  const handleGetOtp = () => {
    if (!inputVal.trim()) {
      setErrorMsg(isEmail ? 'Please enter your email' : 'Please enter your mobile number');
      return;
    }
    if (!isEmail && inputVal.trim().length < 10) {
      setErrorMsg('Please enter a valid 10-digit mobile number');
      return;
    }
    if (isEmail && (!inputVal.includes('@') || !inputVal.includes('.'))) {
      setErrorMsg('Please enter a valid email address');
      return;
    }
    setErrorMsg('');
    setIsOtpModalVisible(true);
  };

  const handleVerifyOtp = async () => {
    const fullOtp = otpDigits.join('');
    if (fullOtp.length < 4) return;
    await login(inputVal, !isEmail);
    setIsOtpModalVisible(false);
    navigation.replace('SelectLocation');
  };

  const handleOtpChange = (text: string, index: number) => {
    const newOtp = [...otpDigits];
    newOtp[index] = text;
    setOtpDigits(newOtp);

    // Auto focus next
    if (text.length > 0 && index < 3) {
      otpInputRefs[index + 1].current?.focus();
    }
  };

  const handleOtpKeyPress = (e: any, index: number) => {
    if (e.nativeEvent.key === 'Backspace' && otpDigits[index] === '' && index > 0) {
      otpInputRefs[index - 1].current?.focus();
    }
  };

  const displayTarget = isEmail
    ? inputVal
    : inputVal.startsWith('+91')
    ? inputVal
    : `+91 ${inputVal}`;

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
        {/* Official DM Logo */}
        <View style={styles.logoWrap}>
          <Image source={AppAssets.dmLogo} style={styles.logo} resizeMode="contain" />
        </View>

        {/* Welcome Back Heading */}
        <Text style={styles.heading}>Welcome Back</Text>
        <Text style={styles.subheading}>Login to continue</Text>

        {/* Tab Toggle: Mobile Number vs Email */}
        <View style={styles.tabContainer}>
          <TouchableOpacity
            style={[styles.tabButton, !isEmail && styles.activeTabButton]}
            onPress={() => {
              setIsEmail(false);
              setInputVal('9876543210');
              setErrorMsg('');
            }}
          >
            <Text style={[styles.tabText, !isEmail && styles.activeTabText]}>Mobile Number</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={[styles.tabButton, isEmail && styles.activeTabButton]}
            onPress={() => {
              setIsEmail(true);
              setInputVal('patient@gmail.com');
              setErrorMsg('');
            }}
          >
            <Text style={[styles.tabText, isEmail && styles.activeTabText]}>Email Address</Text>
          </TouchableOpacity>
        </View>

        {/* Input Field with Prefix */}
        <View style={[styles.inputBox, errorMsg ? styles.inputBoxError : null]}>
          <View style={styles.prefixContainer}>
            <Text style={styles.prefixText}>{!isEmail ? '+91' : '@'}</Text>
          </View>
          <TextInput
            style={styles.textInput}
            value={inputVal}
            onChangeText={t => {
              setInputVal(t);
              if (errorMsg) setErrorMsg('');
            }}
            placeholder={!isEmail ? 'Mobile Number' : 'Email Address'}
            placeholderTextColor={AppColors.textLight}
            keyboardType={!isEmail ? 'phone-pad' : 'email-address'}
            autoCapitalize="none"
          />
        </View>
        {errorMsg ? <Text style={styles.errorText}>{errorMsg}</Text> : null}

        {/* Get OTP Button */}
        <TouchableOpacity style={styles.getOtpBtn} onPress={handleGetOtp} activeOpacity={0.85}>
          <Text style={styles.getOtpText}>Get OTP</Text>
        </TouchableOpacity>

        {/* Divider */}
        <View style={styles.dividerRow}>
          <View style={styles.dividerLine} />
          <Text style={styles.dividerText}>or continue with</Text>
          <View style={styles.dividerLine} />
        </View>

        {/* Social Icons */}
        <View style={styles.socialRow}>
          <TouchableOpacity
            style={styles.socialButton}
            onPress={() => {
              setInputVal('patient@gmail.com');
              setIsEmail(true);
              setIsOtpModalVisible(true);
            }}
          >
            <Text style={styles.googleIconText}>G</Text>
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.socialButton}
            onPress={() => {
              setInputVal('user@icloud.com');
              setIsEmail(true);
              setIsOtpModalVisible(true);
            }}
          >
            <Ionicons name="logo-apple" size={24} color="#000000" />
          </TouchableOpacity>
        </View>

        {/* Guest Exploration */}
        <TouchableOpacity
          style={styles.guestButton}
          onPress={() => navigation.replace('SelectLocation')}
        >
          <Text style={styles.guestText}>Explore App as Guest</Text>
        </TouchableOpacity>
      </ScrollView>

      {/* OTP Bottom Sheet Modal */}
      <Modal visible={isOtpModalVisible} transparent animationType="slide">
        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.modalOverlay}
        >
          <TouchableOpacity
            style={styles.modalBackdrop}
            activeOpacity={1}
            onPress={() => setIsOtpModalVisible(false)}
          />
          <View style={styles.modalContent}>
            {/* Sheet Handle */}
            <View style={styles.modalHandle} />

            <Text style={styles.modalTitle}>Verify OTP</Text>
            <Text style={styles.modalSubtitle}>
              Enter the 4-digit code sent to {displayTarget}
            </Text>

            {/* 4 OTP Digit Boxes - Centered, non-cutting */}
            <View style={styles.otpRow}>
              {otpDigits.map((digit, index) => (
                <TextInput
                  key={index}
                  ref={otpInputRefs[index]}
                  style={styles.otpBox}
                  value={digit}
                  onChangeText={t => handleOtpChange(t, index)}
                  onKeyPress={e => handleOtpKeyPress(e, index)}
                  keyboardType="number-pad"
                  maxLength={1}
                  textAlign="center"
                  selectTextOnFocus
                />
              ))}
            </View>

            {/* Verify & Proceed Button */}
            <TouchableOpacity
              style={styles.verifyBtn}
              onPress={handleVerifyOtp}
              activeOpacity={0.85}
            >
              <Text style={styles.verifyBtnText}>Verify & Proceed</Text>
            </TouchableOpacity>

            {/* Resend Code Countdown */}
            <TouchableOpacity style={styles.resendBtn}>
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
    paddingVertical: 32,
    alignItems: 'center',
  },
  logoWrap: {
    width: 120,
    height: 120,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  logo: {
    width: 100,
    height: 100,
  },
  heading: {
    fontSize: 24,
    fontWeight: '800',
    color: AppColors.textDark,
    marginBottom: 6,
  },
  subheading: {
    fontSize: 14,
    color: AppColors.textMedium,
    marginBottom: 24,
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 14,
    padding: 4,
    width: '100%',
    marginBottom: 20,
  },
  tabButton: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  activeTabButton: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '600',
    color: AppColors.textMedium,
  },
  activeTabText: {
    color: AppColors.primaryDark,
    fontWeight: '700',
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 14,
    backgroundColor: '#F8FAFC',
    width: '100%',
    overflow: 'hidden',
  },
  inputBoxError: {
    borderColor: '#EF4444',
  },
  prefixContainer: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRightWidth: 1,
    borderRightColor: '#E2E8F0',
    backgroundColor: '#F1F5F9',
  },
  prefixText: {
    fontSize: 15,
    fontWeight: '700',
    color: AppColors.textDark,
  },
  textInput: {
    flex: 1,
    paddingHorizontal: 16,
    paddingVertical: 14,
    fontSize: 15,
    fontWeight: '600',
    color: AppColors.textDark,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 12,
    alignSelf: 'flex-start',
    marginTop: 6,
  },
  getOtpBtn: {
    width: '100%',
    height: 52,
    backgroundColor: AppColors.primaryDark,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
    shadowColor: AppColors.primaryDark,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 8,
    elevation: 4,
  },
  getOtpText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '100%',
    marginVertical: 32,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  dividerText: {
    marginHorizontal: 12,
    fontSize: 12,
    color: AppColors.textLight,
  },
  socialRow: {
    flexDirection: 'row',
    gap: 20,
    marginBottom: 32,
  },
  socialButton: {
    width: 56,
    height: 56,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    elevation: 2,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
  },
  googleIconText: {
    fontSize: 22,
    fontWeight: '800',
    color: '#4285F4',
  },
  guestButton: {
    paddingVertical: 8,
  },
  guestText: {
    fontSize: 14,
    fontWeight: '600',
    color: AppColors.primaryDark,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  modalBackdrop: {
    flex: 1,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 36,
    alignItems: 'center',
  },
  modalHandle: {
    width: 44,
    height: 4,
    backgroundColor: '#E2E8F0',
    borderRadius: 2,
    marginBottom: 20,
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '800',
    color: AppColors.textDark,
    marginBottom: 6,
  },
  modalSubtitle: {
    fontSize: 13,
    color: AppColors.textMedium,
    textAlign: 'center',
    marginBottom: 24,
  },
  otpRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 16,
    marginBottom: 24,
    width: '100%',
  },
  otpBox: {
    width: 60,
    height: 60,
    borderRadius: 14,
    borderWidth: 1.5,
    borderColor: '#087A3D',
    fontSize: 24,
    fontWeight: '700',
    color: AppColors.textDark,
    backgroundColor: '#F8FAF9',
    textAlign: 'center',
  },
  verifyBtn: {
    width: '100%',
    height: 52,
    backgroundColor: AppColors.primaryDark,
    borderRadius: 26,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  verifyBtnText: {
    fontSize: 16,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  resendBtn: {
    paddingVertical: 8,
  },
  resendText: {
    fontSize: 13,
    fontWeight: '500',
    color: AppColors.textMedium,
  },
});
