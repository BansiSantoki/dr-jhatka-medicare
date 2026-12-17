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
import { useProfilePhoneField } from '../hooks/useProfilePhoneField';
import { extractPhone10 } from '../utils/profileUtils';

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
  const { user, selectedCity, savePatientProfile, showToast } = useApp();

  const initialName = user.name && user.name !== 'Patient' ? user.name : '';
  const { phone: mobile, setPhone: setMobile } = useProfilePhoneField();
  const initialWhatsapp = extractPhone10(user.whatsappNumber) || extractPhone10(user.phone);

  const [name, setName] = useState(initialName);
  const [whatsappNumber, setWhatsappNumber] = useState(initialWhatsapp);
  const [sameAsMobile, setSameAsMobile] = useState(
    !user.whatsappNumber || initialWhatsapp === extractPhone10(user.phone)
  );
  const [age, setAge] = useState(user.age !== undefined ? String(user.age) : '');
  const [gender, setGender] = useState(user.gender || 'Male');
  const [bloodGroup, setBloodGroup] = useState(user.bloodGroup || '');
  const [address, setAddress] = useState(user.address || '');
  const [pincode, setPincode] = useState(user.pincode || '');
  const [errorText, setErrorText] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    if (saving) return;
    const cleanMobile = extractPhone10(mobile);
    const parsedAge = Number.parseInt(age, 10);

    if (cleanMobile.length !== 10) {
      setErrorText('Please enter a valid 10-digit mobile number.');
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
      showToast('Profile updated & synced successfully!', {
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
          {isIncompleteProfile && (
            <View style={styles.noticeBanner}>
              <MaterialIcons name="info-outline" size={16} color={AppColors.primaryDark} />
              <Text style={styles.noticeText}>
                Add your 10-digit mobile number, age, and gender for faster bookings and live alerts.
              </Text>
            </View>
          )}

          <Text style={styles.label}>Full Name</Text>
          <TextInput
            value={name}
            onChangeText={setName}
            placeholder="Enter full name"
            placeholderTextColor={AppColors.textLight}
            style={styles.input}
          />

          <Text style={styles.label}>10-Digit Mobile Number *</Text>
          <TextInput
            value={mobile}
            onChangeText={(txt) => {
              const cleaned = txt.replace(/\D/g, '').slice(0, 10);
              setMobile(cleaned);
              if (sameAsMobile) setWhatsappNumber(cleaned);
            }}
            placeholder="10-digit mobile number"
            placeholderTextColor={AppColors.textLight}
            keyboardType="phone-pad"
            maxLength={10}
            style={styles.input}
          />

          <View style={styles.whatsappHeader}>
            <Text style={styles.label}>WhatsApp Number</Text>
            <TouchableOpacity
              onPress={() => {
                const next = !sameAsMobile;
                setSameAsMobile(next);
                if (next) setWhatsappNumber(extractPhone10(mobile));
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
            value={sameAsMobile ? mobile : whatsappNumber}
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
            onPress={handleSave}
            style={[styles.saveBtn, saving && styles.saveBtnDisabled]}
          >
            {saving ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <>
                <MaterialIcons name="save" size={18} color="#FFFFFF" />
                <Text style={styles.saveBtnText}>Save Profile</Text>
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
    maxHeight: '90%',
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
    marginBottom: 8,
  },
  noticeText: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: AppColors.primaryDark,
    marginLeft: 8,
    lineHeight: 17,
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
