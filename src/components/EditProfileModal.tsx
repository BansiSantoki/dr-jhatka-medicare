import React, { useState } from 'react';
import {
  ActivityIndicator,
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
import { MaterialIcons } from '@expo/vector-icons';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { DEMO_PATIENT_ID, extractPhone10, resolveProfilePhone10 } from '../utils/profileUtils';

const GENDERS = ['Male', 'Female', 'Other'] as const;
const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'] as const;

interface EditProfileModalProps {
  visible: boolean;
  isIncompleteProfile?: boolean;
  onClose: () => void;
}

export const EditProfileModal: React.FC<EditProfileModalProps> = ({
  visible,
  isIncompleteProfile = false,
  onClose,
}) => {
  if (!visible) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <EditProfileSheet isIncompleteProfile={isIncompleteProfile} onClose={onClose} />
    </Modal>
  );
};

interface EditProfileSheetProps {
  isIncompleteProfile: boolean;
  onClose: () => void;
}

const EditProfileSheet: React.FC<EditProfileSheetProps> = ({
  isIncompleteProfile,
  onClose,
}) => {
  const {
    user,
    healthCard,
    selectedCity,
    savePatientProfile,
    sendContactUpdateOtp,
    verifyAndUpdateMobile,
    verifyAndUpdateEmail,
    showToast,
  } = useApp();

  const currentPhone10 = resolveProfilePhone10(user, healthCard);
  const currentEmail = (user.email || '').trim();
  const lockedPatientId =
    user.patientId && user.patientId !== DEMO_PATIENT_ID
      ? user.patientId
      : healthCard.patientId && healthCard.patientId !== DEMO_PATIENT_ID
      ? healthCard.patientId
      : '';

  // Mobile Edit & OTP Verify state
  const [editingMobile, setEditingMobile] = useState(false);
  const [newMobileInput, setNewMobileInput] = useState('');
  const [mobileOtpSent, setMobileOtpSent] = useState(false);
  const [mobileOtpInput, setMobileOtpInput] = useState('');
  const [sendingMobileOtp, setSendingMobileOtp] = useState(false);
  const [verifyingMobile, setVerifyingMobile] = useState(false);
  const [mobileVerifyError, setMobileVerifyError] = useState('');

  // Email Edit & OTP Verify state
  const [editingEmail, setEditingEmail] = useState(false);
  const [newEmailInput, setNewEmailInput] = useState('');
  const [emailOtpSent, setEmailOtpSent] = useState(false);
  const [emailOtpInput, setEmailOtpInput] = useState('');
  const [sendingEmailOtp, setSendingEmailOtp] = useState(false);
  const [verifyingEmail, setVerifyingEmail] = useState(false);
  const [emailVerifyError, setEmailVerifyError] = useState('');

  // General profile details
  const initialName = user.name && user.name !== 'Patient' ? user.name : '';
  const initialWhatsapp = extractPhone10(user.whatsappNumber) || currentPhone10;

  const [name, setName] = useState(initialName);
  const [whatsappNumber, setWhatsappNumber] = useState(initialWhatsapp);
  const [sameAsMobile, setSameAsMobile] = useState(
    !user.whatsappNumber || initialWhatsapp === currentPhone10
  );
  const [age, setAge] = useState(user.age !== undefined ? String(user.age) : '');
  const [gender, setGender] = useState(user.gender || 'Male');
  const [bloodGroup, setBloodGroup] = useState(user.bloodGroup || '');
  const [address, setAddress] = useState(user.address || '');
  const [pincode, setPincode] = useState(user.pincode || '');
  const [errorText, setErrorText] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const openMobileEditor = () => {
    setMobileVerifyError('');
    setNewMobileInput(currentPhone10);
    setMobileOtpSent(false);
    setMobileOtpInput('');
    setEditingMobile(true);
  };

  const closeMobileEditor = () => {
    setEditingMobile(false);
    setMobileOtpSent(false);
    setMobileOtpInput('');
    setMobileVerifyError('');
  };

  const handleSendMobileOtp = async () => {
    if (sendingMobileOtp) return;
    setMobileVerifyError('');
    setSendingMobileOtp(true);
    try {
      const res = await sendContactUpdateOtp({ target: 'mobile', newValue: newMobileInput });
      setMobileOtpSent(true);
      if (res.devOtp) {
        setMobileOtpInput(res.devOtp);
      }
      showToast(res.message || `OTP sent to ${res.deliveredToEmail}`, {
        backgroundColor: AppColors.primaryDark,
      });
    } catch (err) {
      setMobileVerifyError(
        err instanceof Error ? err.message : 'Unable to send verification OTP to email.'
      );
    } finally {
      setSendingMobileOtp(false);
    }
  };

  const handleVerifyMobile = async () => {
    if (verifyingMobile) return;
    setMobileVerifyError('');
    setVerifyingMobile(true);
    try {
      const updated = await verifyAndUpdateMobile({
        newMobile: newMobileInput,
        otp: mobileOtpInput,
      });
      const updated10 = extractPhone10(updated.phone);
      if (sameAsMobile && updated10) {
        setWhatsappNumber(updated10);
      }
      closeMobileEditor();
      showToast(`Mobile verified & updated to +91 ${updated10}`, {
        backgroundColor: AppColors.primaryDark,
      });
    } catch (err) {
      setMobileVerifyError(
        err instanceof Error ? err.message : 'Mobile verification failed.'
      );
    } finally {
      setVerifyingMobile(false);
    }
  };

  const openEmailEditor = () => {
    setEmailVerifyError('');
    setNewEmailInput(currentEmail);
    setEmailOtpSent(false);
    setEmailOtpInput('');
    setEditingEmail(true);
  };

  const closeEmailEditor = () => {
    setEditingEmail(false);
    setEmailOtpSent(false);
    setEmailOtpInput('');
    setEmailVerifyError('');
  };

  const handleSendEmailOtp = async () => {
    if (sendingEmailOtp) return;
    setEmailVerifyError('');
    setSendingEmailOtp(true);
    try {
      const res = await sendContactUpdateOtp({ target: 'email', newValue: newEmailInput });
      setEmailOtpSent(true);
      if (res.devOtp) {
        setEmailOtpInput(res.devOtp);
      }
      showToast(res.message || `Verification OTP sent to ${res.deliveredToEmail}`, {
        backgroundColor: AppColors.primaryDark,
      });
    } catch (err) {
      setEmailVerifyError(
        err instanceof Error ? err.message : 'Unable to send verification code.'
      );
    } finally {
      setSendingEmailOtp(false);
    }
  };

  const handleVerifyEmail = async () => {
    if (verifyingEmail) return;
    setEmailVerifyError('');
    setVerifyingEmail(true);
    try {
      const updated = await verifyAndUpdateEmail({
        newEmail: newEmailInput,
        otp: emailOtpInput,
      });
      closeEmailEditor();
      showToast(`Email verified & updated to ${updated.email}`, {
        backgroundColor: AppColors.primaryDark,
      });
    } catch (err) {
      setEmailVerifyError(
        err instanceof Error ? err.message : 'Email verification failed.'
      );
    } finally {
      setVerifyingEmail(false);
    }
  };

  const handleSave = async () => {
    if (saving) return;
    const cleanMobile = currentPhone10;
    const parsedAge = Number.parseInt(age, 10);

    if (cleanMobile.length !== 10) {
      setErrorText('Please verify your 10-digit mobile number first using Edit & Verify above.');
      return;
    }
    if (!Number.isFinite(parsedAge) || parsedAge < 1 || parsedAge > 120) {
      setErrorText('Please enter a valid age.');
      return;
    }
    if (!gender.trim()) {
      setErrorText('Please select your gender.');
      return;
    }

    const cleanWhatsapp = sameAsMobile ? cleanMobile : extractPhone10(whatsappNumber) || cleanMobile;
    const cleanPincode = pincode.replace(/\D/g, '').slice(0, 6);
    if (cleanPincode && cleanPincode.length !== 6) {
      setErrorText('Pincode must be 6 digits.');
      return;
    }

    setErrorText(null);
    setSaving(true);
    try {
      await savePatientProfile({
        name: name.trim() || user.name,
        mobile: cleanMobile,
        whatsappNumber: cleanWhatsapp,
        age: parsedAge,
        gender,
        bloodGroup,
        address: address.trim(),
        pincode: cleanPincode,
        city: user.city || selectedCity,
      });
      showToast('Profile details saved & synced!', {
        backgroundColor: AppColors.primaryDark,
      });
      onClose();
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to update profile. Please try again.';
      setErrorText(msg);
      showToast(msg, { backgroundColor: AppColors.error });
    } finally {
      setSaving(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.overlay}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <TouchableOpacity style={styles.backdrop} activeOpacity={1} onPress={onClose} />

      <View style={styles.sheet}>
        <View style={styles.handle} />

        <View style={styles.headerRow}>
          <View style={styles.titleWrap}>
            <MaterialIcons name="manage-accounts" size={22} color={AppColors.primaryDark} />
            <Text style={styles.title}>
              {isIncompleteProfile ? 'Complete Your Profile' : 'Edit Profile'}
            </Text>
          </View>
          <TouchableOpacity
            onPress={onClose}
            style={styles.closeBtn}
            accessibilityRole="button"
            accessibilityLabel="Close edit profile"
          >
            <MaterialIcons name="close" size={20} color={AppColors.textMedium} />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          {isIncompleteProfile ? (
            <View style={styles.noticeBanner}>
              <MaterialIcons name="info-outline" size={16} color={AppColors.primaryDark} />
              <Text style={styles.noticeText}>
                Verify your mobile number and complete your age & gender for faster bookings.
              </Text>
            </View>
          ) : null}

          {/* Immutable Patient ID */}
          <View style={styles.lockedIdCard}>
            <View style={styles.lockedIdLeft}>
              <MaterialIcons name="lock" size={16} color={AppColors.primaryDark} />
              <View style={{ marginLeft: 8, flex: 1 }}>
                <Text style={styles.lockedIdLabel}>Patient ID (Permanent)</Text>
                <Text style={styles.lockedIdVal}>
                  {lockedPatientId || 'Will be assigned upon Health Card registration'}
                </Text>
              </View>
            </View>
            <View style={styles.lockedTag}>
              <Text style={styles.lockedTagText}>Fixed</Text>
            </View>
          </View>

          {/* Mobile Number: Separate Edit & OTP Verify */}
          <View style={styles.contactCard}>
            <View style={styles.contactHeader}>
              <View style={{ flex: 1 }}>
                <View style={styles.contactTitleRow}>
                  <MaterialIcons name="phone-android" size={16} color={AppColors.primaryDark} />
                  <Text style={styles.contactTitle}>Mobile Number *</Text>
                  {currentPhone10.length === 10 ? (
                    <View style={styles.verifiedBadge}>
                      <Text style={styles.verifiedBadgeText}>Verified</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.contactValue}>
                  {currentPhone10.length === 10 ? `+91 ${currentPhone10}` : 'Not added yet'}
                </Text>
              </View>
              <TouchableOpacity
                onPress={editingMobile ? closeMobileEditor : openMobileEditor}
                style={styles.editVerifyBtn}
              >
                <Text style={styles.editVerifyBtnText}>
                  {editingMobile
                    ? 'Cancel'
                    : currentPhone10.length === 10
                    ? 'Edit & Verify'
                    : 'Add & Verify'}
                </Text>
              </TouchableOpacity>
            </View>

            {editingMobile ? (
              <View style={styles.verifyBox}>
                {currentEmail ? (
                  <>
                    <Text style={styles.otpHintText}>
                      OTP will be sent to your email: {currentEmail}
                    </Text>
                    <TextInput
                      value={newMobileInput}
                      onChangeText={(txt) => {
                        setNewMobileInput(txt.replace(/\D/g, '').slice(0, 10));
                        if (mobileVerifyError) setMobileVerifyError('');
                      }}
                      placeholder="Enter new 10-digit mobile number"
                      placeholderTextColor={AppColors.textLight}
                      keyboardType="phone-pad"
                      maxLength={10}
                      style={styles.input}
                    />

                    <TouchableOpacity
                      disabled={sendingMobileOtp}
                      onPress={() => void handleSendMobileOtp()}
                      style={[styles.otpActionBtn, sendingMobileOtp && styles.saveBtnDisabled]}
                    >
                      {sendingMobileOtp ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <Text style={styles.otpActionBtnText}>
                          {mobileOtpSent ? 'Resend OTP to Email' : 'Send OTP to Email'}
                        </Text>
                      )}
                    </TouchableOpacity>

                    {mobileOtpSent ? (
                      <View style={styles.otpEntryWrap}>
                        <TextInput
                          value={mobileOtpInput}
                          onChangeText={(txt) => {
                            setMobileOtpInput(txt.replace(/\D/g, '').slice(0, 6));
                            if (mobileVerifyError) setMobileVerifyError('');
                          }}
                          placeholder="Enter 6-digit Email OTP"
                          placeholderTextColor={AppColors.textLight}
                          keyboardType="number-pad"
                          maxLength={6}
                          style={styles.input}
                        />
                        <TouchableOpacity
                          disabled={verifyingMobile}
                          onPress={() => void handleVerifyMobile()}
                          style={[styles.confirmVerifyBtn, verifyingMobile && styles.saveBtnDisabled]}
                        >
                          {verifyingMobile ? (
                            <ActivityIndicator size="small" color="#FFFFFF" />
                          ) : (
                            <Text style={styles.otpActionBtnText}>
                              Verify Email OTP & Update Mobile
                            </Text>
                          )}
                        </TouchableOpacity>
                      </View>
                    ) : null}
                  </>
                ) : (
                  <View style={styles.emailRequiredBox}>
                    <Text style={styles.otpHintText}>
                      Add & verify your Email Address below first — OTPs are delivered only via
                      Email.
                    </Text>
                    <TouchableOpacity
                      onPress={() => {
                        closeMobileEditor();
                        openEmailEditor();
                      }}
                      style={styles.otpActionBtn}
                    >
                      <Text style={styles.otpActionBtnText}>Add & Verify Email First</Text>
                    </TouchableOpacity>
                  </View>
                )}

                {mobileVerifyError ? (
                  <Text style={styles.inlineError}>{mobileVerifyError}</Text>
                ) : null}
              </View>
            ) : null}
          </View>

          {/* Email Address: Separate Edit & Email OTP Verify */}
          <View style={styles.contactCard}>
            <View style={styles.contactHeader}>
              <View style={{ flex: 1 }}>
                <View style={styles.contactTitleRow}>
                  <MaterialIcons name="email" size={16} color={AppColors.primaryDark} />
                  <Text style={styles.contactTitle}>Email Address</Text>
                  {currentEmail ? (
                    <View style={styles.verifiedBadge}>
                      <Text style={styles.verifiedBadgeText}>Verified</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.contactValue}>{currentEmail || 'Not added yet'}</Text>
              </View>
              <TouchableOpacity
                onPress={editingEmail ? closeEmailEditor : openEmailEditor}
                style={styles.editVerifyBtn}
              >
                <Text style={styles.editVerifyBtnText}>
                  {editingEmail
                    ? 'Cancel'
                    : currentEmail
                    ? 'Edit & Verify'
                    : 'Add & Verify'}
                </Text>
              </TouchableOpacity>
            </View>

            {editingEmail ? (
              <View style={styles.verifyBox}>
                <TextInput
                  value={newEmailInput}
                  onChangeText={(txt) => {
                    setNewEmailInput(txt);
                    if (emailVerifyError) setEmailVerifyError('');
                  }}
                  placeholder="Enter new email address"
                  placeholderTextColor={AppColors.textLight}
                  keyboardType="email-address"
                  autoCapitalize="none"
                  style={styles.input}
                />

                <TouchableOpacity
                  disabled={sendingEmailOtp}
                  onPress={() => void handleSendEmailOtp()}
                  style={[styles.otpActionBtn, sendingEmailOtp && styles.saveBtnDisabled]}
                >
                  {sendingEmailOtp ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.otpActionBtnText}>
                      {emailOtpSent ? 'Resend Email OTP' : 'Send Email Verification OTP'}
                    </Text>
                  )}
                </TouchableOpacity>

                {emailOtpSent ? (
                  <View style={styles.otpEntryWrap}>
                    <TextInput
                      value={emailOtpInput}
                      onChangeText={(txt) => {
                        setEmailOtpInput(txt.replace(/\D/g, '').slice(0, 6));
                        if (emailVerifyError) setEmailVerifyError('');
                      }}
                      placeholder="Enter email verification OTP"
                      placeholderTextColor={AppColors.textLight}
                      keyboardType="number-pad"
                      maxLength={6}
                      style={styles.input}
                    />
                    <TouchableOpacity
                      disabled={verifyingEmail}
                      onPress={() => void handleVerifyEmail()}
                      style={[styles.confirmVerifyBtn, verifyingEmail && styles.saveBtnDisabled]}
                    >
                      {verifyingEmail ? (
                        <ActivityIndicator size="small" color="#FFFFFF" />
                      ) : (
                        <Text style={styles.otpActionBtnText}>Verify & Update Email</Text>
                      )}
                    </TouchableOpacity>
                  </View>
                ) : null}

                {emailVerifyError ? (
                  <Text style={styles.inlineError}>{emailVerifyError}</Text>
                ) : null}
              </View>
            ) : null}
          </View>

          <Text style={styles.label}>Full Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Enter full name"
            placeholderTextColor={AppColors.textLight}
            style={styles.input}
          />

          <View style={styles.whatsappHeader}>
            <Text style={styles.label}>WhatsApp Number</Text>
            <TouchableOpacity
              onPress={() => {
                const next = !sameAsMobile;
                setSameAsMobile(next);
                if (next) setWhatsappNumber(currentPhone10);
              }}
              style={styles.sameToggle}
            >
              <MaterialIcons
                name={sameAsMobile ? 'check-box' : 'check-box-outline-blank'}
                size={18}
                color={AppColors.primaryEmerald}
              />
              <Text style={styles.sameToggleText}>Same as mobile</Text>
            </TouchableOpacity>
          </View>
          <TextInput
            value={sameAsMobile ? currentPhone10 : whatsappNumber}
            editable={!sameAsMobile}
            onChangeText={(txt) => setWhatsappNumber(txt.replace(/\D/g, '').slice(0, 10))}
            placeholder="10-digit WhatsApp number"
            placeholderTextColor={AppColors.textLight}
            keyboardType="phone-pad"
            maxLength={10}
            style={[styles.input, sameAsMobile && styles.inputDisabled]}
          />

          <View style={styles.rowTwo}>
            <View style={{ flex: 1, marginRight: 10 }}>
              <Text style={styles.label}>Age *</Text>
              <TextInput
                value={age}
                onChangeText={(txt) => setAge(txt.replace(/\D/g, '').slice(0, 3))}
                placeholder="Age"
                placeholderTextColor={AppColors.textLight}
                keyboardType="number-pad"
                maxLength={3}
                style={styles.input}
              />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.label}>Pincode</Text>
              <TextInput
                value={pincode}
                onChangeText={(txt) => setPincode(txt.replace(/\D/g, '').slice(0, 6))}
                placeholder="e.g. 226010"
                placeholderTextColor={AppColors.textLight}
                keyboardType="number-pad"
                maxLength={6}
                style={styles.input}
              />
            </View>
          </View>

          <Text style={styles.label}>Gender *</Text>
          <View style={styles.chipRow}>
            {GENDERS.map((g) => {
              const active = gender.toLowerCase() === g.toLowerCase();
              return (
                <TouchableOpacity
                  key={g}
                  onPress={() => setGender(g)}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{g}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Blood Group</Text>
          <View style={styles.chipWrap}>
            {BLOOD_GROUPS.map((bg) => {
              const active = bloodGroup === bg;
              return (
                <TouchableOpacity
                  key={bg}
                  onPress={() => setBloodGroup(active ? '' : bg)}
                  style={[styles.bloodChip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>{bg}</Text>
                </TouchableOpacity>
              );
            })}
          </View>

          <Text style={styles.label}>Address</Text>
          <TextInput
            value={address}
            onChangeText={setAddress}
            placeholder="House / Flat No., Area, Landmark"
            placeholderTextColor={AppColors.textLight}
            multiline
            numberOfLines={2}
            style={[styles.input, styles.textArea]}
          />

          {errorText ? <Text style={styles.errorText}>{errorText}</Text> : null}

          <TouchableOpacity
            activeOpacity={0.85}
            disabled={saving}
            onPress={() => void handleSave()}
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <MaterialIcons name="save" size={18} color="#FFFFFF" />
                <Text style={styles.saveBtnText}>Save Profile Details</Text>
              </>
            )}
          </TouchableOpacity>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.48)',
    justifyContent: 'flex-end',
  },
  backdrop: {
    flex: 1,
  },
  sheet: {
    maxHeight: '92%',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 20,
    ...createShadow('#000000', 0.16, 12, -2, 6),
  },
  handle: {
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: '#CBD5E1',
    alignSelf: 'center',
    marginBottom: 12,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  titleWrap: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  title: {
    fontFamily: FontFamily.extraBold,
    fontSize: 17,
    color: AppColors.textDark,
    marginLeft: 8,
  },
  closeBtn: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: AppColors.searchBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollContent: {
    paddingBottom: 16,
  },
  noticeBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.mintSoft,
    borderWidth: 1,
    borderColor: AppColors.mintStroke,
    borderRadius: 12,
    padding: 10,
    marginBottom: 10,
  },
  noticeText: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: AppColors.primaryDark,
    marginLeft: 8,
    lineHeight: 17,
  },
  lockedIdCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F8FAFC',
    borderWidth: 1,
    borderColor: AppColors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 10,
  },
  lockedIdLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  lockedIdLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11,
    color: AppColors.textMedium,
  },
  lockedIdVal: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: AppColors.textDark,
    marginTop: 1,
  },
  lockedTag: {
    backgroundColor: '#E2E8F0',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 3,
  },
  lockedTagText: {
    fontFamily: FontFamily.bold,
    fontSize: 10.5,
    color: AppColors.textMedium,
  },
  contactCard: {
    backgroundColor: AppColors.mintBackground,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  contactHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  contactTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
  },
  contactTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: AppColors.textDark,
  },
  verifiedBadge: {
    backgroundColor: '#DCFCE7',
    borderRadius: 8,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  verifiedBadgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    color: AppColors.primaryDark,
  },
  contactValue: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    color: AppColors.primaryDark,
    marginTop: 3,
  },
  editVerifyBtn: {
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: AppColors.primaryEmerald,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  editVerifyBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 11.5,
    color: AppColors.primaryDark,
  },
  verifyBox: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: AppColors.mintBorder,
    gap: 8,
  },
  otpActionBtn: {
    backgroundColor: AppColors.primaryDark,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
  },
  confirmVerifyBtn: {
    backgroundColor: AppColors.primaryEmerald,
    borderRadius: 10,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 8,
  },
  otpActionBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 12.5,
    color: '#FFFFFF',
  },
  otpEntryWrap: {
    marginTop: 2,
  },
  inlineError: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11.5,
    color: AppColors.error,
  },
  otpHintText: {
    fontFamily: FontFamily.medium,
    fontSize: 11.5,
    color: AppColors.textMedium,
  },
  emailRequiredBox: {
    gap: 8,
  },
  label: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.textMedium,
    marginTop: 10,
    marginBottom: 5,
  },
  input: {
    backgroundColor: AppColors.inputBg,
    borderWidth: 1,
    borderColor: AppColors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: FontFamily.regular,
    fontSize: 13.5,
    color: AppColors.textDark,
  },
  inputDisabled: {
    opacity: 0.7,
  },
  textArea: {
    minHeight: 62,
    textAlignVertical: 'top',
  },
  whatsappHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sameToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 6,
  },
  sameToggleText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: AppColors.primaryEmerald,
    marginLeft: 4,
  },
  rowTwo: {
    flexDirection: 'row',
  },
  chipRow: {
    flexDirection: 'row',
    gap: 8,
  },
  chipWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  chip: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AppColors.border,
    backgroundColor: AppColors.inputBg,
    alignItems: 'center',
  },
  bloodChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AppColors.border,
    backgroundColor: AppColors.inputBg,
  },
  chipActive: {
    backgroundColor: AppColors.primaryEmerald,
    borderColor: AppColors.primaryEmerald,
  },
  chipText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12.5,
    color: AppColors.textMedium,
  },
  chipTextActive: {
    color: '#FFFFFF',
  },
  errorText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.error,
    marginTop: 10,
  },
  saveBtn: {
    marginTop: 16,
    backgroundColor: AppColors.primaryEmerald,
    borderRadius: 14,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  saveBtnDisabled: {
    opacity: 0.7,
  },
  saveBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 14.5,
    color: '#FFFFFF',
    marginLeft: 8,
  },
});
