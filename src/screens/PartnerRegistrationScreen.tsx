import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { AppColors, AppGradients } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { useRecaptcha } from '../context/RecaptchaContext';
import { useProfilePhoneField } from '../hooks/useProfilePhoneField';
import { RootStackParamList } from '../navigation/types';
import { BackendPartnerRegistration, contentApi } from '../services/contentApi';
import { formatDdMmmYyyy } from '../utils/dateUtils';
import { extractPhone10, resolveProfilePhone10 } from '../utils/profileUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'PartnerRegistration'>;

const PARTNER_TYPES = [
  'Doctor',
  'Physiotherapist',
  'Nurse / Attendant',
  'Hospital Partner',
  'Diagnostic Lab',
  'Ambulance Operator',
];

function getStatusColors(status: string): { bg: string; text: string } {
  const s = status.trim().toLowerCase();
  if (s === 'approved') return { bg: '#DCFCE7', text: '#006837' };
  if (s === 'reviewed') return { bg: '#E0F2FE', text: '#0369A1' };
  if (s === 'rejected') return { bg: '#FEE2E2', text: '#DC2626' };
  return { bg: '#FEF3C7', text: '#B45309' };
}

export const PartnerRegistrationScreen: React.FC<Props> = ({ navigation, route }) => {
  const initialType = route.params?.initialType;
  const initialTab = route.params?.initialTab ?? 'apply';

  const { user, healthCard, selectedCity, showToast } = useApp();
  const { requestRecaptchaToken } = useRecaptcha();
  const profilePhone = resolveProfilePhone10(user, healthCard);

  const [activeTab, setActiveTab] = useState<'apply' | 'directory'>(initialTab);
  const [partnerType, setPartnerType] = useState(
    initialType && PARTNER_TYPES.includes(initialType) ? initialType : PARTNER_TYPES[0]
  );
  const [name, setName] = useState(user.name && user.name !== 'Patient' ? user.name : '');
  const { phone, setPhone, resetPhoneToProfile } = useProfilePhoneField(profilePhone);
  const [email, setEmail] = useState(user.email || '');
  const [location, setLocation] = useState(selectedCity || 'Lucknow');
  const [experience, setExperience] = useState('');
  const [bio, setBio] = useState('');
  const [idFile, setIdFile] = useState<{ uri: string; name: string; mimeType: string } | null>(
    null
  );
  const [submitting, setSubmitting] = useState(false);

  const [partners, setPartners] = useState<BackendPartnerRegistration[]>([]);
  const [loadingDirectory, setLoadingDirectory] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [statusLookupPhone, setStatusLookupPhone] = useState(profilePhone);
  const [directoryFilterType, setDirectoryFilterType] = useState('All');

  const fetchPartners = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    try {
      const list = await contentApi.getPartners();
      setPartners(list);
    } catch {
      // ignore offline failure
    } finally {
      setLoadingDirectory(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    contentApi
      .getPartners()
      .then((list) => {
        if (!active) return;
        setPartners(list);
        setLoadingDirectory(false);
      })
      .catch(() => {
        if (active) setLoadingDirectory(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const pickDocumentPhoto = async (source: 'camera' | 'gallery') => {
    try {
      const perm =
        source === 'camera'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        showToast(
          source === 'camera'
            ? 'Camera permission is required to capture your ID.'
            : 'Gallery permission is required to choose your ID.',
          { backgroundColor: AppColors.error }
        );
        return;
      }
      const res =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.75 })
          : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.75 });

      if (res.canceled || !res.assets?.length) return;
      const asset = res.assets[0];
      setIdFile({
        uri: asset.uri,
        name: asset.fileName || `partner_id_${Date.now()}.jpg`,
        mimeType: asset.mimeType || 'image/jpeg',
      });
    } catch {
      showToast('Could not attach document image.', { backgroundColor: AppColors.error });
    }
  };

  const handleSubmit = async () => {
    if (submitting) return;
    const cleanPhone = extractPhone10(phone);
    if (!name.trim()) {
      showToast('Please enter your full name or organization name.', {
        backgroundColor: AppColors.error,
      });
      return;
    }
    if (cleanPhone.length !== 10) {
      showToast('Please enter a valid 10-digit contact mobile number.', {
        backgroundColor: AppColors.error,
      });
      return;
    }
    if (!location.trim()) {
      showToast('Please enter your city or service area.', {
        backgroundColor: AppColors.error,
      });
      return;
    }

    const captcha = await requestRecaptchaToken();
    if (!captcha.success || !captcha.token) {
      showToast(
        captcha.cancelled
          ? 'Human verification cancelled.'
          : captcha.error || 'Please complete reCAPTCHA verification.',
        { backgroundColor: AppColors.error }
      );
      return;
    }

    setSubmitting(true);
    try {
      const created = await contentApi.registerPartner({
        name: name.trim(),
        phone: cleanPhone,
        email: email.trim() || undefined,
        location: location.trim(),
        experience: experience.trim() || undefined,
        bio: bio.trim() || undefined,
        type: partnerType,
        recaptchaToken: captcha.token,
        idFile: idFile || undefined,
      });

      setStatusLookupPhone(cleanPhone);
      setPartners((prev) => [created, ...prev]);
      setExperience('');
      setBio('');
      setIdFile(null);
      resetPhoneToProfile();
      setActiveTab('directory');
      showToast('Partner application submitted! Track your status below.', {
        backgroundColor: AppColors.primaryDark,
      });
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to submit partner application.',
        { backgroundColor: AppColors.error }
      );
    } finally {
      setSubmitting(false);
    }
  };

  const myApplications = useMemo(() => {
    const cleanLookup = extractPhone10(statusLookupPhone);
    if (!cleanLookup) return [];
    return partners.filter((p) => extractPhone10(p.phone) === cleanLookup);
  }, [partners, statusLookupPhone]);

  const approvedPartners = useMemo(() => {
    return partners.filter((p) => {
      if ((p.status || '').toLowerCase() !== 'approved') return false;
      if (directoryFilterType === 'All') return true;
      return p.type === directoryFilterType;
    });
  }, [directoryFilterType, partners]);

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={AppColors.textDark} />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Partners & Join Us</Text>
      </View>

      {/* Top Tabs */}
      <View style={styles.tabRow}>
        <TouchableOpacity
          onPress={() => setActiveTab('apply')}
          style={[styles.tabBtn, activeTab === 'apply' && styles.tabBtnActive]}
        >
          <Text style={[styles.tabText, activeTab === 'apply' && styles.tabTextActive]}>
            Join Network
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          onPress={() => setActiveTab('directory')}
          style={[styles.tabBtn, activeTab === 'directory' && styles.tabBtnActive]}
        >
          <Text style={[styles.tabText, activeTab === 'directory' && styles.tabTextActive]}>
            Network & Status
          </Text>
        </TouchableOpacity>
      </View>

      {activeTab === 'apply' ? (
        <KeyboardAvoidingView
          style={{ flex: 1 }}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <ScrollView
            showsVerticalScrollIndicator={false}
            keyboardShouldPersistTaps="handled"
            contentContainerStyle={styles.formPad}
          >
            <LinearGradient
              colors={AppGradients.heroCard}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroCard}
            >
              <MaterialIcons name="handshake" size={34} color="#FFFFFF" />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.heroTitle}>Partner With Dr Jhatka Medicare</Text>
                <Text style={styles.heroSub}>
                  Doctors, Physiotherapists, Nurses, Labs, Hospitals & Ambulance Providers
                </Text>
              </View>
            </LinearGradient>

            <Text style={styles.fieldLabel}>Partner Category *</Text>
            <View style={styles.chipsWrap}>
              {PARTNER_TYPES.map((type) => {
                const selected = partnerType === type;
                return (
                  <TouchableOpacity
                    key={type}
                    onPress={() => setPartnerType(type)}
                    style={[styles.chip, selected && styles.chipActive]}
                  >
                    <Text style={[styles.chipText, selected && styles.chipTextActive]}>{type}</Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.fieldLabel}>Full Name / Facility Name *</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="e.g. Dr. Amit Verma / Lifeline Diagnostics"
              placeholderTextColor={AppColors.textLight}
              style={styles.input}
            />

            <Text style={styles.fieldLabel}>Contact Mobile Number *</Text>
            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="10-digit mobile number"
              placeholderTextColor={AppColors.textLight}
              keyboardType="phone-pad"
              style={styles.input}
            />

            <Text style={styles.fieldLabel}>Email Address</Text>
            <TextInput
              value={email}
              onChangeText={setEmail}
              placeholder="email@example.com"
              placeholderTextColor={AppColors.textLight}
              keyboardType="email-address"
              autoCapitalize="none"
              style={styles.input}
            />

            <Text style={styles.fieldLabel}>City / Area Covered *</Text>
            <TextInput
              value={location}
              onChangeText={setLocation}
              placeholder="e.g. Gomti Nagar, Lucknow"
              placeholderTextColor={AppColors.textLight}
              style={styles.input}
            />

            <Text style={styles.fieldLabel}>Experience / Registration Info</Text>
            <TextInput
              value={experience}
              onChangeText={setExperience}
              placeholder="e.g. 6 Years BPT / NABL Accredited Lab"
              placeholderTextColor={AppColors.textLight}
              style={styles.input}
            />

            <Text style={styles.fieldLabel}>Services & Bio</Text>
            <TextInput
              value={bio}
              onChangeText={setBio}
              placeholder="Briefly describe your specialization, timings, or facilities..."
              placeholderTextColor={AppColors.textLight}
              multiline
              numberOfLines={3}
              style={[styles.input, { minHeight: 84, textAlignVertical: 'top' }]}
            />

            <Text style={styles.fieldLabel}>ID / License Proof (Optional)</Text>
            <View style={styles.uploadRow}>
              <TouchableOpacity
                onPress={() => void pickDocumentPhoto('camera')}
                style={styles.uploadChipBtn}
              >
                <MaterialIcons name="photo-camera" size={16} color={AppColors.primaryDark} />
                <Text style={styles.uploadChipText}>Camera</Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => void pickDocumentPhoto('gallery')}
                style={styles.uploadChipBtn}
              >
                <MaterialIcons name="photo-library" size={16} color={AppColors.primaryDark} />
                <Text style={styles.uploadChipText}>Gallery</Text>
              </TouchableOpacity>
            </View>

            {idFile ? (
              <View style={styles.attachedPill}>
                <MaterialIcons name="attach-file" size={16} color={AppColors.primaryDark} />
                <Text style={styles.attachedText} numberOfLines={1}>
                  {idFile.name}
                </Text>
                <TouchableOpacity onPress={() => setIdFile(null)}>
                  <MaterialIcons name="close" size={16} color={AppColors.error} />
                </TouchableOpacity>
              </View>
            ) : null}

            <TouchableOpacity
              disabled={submitting}
              onPress={() => void handleSubmit()}
              style={[styles.submitBtn, submitting && { opacity: 0.7 }]}
            >
              {submitting ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.submitText}>Verify & Submit Application</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
        </KeyboardAvoidingView>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.formPad}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => void fetchPartners(true)}
              colors={[AppColors.primaryDark]}
              tintColor={AppColors.primaryDark}
            />
          }
        >
          {/* Application Status Lookup */}
          <View style={styles.lookupCard}>
            <Text style={styles.lookupTitle}>Check Your Application Status</Text>
            <Text style={styles.lookupSub}>
              Enter the 10-digit mobile number used when submitting your partner request.
            </Text>
            <TextInput
              value={statusLookupPhone}
              onChangeText={setStatusLookupPhone}
              placeholder="10-digit mobile number"
              placeholderTextColor={AppColors.textLight}
              keyboardType="phone-pad"
              maxLength={14}
              style={[styles.input, { marginBottom: 8, backgroundColor: '#FFFFFF' }]}
            />
            {extractPhone10(statusLookupPhone).length === 10 ? (
              myApplications.length === 0 ? (
                <Text style={styles.noMatchText}>
                  No partner application found for +91 {extractPhone10(statusLookupPhone)}.
                </Text>
              ) : (
                myApplications.map((app) => {
                  const pill = getStatusColors(app.status || 'Pending');
                  return (
                    <View key={app._id} style={styles.statusItem}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.statusItemName}>{app.name}</Text>
                        <Text style={styles.statusItemMeta}>
                          {app.type} · {app.location}
                        </Text>
                        <Text style={styles.statusItemDate}>
                          Applied {formatDdMmmYyyy(app.createdAt)}
                        </Text>
                      </View>
                      <View style={[styles.statusBadge, { backgroundColor: pill.bg }]}>
                        <Text style={[styles.statusBadgeText, { color: pill.text }]}>
                          {app.status || 'Pending'}
                        </Text>
                      </View>
                    </View>
                  );
                })
              )
            ) : null}
          </View>

          <Text style={styles.sectionTitle}>Verified Partner Network</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={{ gap: 8, paddingBottom: 12 }}
          >
            {['All', ...PARTNER_TYPES].map((type) => {
              const selected = directoryFilterType === type;
              return (
                <TouchableOpacity
                  key={type}
                  onPress={() => setDirectoryFilterType(type)}
                  style={[styles.chip, selected && styles.chipActive]}
                >
                  <Text style={[styles.chipText, selected && styles.chipTextActive]}>{type}</Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {loadingDirectory ? (
            <View style={styles.emptyBox}>
              <ActivityIndicator size="large" color={AppColors.primaryDark} />
              <Text style={styles.emptyText}>Loading partner network...</Text>
            </View>
          ) : approvedPartners.length === 0 ? (
            <View style={styles.emptyBox}>
              <MaterialIcons name="groups" size={38} color={AppColors.textLight} />
              <Text style={styles.emptyTitle}>No Approved Partners Listed Yet</Text>
              <Text style={styles.emptyText}>
                Be the first {directoryFilterType === 'All' ? 'partner' : directoryFilterType} in
                your area to join Dr Jhatka Medicare.
              </Text>
              <TouchableOpacity
                onPress={() => setActiveTab('apply')}
                style={[styles.submitBtn, { marginTop: 12, paddingHorizontal: 20 }]}
              >
                <Text style={styles.submitText}>Apply as Partner</Text>
              </TouchableOpacity>
            </View>
          ) : (
            approvedPartners.map((partner) => (
              <View key={partner._id} style={styles.partnerCard}>
                <View style={styles.partnerTopRow}>
                  <Text style={styles.partnerName}>{partner.name}</Text>
                  <View style={styles.typePill}>
                    <Text style={styles.typePillText}>{partner.type}</Text>
                  </View>
                </View>
                <Text style={styles.partnerMeta}>
                  {partner.location}
                  {partner.experience ? ` · ${partner.experience}` : ''}
                </Text>
                {partner.bio ? <Text style={styles.partnerBio}>{partner.bio}</Text> : null}
              </View>
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  appBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 54 },
  backBtn: { marginRight: 14, padding: 4 },
  appBarTitle: { flex: 1, fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textDark },
  tabRow: {
    flexDirection: 'row',
    marginHorizontal: 16,
    marginBottom: 10,
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    padding: 4,
    gap: 4,
  },
  tabBtn: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  tabBtnActive: { backgroundColor: '#FFFFFF' },
  tabText: { fontFamily: FontFamily.semiBold, fontSize: 13, color: AppColors.textMedium },
  tabTextActive: { fontFamily: FontFamily.bold, color: AppColors.primaryDark },
  formPad: { paddingHorizontal: 16, paddingBottom: 30 },
  heroCard: {
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  heroTitle: { fontFamily: FontFamily.bold, fontSize: 15, color: '#FFFFFF' },
  heroSub: {
    fontFamily: FontFamily.regular,
    fontSize: 11.5,
    color: 'rgba(255,255,255,0.82)',
    marginTop: 3,
  },
  fieldLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 12.5,
    color: AppColors.textDark,
    marginBottom: 6,
  },
  chipsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginBottom: 14 },
  chip: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: AppColors.border,
    backgroundColor: AppColors.inputBg,
    paddingHorizontal: 12,
    paddingVertical: 7,
  },
  chipActive: { backgroundColor: AppColors.primaryDark, borderColor: AppColors.primaryDark },
  chipText: { fontFamily: FontFamily.semiBold, fontSize: 12, color: AppColors.textDark },
  chipTextActive: { color: '#FFFFFF' },
  input: {
    backgroundColor: AppColors.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingHorizontal: 13,
    paddingVertical: 11,
    fontFamily: FontFamily.regular,
    fontSize: 13.5,
    color: AppColors.textDark,
    marginBottom: 12,
  },
  uploadRow: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  uploadChipBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.primaryDark,
    backgroundColor: AppColors.mintBackground,
    paddingVertical: 11,
  },
  uploadChipText: { fontFamily: FontFamily.bold, fontSize: 12.5, color: AppColors.primaryDark },
  attachedPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    backgroundColor: AppColors.mintSoft,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 12,
  },
  attachedText: { flex: 1, fontFamily: FontFamily.medium, fontSize: 12, color: AppColors.textDark },
  submitBtn: {
    marginTop: 6,
    height: 48,
    borderRadius: 14,
    backgroundColor: AppColors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitText: { fontFamily: FontFamily.bold, fontSize: 14, color: '#FFFFFF' },
  lookupCard: {
    backgroundColor: AppColors.mintBackground,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    padding: 14,
    marginBottom: 18,
  },
  lookupTitle: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.primaryDark },
  lookupSub: {
    fontFamily: FontFamily.regular,
    fontSize: 11.5,
    color: AppColors.textMedium,
    marginTop: 3,
    marginBottom: 10,
  },
  noMatchText: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium },
  statusItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 11,
    marginTop: 6,
  },
  statusItemName: { fontFamily: FontFamily.bold, fontSize: 13, color: AppColors.textDark },
  statusItemMeta: { fontFamily: FontFamily.medium, fontSize: 11.5, color: AppColors.textMedium },
  statusItemDate: { fontFamily: FontFamily.regular, fontSize: 10.5, color: AppColors.textLight, marginTop: 2 },
  statusBadge: { borderRadius: 10, paddingHorizontal: 9, paddingVertical: 4 },
  statusBadgeText: { fontFamily: FontFamily.bold, fontSize: 11 },
  sectionTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    color: AppColors.textDark,
    marginBottom: 10,
  },
  emptyBox: {
    padding: 24,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.border,
    backgroundColor: AppColors.inputBg,
    alignItems: 'center',
    gap: 6,
  },
  emptyTitle: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textDark },
  emptyText: {
    fontFamily: FontFamily.regular,
    fontSize: 12.5,
    color: AppColors.textMedium,
    textAlign: 'center',
  },
  partnerCard: {
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    backgroundColor: '#FFFFFF',
    marginBottom: 10,
  },
  partnerTopRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  partnerName: { flex: 1, fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textDark },
  typePill: { backgroundColor: '#E9F7EF', borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  typePillText: { fontFamily: FontFamily.bold, fontSize: 10.5, color: AppColors.primaryDark },
  partnerMeta: { fontFamily: FontFamily.medium, fontSize: 12, color: AppColors.textMedium, marginTop: 4 },
  partnerBio: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textDark, marginTop: 6 },
});
