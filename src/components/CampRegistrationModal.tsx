import React, { useState } from 'react';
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
import { MaterialIcons } from '@expo/vector-icons';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { useProfilePhoneField } from '../hooks/useProfilePhoneField';
import { BackendCampItem, CampRegistrationResponse, contentApi } from '../services/contentApi';

const DEMO_PATIENT_ID = 'DJM-PT-000001';

interface CampRegistrationModalProps {
  camp: BackendCampItem | null;
  visible: boolean;
  isRegistered: boolean;
  onClose: () => void;
  onRegistered: (campId: string, response: CampRegistrationResponse) => void;
}

export const CampRegistrationModal: React.FC<CampRegistrationModalProps> = ({
  camp,
  visible,
  isRegistered,
  onClose,
  onRegistered,
}) => {
  if (!camp || !visible) return null;

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <CampRegistrationSheet
        key={camp.campId}
        camp={camp}
        isRegistered={isRegistered}
        onClose={onClose}
        onRegistered={onRegistered}
      />
    </Modal>
  );
};

interface CampRegistrationSheetProps {
  camp: BackendCampItem;
  isRegistered: boolean;
  onClose: () => void;
  onRegistered: (campId: string, response: CampRegistrationResponse) => void;
}

const CampRegistrationSheet: React.FC<CampRegistrationSheetProps> = ({
  camp,
  isRegistered,
  onClose,
  onRegistered,
}) => {
  const { user, healthCard, showToast, refreshNotifications } = useApp();

  const resolvedPatientId =
    user.patientId && user.patientId !== DEMO_PATIENT_ID
      ? user.patientId
      : healthCard.patientId && healthCard.patientId !== DEMO_PATIENT_ID
        ? healthCard.patientId
        : undefined;

  const initialName =
    user.name && user.name !== 'Patient'
      ? user.name
      : resolvedPatientId && healthCard.name && healthCard.name !== 'Pintu Singh'
        ? healthCard.name
        : '';

  const [name, setName] = useState(initialName);
  const { phone: mobile, setPhone: setMobile } = useProfilePhoneField();
  const [notes, setNotes] = useState('');
  const [errorText, setErrorText] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (submitting) return;
    const cleanName = name.trim();
    const cleanMobile = mobile.replace(/\D/g, '').slice(-10);

    if (!cleanName) {
      setErrorText('Please enter participant full name.');
      return;
    }
    if (cleanMobile.length !== 10) {
      setErrorText('Please enter a valid 10-digit mobile number.');
      return;
    }

    setErrorText(null);
    setSubmitting(true);
    try {
      const res = await contentApi.registerForCamp({
        campId: camp.campId,
        patientId: resolvedPatientId,
        name: cleanName,
        mobile: cleanMobile,
        notes: notes.trim() || undefined,
      });

      if (!res?.success) {
        throw new Error(res?.message || 'Unable to register for this health camp.');
      }

      onRegistered(camp.campId, res);
      refreshNotifications();

      showToast(
        res.alreadyRegistered
          ? res.message || 'You are already registered for this Free Health Camp!'
          : res.message || 'Successfully registered for Free Health Camp!',
        { backgroundColor: AppColors.primaryDark }
      );
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to register right now. Please try again.';
      setErrorText(msg);
      showToast(msg, { backgroundColor: AppColors.error });
    } finally {
      setSubmitting(false);
    }
  };

  const staffList = Array.isArray(camp.assignedStaff)
    ? camp.assignedStaff.filter((s) => s && s.name)
    : [];
  const registeredCount = camp.totalRegistered ?? 0;

  return (
    <KeyboardAvoidingView
      style={styles.overlay}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <TouchableOpacity style={styles.backdropDismiss} activeOpacity={1} onPress={onClose} />

      <View style={styles.sheet}>
        <View style={styles.sheetHandle} />

        <View style={styles.headerRow}>
          <View style={styles.freeBadge}>
            <MaterialIcons name="event-available" size={14} color={AppColors.primaryDark} />
            <Text style={styles.freeBadgeText}>{camp.campType || 'FREE HEALTH CAMP'}</Text>
          </View>
          <TouchableOpacity
            onPress={onClose}
            style={styles.closeBtn}
            accessibilityRole="button"
            accessibilityLabel="Close camp registration"
          >
            <MaterialIcons name="close" size={20} color={AppColors.textMedium} />
          </TouchableOpacity>
        </View>

        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={styles.scrollContent}
        >
          {camp.imageUrl ? (
            <Image source={{ uri: camp.imageUrl }} style={styles.heroImg} resizeMode="cover" />
          ) : null}

          <Text style={styles.title}>{camp.name}</Text>

          <View style={styles.infoBox}>
            <View style={styles.infoRow}>
              <MaterialIcons name="calendar-today" size={16} color={AppColors.primaryEmerald} />
              <Text style={styles.infoText}>
                {camp.date}
                {camp.time ? `  •  ${camp.time}` : ''}
              </Text>
            </View>
            <View style={styles.infoRow}>
              <MaterialIcons name="location-on" size={16} color={AppColors.primaryEmerald} />
              <Text style={styles.infoText}>{camp.address || camp.location}</Text>
            </View>
            {registeredCount > 0 && (
              <View style={styles.infoRow}>
                <MaterialIcons name="groups" size={16} color={AppColors.primaryEmerald} />
                <Text style={styles.infoText}>
                  {camp.targetPatients
                    ? `${registeredCount} / ${camp.targetPatients} patients registered`
                    : `${registeredCount} patients registered`}
                </Text>
              </View>
            )}
          </View>

          {!!camp.description && <Text style={styles.description}>{camp.description}</Text>}

          {staffList.length > 0 && (
            <View style={styles.staffSection}>
              <Text style={styles.sectionLabel}>Medical Team at Camp</Text>
              {staffList.map((member, index) => (
                <View key={`${member.name}_${index}`} style={styles.staffRow}>
                  <MaterialIcons name="medical-services" size={14} color={AppColors.primaryDark} />
                  <Text style={styles.staffName}>
                    {member.name}
                    {member.role ? ` — ${member.role}` : ''}
                  </Text>
                </View>
              ))}
            </View>
          )}

          <View style={styles.divider} />

          {isRegistered ? (
            <View style={styles.confirmedBox}>
              <View style={styles.confirmedIconCircle}>
                <MaterialIcons name="verified" size={28} color={AppColors.primaryDark} />
              </View>
              <Text style={styles.confirmedTitle}>Registration Confirmed</Text>
              <Text style={styles.confirmedBody}>
                You are registered for this Free Health Camp. Please carry your Digital Health
                Card ID or registered mobile number at the venue.
              </Text>
              <TouchableOpacity activeOpacity={0.85} onPress={onClose} style={styles.doneBtn}>
                <Text style={styles.doneBtnText}>Done</Text>
              </TouchableOpacity>
            </View>
          ) : (
            <View>
              <Text style={styles.formHeading}>Quick Free Registration</Text>

              {Boolean(resolvedPatientId) && (
                <View style={styles.linkedCardPill}>
                  <MaterialIcons name="badge" size={15} color={AppColors.primaryDark} />
                  <Text style={styles.linkedCardText}>
                    Health Card Linked: {resolvedPatientId}
                  </Text>
                </View>
              )}

              <Text style={styles.inputLabel}>Patient Full Name *</Text>
              <TextInput
                value={name}
                onChangeText={setName}
                placeholder="Enter full name"
                placeholderTextColor={AppColors.textLight}
                style={styles.input}
              />

              <Text style={styles.inputLabel}>10-Digit Mobile Number *</Text>
              <TextInput
                value={mobile}
                onChangeText={(txt) => setMobile(txt.replace(/\D/g, '').slice(0, 10))}
                placeholder="Enter 10-digit mobile number"
                placeholderTextColor={AppColors.textLight}
                keyboardType="phone-pad"
                maxLength={10}
                style={styles.input}
              />

              <Text style={styles.inputLabel}>Health Concern / Note (Optional)</Text>
              <TextInput
                value={notes}
                onChangeText={setNotes}
                placeholder="e.g. BP & Sugar checkup, Knee pain consultation"
                placeholderTextColor={AppColors.textLight}
                multiline
                numberOfLines={2}
                style={[styles.input, styles.textArea]}
              />

              {errorText ? <Text style={styles.errorText}>{errorText}</Text> : null}

              <TouchableOpacity
                activeOpacity={0.85}
                disabled={submitting}
                onPress={handleSubmit}
                style={[styles.submitBtn, submitting && styles.submitBtnDisabled]}
              >
                {submitting ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <>
                    <MaterialIcons name="how-to-reg" size={18} color="#FFFFFF" />
                    <Text style={styles.submitBtnText}>Confirm Free Registration</Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}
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
  backdropDismiss: {
    flex: 1,
  },
  sheet: {
    maxHeight: '88%',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: 18,
    paddingTop: 10,
    paddingBottom: 20,
    ...createShadow('#000000', 0.16, 12, -2, 6),
  },
  sheetHandle: {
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
  freeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.mintIconBg,
    borderRadius: 16,
    paddingHorizontal: 10,
    paddingVertical: 5,
    flexShrink: 1,
    marginRight: 8,
  },
  freeBadgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    color: AppColors.primaryDark,
    marginLeft: 5,
    flexShrink: 1,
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
    paddingBottom: 14,
  },
  heroImg: {
    width: '100%',
    height: 155,
    borderRadius: 14,
    marginBottom: 12,
    backgroundColor: AppColors.mintBackground,
  },
  title: {
    fontFamily: FontFamily.extraBold,
    fontSize: 18,
    color: '#00582B',
    lineHeight: 24,
    marginBottom: 10,
  },
  infoBox: {
    backgroundColor: AppColors.mintSoft,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.mintStroke,
    padding: 12,
    gap: 8,
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  infoText: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 12.5,
    color: AppColors.textDark,
    marginLeft: 8,
    lineHeight: 17,
  },
  description: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    lineHeight: 19,
    color: AppColors.textMedium,
    marginBottom: 10,
  },
  staffSection: {
    backgroundColor: AppColors.inputBg,
    borderRadius: 12,
    padding: 10,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  sectionLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: AppColors.textDark,
    marginBottom: 6,
  },
  staffRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  staffName: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: AppColors.textMedium,
    marginLeft: 6,
  },
  divider: {
    height: 1,
    backgroundColor: AppColors.border,
    marginVertical: 14,
  },
  confirmedBox: {
    backgroundColor: AppColors.mintBackground,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintStroke,
    padding: 16,
    alignItems: 'center',
  },
  confirmedIconCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    backgroundColor: AppColors.mintIconBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 10,
  },
  confirmedTitle: {
    fontFamily: FontFamily.extraBold,
    fontSize: 16,
    color: AppColors.primaryDark,
    marginBottom: 6,
  },
  confirmedBody: {
    fontFamily: FontFamily.regular,
    fontSize: 12.5,
    color: AppColors.textMedium,
    textAlign: 'center',
    lineHeight: 18,
    marginBottom: 14,
  },
  doneBtn: {
    width: '100%',
    backgroundColor: AppColors.primaryEmerald,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
  },
  doneBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: '#FFFFFF',
  },
  formHeading: {
    fontFamily: FontFamily.extraBold,
    fontSize: 15,
    color: AppColors.textDark,
    marginBottom: 8,
  },
  linkedCardPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.mintIconBg,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 7,
    marginBottom: 10,
  },
  linkedCardText: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: AppColors.primaryDark,
    marginLeft: 6,
  },
  inputLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.textMedium,
    marginBottom: 5,
    marginTop: 6,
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
  textArea: {
    minHeight: 62,
    textAlignVertical: 'top',
  },
  errorText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.error,
    marginTop: 8,
  },
  submitBtn: {
    marginTop: 14,
    backgroundColor: AppColors.primaryEmerald,
    borderRadius: 14,
    paddingVertical: 13,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    ...createShadow(AppColors.primaryEmerald, 0.25, 6, 2, 3),
  },
  submitBtnDisabled: {
    opacity: 0.7,
  },
  submitBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 14.5,
    color: '#FFFFFF',
    marginLeft: 8,
  },
});
