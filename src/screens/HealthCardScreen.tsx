import React, { useCallback, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  ScrollView,
  Share,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as FileSystem from 'expo-file-system/legacy';
import * as ImagePicker from 'expo-image-picker';
import * as Print from 'expo-print';
import * as Sharing from 'expo-sharing';
import * as WebBrowser from 'expo-web-browser';
import { WebView } from 'react-native-webview';
import { QrCodeSvg } from '../components/QrCodeSvg';
import { AppAssets, resolveImageSource } from '../constants/assets';
import { AppColors, createShadow } from '../constants/colors';
import { AppEnv } from '../config/env';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { useProfilePhoneField } from '../hooks/useProfilePhoneField';
import { RootStackParamList } from '../navigation/types';
import { HealthRecordItem } from '../types/models';
import {
  BackendCardVerificationResponse,
  getVerifyCardPageUrl,
  getViewCardPageUrl,
  healthCardApi,
} from '../services/healthCardApi';
import { formatDdMmm, formatDdMmmYyyy } from '../utils/dateUtils';
import { confirmAndRemoveFamilyMember } from '../utils/familyMemberUtils';
import { buildHealthCardPrintHtml } from '../utils/healthCardPdfHtml';
import { DEMO_PATIENT_ID, extractPhone10, resolveProfilePhone10 } from '../utils/profileUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'HealthCard'>;

function getPatientPhotoSource(photo?: string) {
  const value = photo?.trim();
  if (!value) return undefined;
  if (/^(https?:\/\/|data:)/i.test(value)) return { uri: value };
  return { uri: `${AppEnv.webBaseUrl}${value.startsWith('/') ? value : `/${value}`}` };
}

export const HealthCardScreen: React.FC<Props> = ({ navigation }) => {
  const {
    user,
    healthCard,
    healthCardSyncing,
    bookings,
    setTabIndex,
    syncHealthCardDashboard,
    registerHealthCard,
    addHealthCardFamilyMember,
    removeHealthCardFamilyMember,
    hiddenFamilyMembersCount,
    restoreHiddenFamilyMembers,
    addHealthCardRecord,
    resendHealthCard,
    updateHealthCardStatus,
    refreshBookings,
    showToast,
  } = useApp();
  const currentPatient = user;
  const patientId =
    currentPatient.patientId ||
    (healthCard.patientId && healthCard.patientId !== DEMO_PATIENT_ID ? healthCard.patientId : '');
  const cardMatchesPatient = Boolean(patientId && healthCard.patientId === patientId);
  const patientName =
    currentPatient.name && currentPatient.name !== 'Patient'
      ? currentPatient.name
      : cardMatchesPatient
        ? healthCard.name
        : '';
  const patientAge = currentPatient.age ?? (cardMatchesPatient ? healthCard.age : undefined);
  const patientGender =
    currentPatient.gender || (cardMatchesPatient ? healthCard.gender : '');
  const patientPhoto = getPatientPhotoSource(currentPatient.photo);
  const isRegisteredBackendCard = Boolean(patientId);
  const rawCardStatus = (
    currentPatient.cardStatus ||
    (cardMatchesPatient ? healthCard.cardStatus : '') ||
    (isRegisteredBackendCard ? 'ACTIVE' : '')
  )
    .trim()
    .toUpperCase();
  const isCardInactive = isRegisteredBackendCard && rawCardStatus === 'INACTIVE';
  const isPatientVerified =
    isRegisteredBackendCard && (rawCardStatus === 'ACTIVE' || rawCardStatus === 'VERIFIED');
  const patientStatusLabel = !isRegisteredBackendCard
    ? 'NOT REGISTERED'
    : isCardInactive
      ? 'INACTIVE · DEACTIVATED'
      : isPatientVerified
        ? 'VERIFIED · ACTIVE'
        : 'STATUS NOT CONFIRMED';
  const deactivationReason =
    currentPatient.cardDeactivationReason ||
    (cardMatchesPatient ? healthCard.cardDeactivationReason : undefined);
  const qrVerificationKey =
    currentPatient.qrToken || (cardMatchesPatient ? healthCard.qrToken : '') || patientId;
  const verifyPageUrl = qrVerificationKey ? getVerifyCardPageUrl(qrVerificationKey) : '';

  const [tabIdx, setTabIdx] = useState(0);
  const [cardSide, setCardSide] = useState<'front' | 'back' | 'both'>('both');
  const [downloadingCard, setDownloadingCard] = useState(false);
  const [qrVisible, setQrVisible] = useState(false);
  const [verifyingQr, setVerifyingQr] = useState(false);
  const [verificationData, setVerificationData] =
    useState<BackendCardVerificationResponse | null>(null);
  const [verificationError, setVerificationError] = useState<string | null>(null);
  const [resendingChannel, setResendingChannel] = useState<'whatsapp' | 'email' | 'all' | null>(
    null
  );
  const [statusUpdating, setStatusUpdating] = useState(false);
  const [deactivateModalVisible, setDeactivateModalVisible] = useState(false);
  const [deactivateReasonInput, setDeactivateReasonInput] = useState('');
  const [regModalVisible, setRegModalVisible] = useState(false);
  const [addFamModalVisible, setAddFamModalVisible] = useState(false);
  const [addRecModalVisible, setAddRecModalVisible] = useState(false);

  // Registration form
  const [regName, setRegName] = useState(patientName);
  const {
    phone: regPhone,
    setPhone: setRegPhone,
    resetPhoneToProfile: resetRegPhoneToProfile,
  } = useProfilePhoneField(currentPatient.phone || (cardMatchesPatient ? healthCard.phone : ''));
  const [regAge, setRegAge] = useState(patientAge === undefined ? '' : String(patientAge));
  const [regGender, setRegGender] = useState(patientGender);
  const [regBlood, setRegBlood] = useState(
    currentPatient.bloodGroup || (cardMatchesPatient ? healthCard.bloodGroup : '')
  );
  const [regAddr, setRegAddr] = useState(
    currentPatient.address || (cardMatchesPatient ? healthCard.address : '')
  );
  const [regCity, setRegCity] = useState(
    currentPatient.city || (cardMatchesPatient ? healthCard.city : 'Lucknow')
  );
  const [regPincode, setRegPincode] = useState(currentPatient.pincode || '');
  const [regPhotoDataUrl, setRegPhotoDataUrl] = useState<string | undefined>(undefined);
  const [savingReg, setSavingReg] = useState(false);

  // Family member form
  const [famName, setFamName] = useState('');
  const [famAge, setFamAge] = useState('');
  const {
    phone: famPhone,
    setPhone: setFamPhone,
    resetPhoneToProfile: resetFamPhoneToProfile,
  } = useProfilePhoneField(currentPatient.phone || (cardMatchesPatient ? healthCard.phone : ''));
  const [famRelation, setFamRelation] = useState('Spouse');
  const [famGender, setFamGender] = useState('Female');
  const [famBlood, setFamBlood] = useState('B+');
  const [savingFam, setSavingFam] = useState(false);
  const [famError, setFamError] = useState('');

  // Health record form
  const [recTitle, setRecTitle] = useState('');
  const [recCategory, setRecCategory] = useState('Prescription');
  const [recDoctorOrLab, setRecDoctorOrLab] = useState('');
  const [recNotes, setRecNotes] = useState('');
  const [recFile, setRecFile] = useState<{
    uri: string;
    name: string;
    mimeType: string;
    uploadSource: 'Take Photo' | 'Gallery';
  } | null>(null);
  const [savingRec, setSavingRec] = useState(false);
  const [recError, setRecError] = useState('');
  const [previewRecord, setPreviewRecord] = useState<HealthRecordItem | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState(false);

  useFocusEffect(
    useCallback(() => {
      if (isRegisteredBackendCard && patientId) {
        void syncHealthCardDashboard(patientId);
      }
    }, [isRegisteredBackendCard, patientId, syncHealthCardDashboard])
  );

  const openRegModal = () => {
    setRegName(patientName);
    resetRegPhoneToProfile();
    setRegAge(patientAge === undefined ? '' : String(patientAge));
    setRegGender(patientGender || 'Male');
    setRegBlood(currentPatient.bloodGroup || (cardMatchesPatient ? healthCard.bloodGroup : '') || '');
    setRegAddr(currentPatient.address || (cardMatchesPatient ? healthCard.address : ''));
    setRegCity(currentPatient.city || (cardMatchesPatient ? healthCard.city : 'Lucknow'));
    setRegPincode(currentPatient.pincode || '');
    setRegPhotoDataUrl(undefined);
    setRegModalVisible(true);
  };

  const handlePickCardPhoto = async (source: 'camera' | 'gallery') => {
    try {
      const perm =
        source === 'camera'
          ? await ImagePicker.requestCameraPermissionsAsync()
          : await ImagePicker.requestMediaLibraryPermissionsAsync();
      if (!perm.granted) {
        showToast(
          source === 'camera'
            ? 'Camera permission is required to capture your photo.'
            : 'Gallery permission is required to choose a photo.',
          { backgroundColor: AppColors.error }
        );
        return;
      }

      const pickerOptions: ImagePicker.ImagePickerOptions = {
        mediaTypes: ['images'],
        allowsEditing: true,
        aspect: [1, 1],
        quality: 0.45,
        base64: true,
      };
      const result =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync(pickerOptions)
          : await ImagePicker.launchImageLibraryAsync(pickerOptions);

      if (result.canceled || !result.assets?.length) return;
      const asset = result.assets[0];
      if (!asset.base64) {
        showToast('Could not read image data. Please try another photo.', {
          backgroundColor: AppColors.error,
        });
        return;
      }

      const rawMime = (asset.mimeType || 'image/jpeg').toLowerCase();
      const mimeType =
        rawMime === 'image/png' || rawMime === 'image/webp' || rawMime === 'image/jpeg'
          ? rawMime
          : 'image/jpeg';
      const cleanBase64 = asset.base64.replace(/\s+/g, '');
      setRegPhotoDataUrl(`data:${mimeType};base64,${cleanBase64}`);
    } catch {
      showToast('Unable to select photo right now.', { backgroundColor: AppColors.error });
    }
  };

  const runCardVerification = useCallback(async () => {
    if (!qrVerificationKey) {
      setVerificationData(null);
      setVerificationError('Register your Health Card first to generate a QR verification token.');
      return;
    }
    setVerifyingQr(true);
    setVerificationError(null);
    try {
      const res = await healthCardApi.verifyHealthCard(qrVerificationKey);
      setVerificationData(res);
      if (!res?.success) {
        setVerificationError(res?.message || 'Verification failed for this card.');
      }
    } catch (err) {
      setVerificationData(null);
      setVerificationError(
        err instanceof Error ? err.message : 'Unable to verify card with central database.'
      );
    } finally {
      setVerifyingQr(false);
    }
  }, [qrVerificationKey]);

  const openQrVerification = () => {
    setQrVisible(true);
    if (qrVerificationKey) {
      void runCardVerification();
    } else {
      setVerificationData(null);
      setVerificationError(null);
    }
  };

  const patientPhone10 = resolveProfilePhone10(currentPatient, cardMatchesPatient ? healthCard : null);
  const patientFamilyId =
    currentPatient.familyId ||
    (patientId
      ? `DJM-FAM-${patientId.replace(/[^0-9]/g, '').slice(-6).padStart(6, '0')}`
      : '');
  const patientBloodGroup =
    currentPatient.bloodGroup || (cardMatchesPatient ? healthCard.bloodGroup : '');
  const patientCity =
    currentPatient.city || (cardMatchesPatient ? healthCard.city : 'Lucknow') || 'Lucknow';

  const fetchImageDataUri = async (url?: string): Promise<string | undefined> => {
    const trimmed = url?.trim();
    if (!trimmed) return undefined;
    if (trimmed.startsWith('data:')) return trimmed;
    if (Platform.OS === 'web' || !FileSystem.cacheDirectory) return trimmed;
    const ext = trimmed.toLowerCase().includes('.png') ? 'png' : 'jpeg';
    const tempPath = `${FileSystem.cacheDirectory}hc_asset_${Date.now()}_${Math.random()
      .toString(36)
      .slice(2, 7)}.${ext}`;
    try {
      const dl = await Promise.race([
        FileSystem.downloadAsync(trimmed, tempPath),
        new Promise<null>((resolve) => setTimeout(() => resolve(null), 2800)),
      ]);
      if (!dl || dl.status < 200 || dl.status >= 300) {
        return undefined;
      }
      const b64 = await FileSystem.readAsStringAsync(dl.uri, {
        encoding: FileSystem.EncodingType.Base64,
      });
      await FileSystem.deleteAsync(tempPath, { idempotent: true }).catch(() => {});
      return b64 ? `data:image/${ext};base64,${b64}` : undefined;
    } catch {
      await FileSystem.deleteAsync(tempPath, { idempotent: true }).catch(() => {});
      return undefined;
    }
  };

  const getCardPdfHtml = async () => {
    const [inlinedLogo, inlinedPhoto] = await Promise.all([
      fetchImageDataUri(`${AppEnv.webBaseUrl}/Dr.Jhatka.png`),
      fetchImageDataUri(patientPhoto?.uri),
    ]);
    return buildHealthCardPrintHtml({
      patientId,
      familyId: patientFamilyId || undefined,
      name: patientName || 'Patient',
      mobile: patientPhone10,
      age: patientAge,
      gender: patientGender,
      bloodGroup: patientBloodGroup,
      city: patientCity,
      photoUri: inlinedPhoto,
      logoUri: inlinedLogo,
      verifyUrl: verifyPageUrl,
      isActive: !isCardInactive,
      isSeniorCitizen: typeof patientAge === 'number' && patientAge >= 70,
      cardVersion: currentPatient.cardVersion || 1,
    });
  };

  const openWebCardFallback = async () => {
    const viewUrl = getViewCardPageUrl(patientId);
    try {
      await WebBrowser.openBrowserAsync(viewUrl);
    } catch {
      await Linking.openURL(viewUrl).catch(() => {
        showToast('Could not open Health Card web download page.', {
          backgroundColor: AppColors.error,
        });
      });
    }
  };

  const handleDownloadCard = async () => {
    if (!isRegisteredBackendCard || !patientId) {
      openRegModal();
      showToast('Register your Health Card first to download.', {
        backgroundColor: AppColors.primaryDark,
      });
      return;
    }
    if (downloadingCard) return;
    setDownloadingCard(true);
    try {
      const html = await getCardPdfHtml();
      if (Platform.OS === 'web') {
        await Print.printAsync({ html });
        return;
      }

      const printResult = await Print.printToFileAsync({
        html,
        base64: true,
      });

      const safeId = patientId.replace(/[^A-Za-z0-9_-]/g, '_');
      const fileBaseName = `Dr_Jhatka_Health_Card_${safeId}`;
      const targetDir = FileSystem.documentDirectory || FileSystem.cacheDirectory;
      let shareUri = printResult.uri;

      if (targetDir) {
        const namedPath = `${targetDir}${fileBaseName}.pdf`;
        try {
          await FileSystem.copyAsync({ from: printResult.uri, to: namedPath });
          shareUri = namedPath;
        } catch {
          // Keep original print cache URI if copy fails
        }
      }

      if (Platform.OS === 'android' && FileSystem.StorageAccessFramework) {
        let base64Pdf = printResult.base64;
        if (!base64Pdf) {
          base64Pdf = await FileSystem.readAsStringAsync(shareUri, {
            encoding: FileSystem.EncodingType.Base64,
          }).catch(() => undefined);
        }

        if (base64Pdf) {
          try {
            const defaultDir = FileSystem.StorageAccessFramework.getUriForDirectoryInRoot('Download');
            const permissions =
              await FileSystem.StorageAccessFramework.requestDirectoryPermissionsAsync(defaultDir);
            if (permissions.granted) {
              const savedUri = await FileSystem.StorageAccessFramework.createFileAsync(
                permissions.directoryUri,
                fileBaseName,
                'application/pdf'
              );
              await FileSystem.writeAsStringAsync(savedUri, base64Pdf, {
                encoding: FileSystem.EncodingType.Base64,
              });
              showToast(`Saved ${fileBaseName}.pdf to your selected folder!`, {
                backgroundColor: AppColors.primaryDark,
              });
              return;
            }
          } catch {
            // Fall through to share sheet if SAF is cancelled or unsupported
          }
        }
      }

      const canShare = await Sharing.isAvailableAsync();
      if (canShare) {
        await Sharing.shareAsync(shareUri, {
          UTI: 'com.adobe.pdf',
          mimeType: 'application/pdf',
          dialogTitle: `Save or Share Health Card (${patientId})`,
        });
        showToast('Health Card PDF ready!', { backgroundColor: AppColors.primaryDark });
      } else {
        await Print.printAsync({ html });
      }
    } catch (err) {
      const msg =
        err instanceof Error ? err.message : 'Unable to generate PDF inside this app build.';
      Alert.alert(
        'Download Health Card',
        `${msg}\n\nYou can save the card as PDF from your browser instead.`,
        [
          { text: 'Cancel', style: 'cancel' },
          { text: 'Open in Browser', onPress: () => void openWebCardFallback() },
        ]
      );
    } finally {
      setDownloadingCard(false);
    }
  };

  const handlePrintCard = async () => {
    if (!isRegisteredBackendCard || !patientId) {
      openRegModal();
      showToast('Register your Health Card first to print.', {
        backgroundColor: AppColors.primaryDark,
      });
      return;
    }
    try {
      const html = await getCardPdfHtml();
      await Print.printAsync({ html });
    } catch {
      void openWebCardFallback();
    }
  };

  const handleShareCard = async () => {
    if (!isRegisteredBackendCard || !patientId) {
      openRegModal();
      showToast('Register your Health Card first to share.', {
        backgroundColor: AppColors.primaryDark,
      });
      return;
    }
    try {
      await Share.share({
        title: `Dr Jhatka Medicare Health Card - ${patientName || 'Patient'}`,
        message: `Dr Jhatka Medicare Digital Health Card\nPatient: ${patientName || 'Patient'}\nPatient ID: ${patientId}\nVerify Card: ${verifyPageUrl}`,
        url: verifyPageUrl,
      });
    } catch {
      // ignore dismissed share sheet
    }
  };

  const handleResendCard = async (channel: 'whatsapp' | 'email' | 'all') => {
    if (!isRegisteredBackendCard || resendingChannel) return;
    setResendingChannel(channel);
    try {
      const res = await resendHealthCard(channel);
      const parts: string[] = [];
      if (res.results?.whatsapp) parts.push(`WhatsApp: ${res.results.whatsapp}`);
      if (res.results?.email) parts.push(`Email: ${res.results.email}`);
      const detail = parts.length > 0 ? parts.join(' · ') : res.message || 'Card resend triggered!';
      showToast(detail, { backgroundColor: AppColors.primaryDark });
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to resend Health Card right now.',
        { backgroundColor: AppColors.error }
      );
    } finally {
      setResendingChannel(null);
    }
  };

  const handleCardStatusToggle = async (action: 'deactivate' | 'reactivate', reason?: string) => {
    if (statusUpdating) return;
    setStatusUpdating(true);
    try {
      const nextStatus = await updateHealthCardStatus(action, reason);
      setDeactivateModalVisible(false);
      setDeactivateReasonInput('');
      if (qrVisible) {
        void runCardVerification();
      }
      showToast(
        nextStatus === 'ACTIVE'
          ? 'Health Card reactivated and ready to use.'
          : 'Health Card temporarily deactivated.',
        {
          backgroundColor: nextStatus === 'ACTIVE' ? AppColors.primaryDark : AppColors.warning,
        }
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Failed to update Health Card status.',
        { backgroundColor: AppColors.error }
      );
    } finally {
      setStatusUpdating(false);
    }
  };

  const saveRegistration = async () => {
    if (savingReg) return;
    const age = Number.parseInt(regAge, 10);
    if (!regName.trim() || !regPhone.trim() || !Number.isFinite(age) || age <= 0 || !regGender.trim()) {
      showToast('Enter a valid name, phone, age, and gender to update the card.', {
        backgroundColor: AppColors.error,
      });
      return;
    }
    setSavingReg(true);
    try {
      await registerHealthCard({
        name: regName.trim(),
        phone: regPhone.trim(),
        age,
        gender: regGender,
        bloodGroup: regBlood,
        address: regAddr.trim(),
        city: regCity.trim() || 'Lucknow',
        pincode: regPincode.trim() || undefined,
        photo: regPhotoDataUrl,
      });
      setRegPhotoDataUrl(undefined);
      setRegModalVisible(false);
      showToast(
        isRegisteredBackendCard
          ? 'Health Card details & photo updated!'
          : 'Free Digital Health Card issued successfully!',
        { backgroundColor: AppColors.primaryDark }
      );
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Unable to save Health Card details.',
        { backgroundColor: AppColors.error }
      );
    } finally {
      setSavingReg(false);
    }
  };

  const saveFamilyMember = async () => {
    if (!famName.trim()) {
      setFamError('Please enter the member full name.');
      return;
    }
    const parsedAge = famAge.trim() ? parseInt(famAge, 10) : 25;
    if (famAge.trim() && (!Number.isFinite(parsedAge) || parsedAge < 1 || parsedAge > 120)) {
      setFamError('Please enter a valid age between 1 and 120.');
      return;
    }
    const cleanPhone = extractPhone10(famPhone);
    if (famPhone.trim() && cleanPhone.length !== 10) {
      setFamError('Please enter a valid 10-digit mobile number or leave blank.');
      return;
    }

    setFamError('');
    setSavingFam(true);
    try {
      const result = await addHealthCardFamilyMember({
        name: famName.trim(),
        relation: famRelation,
        age: parsedAge,
        gender: famGender,
        bloodGroup: famBlood,
        mobile: cleanPhone || undefined,
      });

      if (result.rejected) {
        setFamError(result.errorMessage || 'Could not add family member.');
        return;
      }

      setFamName('');
      setFamAge('');
      resetFamPhoneToProfile();
      setAddFamModalVisible(false);
      showToast(
        result.synced
          ? 'Family member synced to your health card!'
          : result.errorMessage || 'Family member added on this device!',
        result.synced ? { backgroundColor: AppColors.primaryDark } : undefined
      );
    } finally {
      setSavingFam(false);
    }
  };

  const handlePickRecordFile = async (source: 'camera' | 'gallery') => {
    try {
      if (source === 'camera') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          showToast('Camera permission is needed to snap your record.', {
            backgroundColor: AppColors.error,
          });
          return;
        }
        const res = await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          quality: 0.85,
        });
        if (!res.canceled && res.assets[0]) {
          const asset = res.assets[0];
          setRecFile({
            uri: asset.uri,
            name: asset.fileName || `record_${Date.now()}.jpg`,
            mimeType: asset.mimeType || 'image/jpeg',
            uploadSource: 'Take Photo',
          });
        }
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          showToast('Gallery permission is needed to pick your record.', {
            backgroundColor: AppColors.error,
          });
          return;
        }
        const res = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.85,
        });
        if (!res.canceled && res.assets[0]) {
          const asset = res.assets[0];
          setRecFile({
            uri: asset.uri,
            name: asset.fileName || `record_${Date.now()}.jpg`,
            mimeType: asset.mimeType || 'image/jpeg',
            uploadSource: 'Gallery',
          });
        }
      }
    } catch {
      showToast('Could not select record image.', { backgroundColor: AppColors.error });
    }
  };

  const openRecordPreview = (rec: HealthRecordItem) => {
    setPreviewError(false);
    setPreviewLoading(true);
    setPreviewRecord(rec);
  };

  const saveRecord = async () => {
    if (!recTitle.trim()) {
      setRecError('Please enter a record title.');
      return;
    }
    setRecError('');
    setSavingRec(true);
    try {
      const result = await addHealthCardRecord({
        title: recTitle.trim(),
        category: recCategory,
        doctorOrLab: recDoctorOrLab.trim() || 'Dr. Jhatka Specialist',
        notes: recNotes.trim(),
        file: recFile ?? undefined,
      });
      setRecTitle('');
      setRecDoctorOrLab('');
      setRecNotes('');
      setRecFile(null);
      setAddRecModalVisible(false);
      showToast(
        result.synced
          ? 'Medical record & file uploaded to your Health Card!'
          : result.errorMessage || 'Medical record saved to your health card!',
        { backgroundColor: AppColors.primaryDark }
      );
    } finally {
      setSavingRec(false);
    }
  };

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={AppColors.textDark} />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Free Digital Health Card</Text>
        <TouchableOpacity
          disabled={healthCardSyncing}
          onPress={async () => {
            const pid = patientId;
            if (isRegisteredBackendCard && pid) {
              const [synced] = await Promise.all([
                syncHealthCardDashboard(pid),
                refreshBookings().then(() => true).catch(() => false),
              ]);
              if (synced) {
                showToast('Digital Health Card synced with Dr Jhatka Medicare.', {
                  backgroundColor: AppColors.primaryDark,
                });
              } else {
                showToast('Unable to sync Health Card right now.', {
                  backgroundColor: AppColors.error,
                });
              }
            } else {
              showToast('Register to sync your Digital Health Card.', {
                backgroundColor: AppColors.primaryDark,
              });
            }
          }}
          style={{ padding: 4 }}
        >
          {healthCardSyncing ? (
            <ActivityIndicator size="small" color={AppColors.primaryDark} />
          ) : (
            <MaterialIcons name="refresh" size={24} color={AppColors.primaryDark} />
          )}
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 28 }}>
        {/* Verification Status Strip */}
        <View style={styles.demoStrip}>
          <View
            style={[
              styles.demoPill,
              isPatientVerified
                ? styles.demoPillVerified
                : isCardInactive
                  ? styles.demoPillInactive
                  : isRegisteredBackendCard
                    ? styles.demoPillPending
                    : styles.demoPillUnregistered,
            ]}
          >
            <MaterialIcons
              name={
                isPatientVerified
                  ? 'verified'
                  : isCardInactive
                    ? 'gpp-bad'
                    : isRegisteredBackendCard
                      ? 'schedule'
                      : 'info-outline'
              }
              size={14}
              color={
                isPatientVerified
                  ? AppColors.primaryDark
                  : isCardInactive
                    ? AppColors.error
                    : isRegisteredBackendCard
                      ? '#B45309'
                      : AppColors.textSlate
              }
            />
            <Text style={[styles.demoPillText, isCardInactive && { color: AppColors.error }]}>
              {patientStatusLabel}
            </Text>
          </View>
          <Text style={styles.demoSub}>
            {isCardInactive
              ? `Card paused${deactivationReason ? ` (${deactivationReason})` : ''}. Tap Reactivate below anytime.`
              : isRegisteredBackendCard
                ? 'Tap QR code to verify live against Dr Jhatka Medicare central database.'
                : 'Register with your details to issue your digital card.'}
          </Text>
        </View>

        {/* Card Side Switcher (Matches Website Front / Back / Both) */}
        <View style={styles.cardSideControls}>
          <View style={styles.sideSegmented}>
            {(
              [
                { key: 'front', label: 'Front' },
                { key: 'back', label: 'Back' },
                { key: 'both', label: 'Both Sides' },
              ] as const
            ).map((opt) => {
              const selected = cardSide === opt.key;
              return (
                <TouchableOpacity
                  key={opt.key}
                  onPress={() => setCardSide(opt.key)}
                  style={[styles.sideTab, selected && styles.sideTabActive]}
                >
                  <Text style={[styles.sideTabText, selected && styles.sideTabTextActive]}>
                    {opt.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
          <View style={styles.versionBadge}>
            <Text style={styles.versionBadgeText}>
              v{currentPatient.cardVersion || 1}
            </Text>
          </View>
        </View>

        {/* FRONT SIDE CARD (Exact Website Layout) */}
        {(cardSide === 'front' || cardSide === 'both') && (
          <View style={styles.cardSectionWrap}>
            {cardSide === 'both' && <Text style={styles.sideCaption}>FRONT SIDE</Text>}
            <LinearGradient
              colors={['#FFFFFF', '#F6FBF8', '#E7F7EE']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.cardOuter}
            >
              {/* Top Bar */}
              <View style={styles.cardHeader}>
                <Image
                  source={AppAssets.logoTransparent}
                  style={styles.cardLogoImg}
                  resizeMode="contain"
                />
                <View style={styles.freeCardCornerBadge}>
                  <Text style={styles.freeCardTiny}>LIFETIME</Text>
                  <Text style={styles.freeCardTitle}>FREE HEALTH CARD</Text>
                </View>
              </View>

              {/* Main Body: Photo + Details + QR */}
              <View style={styles.cardBody}>
                <TouchableOpacity
                  activeOpacity={0.8}
                  accessibilityRole="button"
                  accessibilityLabel="Update Health Card photo"
                  onPress={openRegModal}
                  style={styles.patientAvatarBox}
                >
                  {patientPhoto ? (
                    <Image
                      source={patientPhoto}
                      style={styles.patientAvatarImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <MaterialIcons name="person" size={32} color={AppColors.primaryDark} />
                  )}
                  <View style={styles.avatarEditBadge}>
                    <MaterialIcons name="photo-camera" size={11} color="#FFFFFF" />
                  </View>
                </TouchableOpacity>

                <View style={styles.patientDetails}>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Name</Text>
                    <Text style={styles.detailColon}>:</Text>
                    <Text style={styles.detailValueBold} numberOfLines={1}>
                      {patientName || 'Register Now'}
                    </Text>
                  </View>
                  <View style={styles.detailRow}>
                    <Text style={styles.detailLabel}>Patient ID</Text>
                    <Text style={styles.detailColon}>:</Text>
                    <View style={styles.idHighlightPill}>
                      <Text style={styles.idHighlightText} numberOfLines={1}>
                        {patientId || 'Not issued'}
                      </Text>
                    </View>
                  </View>
                  {patientFamilyId ? (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Family ID</Text>
                      <Text style={styles.detailColon}>:</Text>
                      <View style={styles.idHighlightPill}>
                        <Text style={styles.idHighlightText} numberOfLines={1}>
                          {patientFamilyId}
                        </Text>
                      </View>
                    </View>
                  ) : null}
                  {patientPhone10 ? (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Mobile</Text>
                      <Text style={styles.detailColon}>:</Text>
                      <Text style={styles.detailValue}>+91 {patientPhone10}</Text>
                    </View>
                  ) : null}
                  {(patientAge !== undefined || patientGender) ? (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Age / Sex</Text>
                      <Text style={styles.detailColon}>:</Text>
                      <Text style={styles.detailValue} numberOfLines={1}>
                        {[
                          patientAge !== undefined ? `${patientAge} Yrs` : null,
                          patientGender || null,
                        ]
                          .filter(Boolean)
                          .join(' • ')}
                      </Text>
                    </View>
                  ) : null}
                  {patientBloodGroup ? (
                    <View style={styles.detailRow}>
                      <Text style={styles.detailLabel}>Blood Grp</Text>
                      <Text style={styles.detailColon}>:</Text>
                      <Text style={styles.detailBloodValue}>{patientBloodGroup}</Text>
                    </View>
                  ) : null}
                </View>

                <TouchableOpacity
                  accessibilityRole="button"
                  accessibilityLabel="QR verification status"
                  onPress={openQrVerification}
                  style={styles.qrAction}
                >
                  <View style={styles.qrBox}>
                    {isRegisteredBackendCard && verifyPageUrl ? (
                      <QrCodeSvg
                        value={verifyPageUrl}
                        size={46}
                        color={isCardInactive ? '#94A3B8' : '#004D26'}
                      />
                    ) : (
                      <MaterialIcons name="qr-code-2" size={34} color={AppColors.textSlate} />
                    )}
                  </View>
                  <Text style={styles.scanLabel}>
                    {isRegisteredBackendCard ? 'SCAN TO VERIFY' : 'NOT ISSUED'}
                  </Text>
                  <View
                    style={[
                      styles.cardStatusPill,
                      isCardInactive
                        ? styles.statusPillInactive
                        : !isPatientVerified && styles.statusPillPending,
                    ]}
                  >
                    <Text style={styles.cardStatusPillText}>
                      {isCardInactive ? 'INACTIVE' : isRegisteredBackendCard ? 'ACTIVE' : 'PENDING'}
                    </Text>
                  </View>
                </TouchableOpacity>
              </View>

              {/* Bottom Feature Strip */}
              <LinearGradient
                colors={['#004D26', '#006837', '#004D26']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.cardBottomBanner}
              >
                <Text style={styles.cardBottomBannerLeft} numberOfLines={1}>
                  Health Check-up · Physiotherapy · Special Offers
                </Text>
                <Text style={styles.cardBottomBannerRight}>Speed, Care & Trust</Text>
              </LinearGradient>
            </LinearGradient>
          </View>
        )}

        {/* BACK SIDE CARD (Exact Website Layout) */}
        {(cardSide === 'back' || cardSide === 'both') && (
          <View style={styles.cardSectionWrap}>
            {cardSide === 'both' && <Text style={styles.sideCaption}>BACK SIDE</Text>}
            <LinearGradient
              colors={['#FFFFFF', '#F7FCF9', '#EBF9F1']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.cardOuter}
            >
              {/* Watermark */}
              <Image
                source={AppAssets.logoTransparent}
                style={styles.backWatermark}
                resizeMode="contain"
              />

              {/* Top Bar */}
              <View style={styles.backHeader}>
                <Image
                  source={AppAssets.logoTransparent}
                  style={styles.backLogoImg}
                  resizeMode="contain"
                />
                <View style={styles.priorityBadge}>
                  <MaterialIcons name="favorite" size={12} color="#006837" />
                  <Text style={styles.priorityBadgeText}>Your Health Our Priority</Text>
                </View>
              </View>

              {/* Middle Split */}
              <View style={styles.backBody}>
                <View style={styles.backLeftCol}>
                  <Text style={styles.backHeading}>IMPORTANT INFORMATION:</Text>
                  <Text style={styles.backBullet}>
                    1. This card is a healthcare identification & benefits card.
                  </Text>
                  <Text style={styles.backBullet}>
                    2. Benefits are subject to applicable terms.
                  </Text>
                  <Text style={styles.backBullet}>
                    3. Not a treatment guarantee or insurance card.
                  </Text>
                  <Text style={styles.backBullet}>
                    4. Please keep this card for future services.
                  </Text>
                  <Text style={styles.backIdFooter} numberOfLines={1}>
                    ID: {patientId || 'Pending'} • Lifetime Permanent
                  </Text>
                </View>

                <View style={styles.backRightCol}>
                  <View style={styles.backContactRow}>
                    <View style={[styles.backIconCircle, { backgroundColor: '#D1FAE5' }]}>
                      <MaterialIcons name="phone" size={12} color="#006837" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.backContactMain}>+91 87077 90677</Text>
                      <Text style={styles.backContactSub}>WhatsApp / Helpline</Text>
                    </View>
                  </View>

                  <View style={styles.backContactRow}>
                    <View style={[styles.backIconCircle, { backgroundColor: '#DBEAFE' }]}>
                      <MaterialIcons name="language" size={12} color="#1D4ED8" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.backContactMain}>www.drjhatka.com</Text>
                    </View>
                  </View>

                  <View style={styles.backContactRow}>
                    <View style={[styles.backIconCircle, { backgroundColor: '#ECFDF5' }]}>
                      <MaterialIcons name="location-on" size={12} color="#006837" />
                    </View>
                    <View style={{ flex: 1 }}>
                      <Text style={styles.backContactSub} numberOfLines={2}>
                        {patientCity}, Uttar Pradesh, India
                      </Text>
                    </View>
                  </View>
                </View>
              </View>

              {/* Bottom Community Strip */}
              <LinearGradient
                colors={['#004D26', '#006837', '#004D26']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.cardBottomBanner}
              >
                <Text style={styles.cardBottomBannerLeft} numberOfLines={1}>
                  ♥ People | Care | Community | Better Health
                </Text>
                <Text style={styles.cardBottomBannerRight}>Speed, Care & Trust</Text>
              </LinearGradient>
            </LinearGradient>
          </View>
        )}

        {/* Quick Section Navigation Chips */}
        <View style={styles.cardQuickNav}>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => setTabIdx(0)}
            style={styles.footerChip}
          >
            <MaterialIcons name="groups" size={15} color={AppColors.primaryDark} />
            <Text style={styles.footerChipText}>Family</Text>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => setTabIdx(2)}
            style={styles.footerChip}
          >
            <MaterialIcons name="calendar-month" size={15} color={AppColors.primaryDark} />
            <Text style={styles.footerChipText}>Bookings</Text>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            onPress={() => setTabIdx(1)}
            style={styles.footerChip}
          >
            <MaterialIcons name="description" size={15} color={AppColors.primaryDark} />
            <Text style={styles.footerChipText}>Medical Records</Text>
          </TouchableOpacity>
        </View>

        {/* Card Actions */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Download Health Card PDF"
            disabled={downloadingCard}
            onPress={handleDownloadCard}
            style={[styles.fillActionBtn, { flex: 1.25 }, downloadingCard && { opacity: 0.7 }]}
          >
            {downloadingCard ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <View style={styles.btnInnerRow}>
                <MaterialIcons name="download" size={16} color="#FFFFFF" />
                <Text style={[styles.fillActionText, { marginLeft: 5 }]}>Download PDF</Text>
              </View>
            )}
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Print Health Card"
            onPress={handlePrintCard}
            style={styles.outlineActionBtn}
          >
            <MaterialIcons name="print" size={16} color={AppColors.primaryDark} />
            <Text style={styles.outlineActionText}>Print</Text>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Share Health Card"
            onPress={handleShareCard}
            style={styles.outlineActionBtn}
          >
            <MaterialIcons name="share" size={16} color={AppColors.primaryDark} />
            <Text style={styles.outlineActionText}>Share</Text>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={isRegisteredBackendCard ? 'Update Health Card' : 'Register Health Card'}
            onPress={openRegModal}
            style={styles.outlineActionBtn}
          >
            <MaterialIcons name="edit" size={15} color={AppColors.primaryDark} />
            <Text style={styles.outlineActionText}>
              {isRegisteredBackendCard ? 'Update' : 'Register'}
            </Text>
          </TouchableOpacity>
        </View>

        {isRegisteredBackendCard && (
          <View style={styles.manageCardBox}>
            <View style={styles.manageSectionHead}>
              <MaterialIcons name="send" size={16} color={AppColors.primaryDark} />
              <Text style={styles.manageSectionTitle}>Resend Digital Health Card</Text>
            </View>
            <Text style={styles.manageSectionSub}>
              Send your official Health Card link directly to your WhatsApp or Email.
            </Text>
            <View style={styles.resendRow}>
              {(
                [
                  { key: 'whatsapp', label: 'WhatsApp', icon: 'chat' },
                  { key: 'email', label: 'Email', icon: 'mail-outline' },
                  { key: 'all', label: 'Send Both', icon: 'done-all' },
                ] as const
              ).map((ch) => {
                const busy = resendingChannel === ch.key;
                return (
                  <TouchableOpacity
                    key={ch.key}
                    disabled={resendingChannel !== null}
                    onPress={() => handleResendCard(ch.key)}
                    style={[
                      styles.resendBtn,
                      ch.key === 'all' && styles.resendBtnPrimary,
                      resendingChannel !== null && { opacity: 0.65 },
                    ]}
                  >
                    {busy ? (
                      <ActivityIndicator
                        size="small"
                        color={ch.key === 'all' ? '#FFFFFF' : AppColors.primaryDark}
                      />
                    ) : (
                      <>
                        <MaterialIcons
                          name={ch.icon}
                          size={15}
                          color={ch.key === 'all' ? '#FFFFFF' : AppColors.primaryDark}
                        />
                        <Text
                          style={[
                            styles.resendBtnText,
                            ch.key === 'all' && { color: '#FFFFFF' },
                          ]}
                        >
                          {ch.label}
                        </Text>
                      </>
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <View style={styles.manageDivider} />

            <View style={styles.statusControlRow}>
              <View style={{ flex: 1, marginRight: 10 }}>
                <Text style={styles.manageSectionTitle}>
                  Card Status: {isCardInactive ? 'INACTIVE' : 'ACTIVE'}
                </Text>
                <Text style={styles.manageSectionSub}>
                  {isCardInactive
                    ? deactivationReason || 'Temporarily deactivated. Reactivate anytime.'
                    : 'Your Patient ID stays safe even if you temporarily pause your card.'}
                </Text>
              </View>
              {isCardInactive ? (
                <TouchableOpacity
                  disabled={statusUpdating}
                  onPress={() => handleCardStatusToggle('reactivate')}
                  style={styles.reactivateBtn}
                >
                  {statusUpdating ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <>
                      <MaterialIcons name="check-circle" size={16} color="#FFFFFF" />
                      <Text style={styles.reactivateBtnText}>Reactivate</Text>
                    </>
                  )}
                </TouchableOpacity>
              ) : (
                <TouchableOpacity
                  disabled={statusUpdating}
                  onPress={() => {
                    setDeactivateReasonInput('');
                    setDeactivateModalVisible(true);
                  }}
                  style={styles.deactivateBtn}
                >
                  <MaterialIcons name="gpp-maybe" size={15} color={AppColors.error} />
                  <Text style={styles.deactivateBtnText}>Deactivate</Text>
                </TouchableOpacity>
              )}
            </View>
          </View>
        )}

        <View style={styles.sectionSeparator} />

        {/* Tabs */}
        <View style={styles.tabBarBox}>
          {[
            `Family (${healthCard.familyMembers.length})`,
            `Records (${healthCard.healthRecords.length})`,
            'Bookings',
          ].map((label, idx) => {
            const active = tabIdx === idx;
            return (
              <TouchableOpacity
                key={label}
                onPress={() => setTabIdx(idx)}
                style={[styles.tabItem, active && styles.tabItemActive]}
              >
                <Text style={[styles.tabText, active && styles.tabTextActive]}>{label}</Text>
              </TouchableOpacity>
            );
          })}
        </View>

        {/* Tab Content */}
        <View style={styles.tabContentPad}>
          {tabIdx === 0 && (
            <View>
              <View style={styles.tabHeaderRow}>
                <Text style={styles.tabHeading}>Covered Family Members</Text>
                <TouchableOpacity
                  onPress={() => {
                    setFamError('');
                    resetFamPhoneToProfile();
                    setAddFamModalVisible(true);
                  }}
                  style={styles.tabAddBtn}
                >
                  <MaterialIcons name="add" size={18} color={AppColors.primaryDark} />
                  <Text style={styles.tabAddText}>Add Member</Text>
                </TouchableOpacity>
              </View>
              {hiddenFamilyMembersCount > 0 ? (
                <View style={styles.hiddenFamBar}>
                  <Text style={styles.hiddenFamBarText}>
                    {hiddenFamilyMembersCount} server{' '}
                    {hiddenFamilyMembersCount === 1 ? 'member' : 'members'} hidden on this device
                  </Text>
                  <TouchableOpacity
                    onPress={() => {
                      void restoreHiddenFamilyMembers();
                      showToast('Restored hidden family members', {
                        backgroundColor: AppColors.primaryDark,
                      });
                    }}
                    style={styles.restoreFamBtn}
                  >
                    <Text style={styles.restoreFamBtnText}>Restore</Text>
                  </TouchableOpacity>
                </View>
              ) : null}
              {healthCard.familyMembers.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Text style={styles.emptyBoxText}>
                    No family members added yet. Choose Add Member to include family.
                  </Text>
                </View>
              ) : (
                healthCard.familyMembers.map((m) => (
                  <View key={m.id} style={styles.listCard}>
                    <View style={styles.famCircle}>
                      <Text style={styles.famInitial}>{m.name.slice(0, 1).toUpperCase()}</Text>
                    </View>
                    <View style={{ flex: 1, marginHorizontal: 12 }}>
                      <Text style={styles.listTitle}>{m.name}</Text>
                      <Text style={styles.listSub}>
                        {m.relation} • {m.age} Yrs ({m.gender}) • Blood: {m.bloodGroup}
                      </Text>
                    </View>
                    <TouchableOpacity
                      onPress={() =>
                        confirmAndRemoveFamilyMember({
                          memberId: m.id,
                          memberName: m.name,
                          removeMember: removeHealthCardFamilyMember,
                          showToast,
                        })
                      }
                    >
                      <MaterialIcons name="delete-outline" size={20} color={AppColors.error} />
                    </TouchableOpacity>
                  </View>
                ))
              )}
            </View>
          )}

          {tabIdx === 1 && (
            <View>
              <View style={styles.tabHeaderRow}>
                <Text style={styles.tabHeading}>Secure Medical Records</Text>
                <View style={styles.recHeaderActions}>
                  <TouchableOpacity
                    onPress={() => navigation.navigate('Prescriptions')}
                    style={styles.tabSecondaryBtn}
                  >
                    <Text style={styles.tabSecondaryText}>Prescriptions</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    onPress={() => {
                      setRecError('');
                      setAddRecModalVisible(true);
                    }}
                    style={styles.tabAddBtn}
                  >
                    <MaterialIcons name="upload-file" size={18} color={AppColors.primaryDark} />
                    <Text style={styles.tabAddText}>Add Record</Text>
                  </TouchableOpacity>
                </View>
              </View>
              {healthCard.healthRecords.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Text style={styles.emptyBoxText}>No health records attached yet.</Text>
                </View>
              ) : (
                healthCard.healthRecords.map((rec) => {
                  const hasAttachment = Boolean(rec.fileUrl || rec.downloadUrl);
                  return (
                    <View key={rec.id} style={styles.listCard}>
                      <View style={styles.recCircle}>
                        <MaterialIcons
                          name={hasAttachment ? 'attachment' : 'description'}
                          size={20}
                          color={AppColors.primaryDark}
                        />
                      </View>
                      <View style={{ flex: 1, marginHorizontal: 12 }}>
                        <Text style={styles.listTitle}>{rec.title}</Text>
                        <Text style={styles.listSub}>
                          {rec.category} • {formatDdMmmYyyy(rec.date)}
                        </Text>
                        {rec.doctorOrLab ? (
                          <Text style={styles.listSub}>{rec.doctorOrLab}</Text>
                        ) : null}
                        {rec.notes ? <Text style={styles.recNotes}>{rec.notes}</Text> : null}
                        {hasAttachment ? (
                          <View style={styles.recFileActions}>
                            <TouchableOpacity
                              onPress={() => openRecordPreview(rec)}
                              style={styles.recPreviewChip}
                            >
                              <MaterialIcons
                                name="visibility"
                                size={13}
                                color={AppColors.primaryDark}
                              />
                              <Text style={styles.recPreviewChipText}>Preview File</Text>
                            </TouchableOpacity>
                            {rec.downloadUrl || rec.fileUrl ? (
                              <TouchableOpacity
                                onPress={() => {
                                  const target = rec.downloadUrl || rec.fileUrl;
                                  if (target && /^https?:\/\//i.test(target)) {
                                    void WebBrowser.openBrowserAsync(target);
                                  } else if (target) {
                                    void Sharing.shareAsync(target).catch(() => {});
                                  }
                                }}
                                style={styles.recDownloadChip}
                              >
                                <MaterialIcons
                                  name="download"
                                  size={13}
                                  color="#1D4ED8"
                                />
                                <Text style={styles.recDownloadChipText}>Open / Save</Text>
                              </TouchableOpacity>
                            ) : null}
                          </View>
                        ) : null}
                      </View>
                      <MaterialIcons name="verified" size={18} color={AppColors.primaryDark} />
                    </View>
                  );
                })
              )}
            </View>
          )}

          {tabIdx === 2 && (
            <View>
              <View style={styles.tabHeaderRow}>
                <Text style={styles.tabHeading}>Linked Booking History</Text>
                <TouchableOpacity
                  onPress={() => {
                    setTabIndex(3);
                    navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
                  }}
                >
                  <Text style={styles.tabAddText}>View All Bookings</Text>
                </TouchableOpacity>
              </View>
              {bookings.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Text style={styles.emptyBoxText}>No appointments booked yet with this card.</Text>
                </View>
              ) : (
                bookings.slice(0, 3).map((b) => (
                  <View key={b.id} style={styles.listCard}>
                    <Image
                      source={resolveImageSource(b.serviceImage)}
                      style={styles.bookingThumb}
                      resizeMode="cover"
                    />
                    <View style={{ flex: 1, marginHorizontal: 12 }}>
                      <Text style={styles.listTitle}>{b.serviceName}</Text>
                      <Text style={styles.listSub}>
                        {formatDdMmm(b.scheduledDate)} at {b.scheduledTime}
                      </Text>
                    </View>
                    <View style={styles.bookingStatusPill}>
                      <Text style={styles.bookingStatusText}>{b.status}</Text>
                    </View>
                  </View>
                ))
              )}
            </View>
          )}
        </View>

        {/* Advantages Box */}
        <View style={styles.benefitsBox}>
          <View style={styles.benefitsHeader}>
            <MaterialIcons name="verified-user" size={20} color={AppColors.primaryDark} />
            <Text style={styles.benefitsTitle}>Digital Health Card Advantages</Text>
          </View>
          {[
            'Lifetime Free Unique Patient ID (No renewal fees ever)',
            'Entire family covered under a unified digital profile',
            'Instant QR code scan for expedited emergency doctor visits',
            '100% private, encrypted & cloud-backed medical records',
          ].map((txt) => (
            <View key={txt} style={styles.benefitRow}>
              <MaterialIcons name="check-circle" size={16} color={AppColors.primaryDark} />
              <Text style={styles.benefitText}>{txt}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* QR Code Verification Dialog */}
      <Modal
        visible={qrVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setQrVisible(false)}
      >
        <View style={styles.dialogOverlay}>
          <View style={styles.dialogCard}>
            <View style={styles.qrDialogHeader}>
              <MaterialIcons name="qr-code-2" size={22} color={AppColors.primaryDark} />
              <Text style={styles.qrDialogTitle}>Health Card QR Verification</Text>
            </View>

            <View style={styles.qrDialogFrame}>
              {isRegisteredBackendCard && verifyPageUrl ? (
                <QrCodeSvg
                  value={verifyPageUrl}
                  size={136}
                  color={isCardInactive ? '#94A3B8' : '#004D26'}
                />
              ) : (
                <MaterialIcons name="qr-code-2" size={64} color={AppColors.textSlate} />
              )}
            </View>

            <Text style={styles.qrDialogId}>{patientId || 'Card not issued'}</Text>
            <Text style={styles.qrDialogUser}>
              {verificationData?.patientName || patientName || 'Patient details unavailable'}
              {(verificationData?.age ?? patientAge) !== undefined
                ? ` · ${verificationData?.age ?? patientAge} years`
                : ''}
              {(verificationData?.gender || patientGender)
                ? ` · ${verificationData?.gender || patientGender}`
                : ''}
            </Text>

            {isRegisteredBackendCard ? (
              <View style={styles.verifyStatusBox}>
                {verifyingQr ? (
                  <View style={styles.verifyRow}>
                    <ActivityIndicator size="small" color={AppColors.primaryDark} />
                    <Text style={styles.verifyLoadingText}>
                      Verifying against Dr Jhatka Medicare central database...
                    </Text>
                  </View>
                ) : verificationError ? (
                  <Text style={styles.verifyErrorText}>{verificationError}</Text>
                ) : verificationData ? (
                  <>
                    <View style={styles.verifyBadgeRow}>
                      <MaterialIcons
                        name={verificationData.verified ? 'verified' : 'gpp-bad'}
                        size={16}
                        color={verificationData.verified ? AppColors.primaryDark : AppColors.error}
                      />
                      <Text
                        style={[
                          styles.verifyBadgeText,
                          !verificationData.verified && { color: AppColors.error },
                        ]}
                      >
                        {verificationData.verified
                          ? `VERIFIED · ${verificationData.cardStatus}`
                          : `CARD ${verificationData.cardStatus}`}
                      </Text>
                    </View>
                    {verificationData.familyId ? (
                      <Text style={styles.verifyMeta}>
                        Family ID: {verificationData.familyId} · Version v{verificationData.cardVersion || 1}
                      </Text>
                    ) : null}
                    {verificationData.issuedAt ? (
                      <Text style={styles.verifyMeta}>
                        Issued: {formatDdMmmYyyy(verificationData.issuedAt)}
                      </Text>
                    ) : null}
                    {verificationData.helpline ? (
                      <Text style={styles.verifyMeta}>Helpline: {verificationData.helpline}</Text>
                    ) : null}
                  </>
                ) : null}
              </View>
            ) : (
              <Text style={styles.qrDialogNote}>
                Register your Free Digital Health Card to generate your scannable verification QR.
              </Text>
            )}

            <View style={styles.qrDialogBtnRow}>
              {isRegisteredBackendCard && (
                <>
                  <TouchableOpacity
                    disabled={verifyingQr}
                    onPress={() => void runCardVerification()}
                    style={styles.qrSecondaryBtn}
                  >
                    <MaterialIcons name="verified-user" size={15} color={AppColors.primaryDark} />
                    <Text style={styles.qrSecondaryBtnText}>Re-verify</Text>
                  </TouchableOpacity>
                  <TouchableOpacity onPress={handleShareCard} style={styles.qrPrimaryBtn}>
                    <MaterialIcons name="share" size={15} color="#FFFFFF" />
                    <Text style={styles.qrPrimaryBtnText}>Share QR</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>

            <TouchableOpacity onPress={() => setQrVisible(false)} style={styles.closeDialogBtn}>
              <Text style={styles.closeDialogText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Deactivate Confirmation Modal */}
      <Modal
        visible={deactivateModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDeactivateModalVisible(false)}
      >
        <View style={styles.dialogOverlay}>
          <View style={styles.dialogCard}>
            <View style={styles.qrDialogHeader}>
              <MaterialIcons name="gpp-maybe" size={22} color={AppColors.error} />
              <Text style={styles.qrDialogTitle}>Deactivate Health Card?</Text>
            </View>
            <Text style={styles.deactivateWarnText}>
              Your permanent Patient ID ({patientId}) and medical records stay intact. QR
              verification will show INACTIVE until you reactivate the card.
            </Text>
            <View style={styles.reasonChipsWrap}>
              {['Lost Phone', 'Suspected Misuse', 'Temporary Pause'].map((r) => (
                <TouchableOpacity
                  key={r}
                  onPress={() => setDeactivateReasonInput(r)}
                  style={[
                    styles.reasonChip,
                    deactivateReasonInput === r && styles.reasonChipActive,
                  ]}
                >
                  <Text
                    style={[
                      styles.reasonChipText,
                      deactivateReasonInput === r && { color: '#FFFFFF' },
                    ]}
                  >
                    {r}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              value={deactivateReasonInput}
              onChangeText={setDeactivateReasonInput}
              placeholder="Reason (optional)"
              placeholderTextColor={AppColors.textLight}
              style={[styles.modalInput, { width: '100%', marginTop: 8 }]}
            />
            <View style={styles.qrDialogBtnRow}>
              <TouchableOpacity
                disabled={statusUpdating}
                onPress={() => setDeactivateModalVisible(false)}
                style={styles.qrSecondaryBtn}
              >
                <Text style={styles.qrSecondaryBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={statusUpdating}
                onPress={() =>
                  void handleCardStatusToggle(
                    'deactivate',
                    deactivateReasonInput.trim() || 'Deactivated by Patient'
                  )
                }
                style={styles.confirmDeactivateBtn}
              >
                {statusUpdating ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.qrPrimaryBtnText}>Deactivate Card</Text>
                )}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Registration Modal */}
      <Modal
        visible={regModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setRegModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.sheetOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <TouchableOpacity
            style={{ flex: 1 }}
            activeOpacity={1}
            onPress={() => setRegModalVisible(false)}
          />
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {isRegisteredBackendCard ? 'Update Health Card' : 'Health Card Registration'}
              </Text>
              <TouchableOpacity onPress={() => setRegModalVisible(false)}>
                <MaterialIcons name="close" size={24} color={AppColors.textDark} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSub}>
              {isRegisteredBackendCard
                ? 'Update your photo and details linked to your permanent Patient ID'
                : 'Instant free generation of your verified unique Patient ID'}
            </Text>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              {/* Passport Photo Picker */}
              <View style={styles.photoPickerRow}>
                <View style={styles.photoPreviewCircle}>
                  {regPhotoDataUrl || patientPhoto ? (
                    <Image
                      source={regPhotoDataUrl ? { uri: regPhotoDataUrl } : patientPhoto}
                      style={styles.patientAvatarImage}
                      resizeMode="cover"
                    />
                  ) : (
                    <MaterialIcons name="person" size={34} color={AppColors.primaryDark} />
                  )}
                </View>
                <View style={styles.photoPickerActions}>
                  <Text style={styles.photoPickerLabel}>Card Passport Photo</Text>
                  <View style={styles.photoPickerBtns}>
                    <TouchableOpacity
                      onPress={() => void handlePickCardPhoto('camera')}
                      style={styles.photoActionBtn}
                    >
                      <MaterialIcons name="photo-camera" size={15} color={AppColors.primaryDark} />
                      <Text style={styles.photoActionText}>Camera</Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      onPress={() => void handlePickCardPhoto('gallery')}
                      style={styles.photoActionBtn}
                    >
                      <MaterialIcons name="photo-library" size={15} color={AppColors.primaryDark} />
                      <Text style={styles.photoActionText}>Gallery</Text>
                    </TouchableOpacity>
                    {regPhotoDataUrl ? (
                      <TouchableOpacity
                        onPress={() => setRegPhotoDataUrl(undefined)}
                        style={styles.photoClearBtn}
                      >
                        <MaterialIcons name="close" size={15} color={AppColors.error} />
                      </TouchableOpacity>
                    ) : null}
                  </View>
                </View>
              </View>

              <TextInput
                value={regName}
                onChangeText={setRegName}
                placeholder="Full Name"
                style={styles.modalInput}
              />
              <View style={styles.modalRow}>
                <TextInput
                  value={regAge}
                  onChangeText={setRegAge}
                  placeholder="Age"
                  keyboardType="number-pad"
                  style={[styles.modalInput, { flex: 1, marginRight: 8 }]}
                />
                <View style={[styles.chipSwitchRow, { flex: 2 }]}>
                  {['Male', 'Female', 'Other'].map((g) => (
                    <TouchableOpacity
                      key={g}
                      onPress={() => setRegGender(g)}
                      style={[styles.miniPill, regGender === g && styles.miniPillActive]}
                    >
                      <Text style={[styles.miniPillText, regGender === g && { color: '#FFFFFF' }]}>
                        {g}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </View>
              <View style={styles.bloodWrap}>
                {['A+', 'A-', 'B+', 'B-', 'O+', 'O-', 'AB+', 'AB-'].map((bg) => (
                  <TouchableOpacity
                    key={bg}
                    onPress={() => setRegBlood(bg)}
                    style={[styles.bloodChip, regBlood === bg && styles.miniPillActive]}
                  >
                    <Text style={[styles.miniPillText, regBlood === bg && { color: '#FFFFFF' }]}>
                      {bg}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
              <TextInput
                value={regPhone}
                onChangeText={setRegPhone}
                placeholder="Mobile Phone"
                keyboardType="phone-pad"
                style={styles.modalInput}
              />
              <View style={styles.modalRow}>
                <TextInput
                  value={regCity}
                  onChangeText={setRegCity}
                  placeholder="City"
                  style={[styles.modalInput, { flex: 1, marginRight: 8 }]}
                />
                <TextInput
                  value={regPincode}
                  onChangeText={setRegPincode}
                  placeholder="Pincode"
                  keyboardType="number-pad"
                  maxLength={6}
                  style={[styles.modalInput, { flex: 1 }]}
                />
              </View>
              <TextInput
                value={regAddr}
                onChangeText={setRegAddr}
                placeholder="Full Address"
                style={styles.modalInput}
              />
              <TouchableOpacity
                disabled={savingReg}
                onPress={saveRegistration}
                style={[styles.modalSaveBtn, savingReg && { opacity: 0.7 }]}
              >
                {savingReg ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.modalSaveText}>
                    {isRegisteredBackendCard ? 'Save Health Card Changes' : 'Generate Free Health Card'}
                  </Text>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Add Family Member Modal */}
      <Modal
        visible={addFamModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAddFamModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.sheetOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <TouchableOpacity
            style={{ flex: 1 }}
            activeOpacity={1}
            onPress={() => setAddFamModalVisible(false)}
          />
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Family Member</Text>
              <TouchableOpacity onPress={() => setAddFamModalVisible(false)}>
                <MaterialIcons name="close" size={24} color={AppColors.textDark} />
              </TouchableOpacity>
            </View>
            <TextInput
              value={famName}
              onChangeText={setFamName}
              placeholder="Member Full Name"
              style={styles.modalInput}
            />
            <View style={styles.modalRow}>
              <TextInput
                value={famAge}
                onChangeText={setFamAge}
                placeholder="Age"
                keyboardType="number-pad"
                style={[styles.modalInput, { flex: 1, marginRight: 8 }]}
              />
              <View style={[styles.chipSwitchRow, { flex: 2 }]}>
                {['Male', 'Female', 'Other'].map((g) => (
                  <TouchableOpacity
                    key={g}
                    onPress={() => setFamGender(g)}
                    style={[styles.miniPill, famGender === g && styles.miniPillActive]}
                  >
                    <Text style={[styles.miniPillText, famGender === g && { color: '#FFFFFF' }]}>
                      {g}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View style={styles.bloodWrap}>
              {['Spouse', 'Child', 'Mother', 'Father', 'Sibling'].map((rel) => (
                <TouchableOpacity
                  key={rel}
                  onPress={() => setFamRelation(rel)}
                  style={[styles.bloodChip, famRelation === rel && styles.miniPillActive]}
                >
                  <Text style={[styles.miniPillText, famRelation === rel && { color: '#FFFFFF' }]}>
                    {rel}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <View style={styles.bloodWrap}>
              {['A+', 'B+', 'O+', 'AB+', 'Unknown'].map((bg) => (
                <TouchableOpacity
                  key={bg}
                  onPress={() => setFamBlood(bg)}
                  style={[styles.bloodChip, famBlood === bg && styles.miniPillActive]}
                >
                  <Text style={[styles.miniPillText, famBlood === bg && { color: '#FFFFFF' }]}>
                    {bg}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              value={famPhone}
              onChangeText={setFamPhone}
              placeholder="Mobile Number"
              keyboardType="phone-pad"
              style={styles.modalInput}
            />
            {famError ? <Text style={styles.famErrorText}>{famError}</Text> : null}
            <TouchableOpacity
              disabled={savingFam}
              onPress={() => void saveFamilyMember()}
              style={[styles.modalSaveBtn, savingFam && { opacity: 0.7 }]}
            >
              {savingFam ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.modalSaveText}>Add to Health Card</Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Add Health Record Modal */}
      <Modal
        visible={addRecModalVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setAddRecModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.sheetOverlay}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <TouchableOpacity
            style={{ flex: 1 }}
            activeOpacity={1}
            onPress={() => setAddRecModalVisible(false)}
          />
          <View style={styles.modalSheet}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Add Health Record</Text>
              <TouchableOpacity onPress={() => setAddRecModalVisible(false)}>
                <MaterialIcons name="close" size={24} color={AppColors.textDark} />
              </TouchableOpacity>
            </View>
            <TextInput
              value={recTitle}
              onChangeText={setRecTitle}
              placeholder="Record Title (e.g. Lipid Profile, MRI Brain)"
              style={styles.modalInput}
            />
            <View style={styles.bloodWrap}>
              {['Prescription', 'Lab Report', 'Discharge Summary', 'Vaccination'].map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => setRecCategory(c)}
                  style={[styles.bloodChip, recCategory === c && styles.miniPillActive]}
                >
                  <Text style={[styles.miniPillText, recCategory === c && { color: '#FFFFFF' }]}>
                    {c}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            <TextInput
              value={recDoctorOrLab}
              onChangeText={setRecDoctorOrLab}
              placeholder="Doctor or Lab Name (optional)"
              style={styles.modalInput}
            />
            <TextInput
              value={recNotes}
              onChangeText={setRecNotes}
              placeholder="Key Summary / Doctor Note"
              style={styles.modalInput}
            />

            <View style={styles.recAttachBox}>
              <Text style={styles.recAttachLabel}>Attach Prescription / Report Photo (Optional)</Text>
              <View style={styles.photoPickerBtns}>
                <TouchableOpacity
                  onPress={() => void handlePickRecordFile('camera')}
                  style={styles.photoActionBtn}
                >
                  <MaterialIcons name="photo-camera" size={15} color={AppColors.primaryDark} />
                  <Text style={styles.photoActionText}>Camera</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => void handlePickRecordFile('gallery')}
                  style={styles.photoActionBtn}
                >
                  <MaterialIcons name="photo-library" size={15} color={AppColors.primaryDark} />
                  <Text style={styles.photoActionText}>Gallery</Text>
                </TouchableOpacity>
                {recFile ? (
                  <TouchableOpacity
                    onPress={() => setRecFile(null)}
                    style={styles.photoClearBtn}
                  >
                    <MaterialIcons name="close" size={15} color={AppColors.error} />
                  </TouchableOpacity>
                ) : null}
              </View>
              {recFile ? (
                <View style={styles.recFileSelectedRow}>
                  <Image source={{ uri: recFile.uri }} style={styles.recFileThumb} />
                  <Text style={styles.recFileName} numberOfLines={1}>
                    {recFile.name}
                  </Text>
                </View>
              ) : null}
            </View>

            {recError ? <Text style={styles.famErrorText}>{recError}</Text> : null}

            <TouchableOpacity
              disabled={savingRec}
              onPress={() => void saveRecord()}
              style={[styles.modalSaveBtn, savingRec && { opacity: 0.7 }]}
            >
              {savingRec ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.modalSaveText}>
                  {recFile ? 'Upload & Save Record' : 'Save Record'}
                </Text>
              )}
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Health Record File Preview Modal */}
      <Modal
        visible={Boolean(previewRecord)}
        animationType="slide"
        onRequestClose={() => setPreviewRecord(null)}
      >
        <SafeAreaView style={styles.recViewerSafe}>
          <View style={styles.recViewerHeader}>
            <TouchableOpacity
              onPress={() => setPreviewRecord(null)}
              style={styles.backBtn}
            >
              <MaterialIcons name="close" size={24} color={AppColors.textDark} />
            </TouchableOpacity>
            <Text style={styles.recViewerTitle} numberOfLines={1}>
              {previewRecord?.title || 'Medical Record'}
            </Text>
            {previewRecord?.downloadUrl || previewRecord?.fileUrl ? (
              <TouchableOpacity
                onPress={() => {
                  const target = previewRecord.downloadUrl || previewRecord.fileUrl;
                  if (target && /^https?:\/\//i.test(target)) {
                    void WebBrowser.openBrowserAsync(target);
                  } else if (target) {
                    void Sharing.shareAsync(target).catch(() => {});
                  }
                }}
              >
                <MaterialIcons name="open-in-new" size={22} color={AppColors.primaryDark} />
              </TouchableOpacity>
            ) : null}
          </View>
          <View style={styles.recViewerBody}>
            {previewRecord?.fileUrl && !previewError ? (
              previewRecord.fileType?.includes('pdf') ||
              previewRecord.fileUrl.toLowerCase().includes('.pdf') ||
              /^https?:\/\//i.test(previewRecord.fileUrl) ? (
                <WebView
                  source={{ uri: previewRecord.fileUrl }}
                  style={{ flex: 1 }}
                  onLoadEnd={() => setPreviewLoading(false)}
                  onError={() => {
                    setPreviewLoading(false);
                    setPreviewError(true);
                  }}
                />
              ) : (
                <Image
                  source={{ uri: previewRecord.fileUrl }}
                  style={{ flex: 1 }}
                  resizeMode="contain"
                  onLoadEnd={() => setPreviewLoading(false)}
                  onError={() => {
                    setPreviewLoading(false);
                    setPreviewError(true);
                  }}
                />
              )
            ) : (
              <View style={styles.recViewerFallback}>
                <MaterialIcons name="description" size={44} color={AppColors.textLight} />
                <Text style={styles.recViewerFallbackTitle}>Unable to preview inline</Text>
                {previewRecord?.fileUrl || previewRecord?.downloadUrl ? (
                  <TouchableOpacity
                    onPress={() => {
                      const target = previewRecord?.downloadUrl || previewRecord?.fileUrl;
                      if (target) void Linking.openURL(target).catch(() => {});
                    }}
                    style={styles.recPreviewChip}
                  >
                    <Text style={styles.recPreviewChipText}>Open Externally</Text>
                  </TouchableOpacity>
                ) : null}
              </View>
            )}
            {previewLoading && !previewError ? (
              <View style={styles.recViewerLoader} pointerEvents="none">
                <ActivityIndicator size="large" color={AppColors.primaryDark} />
              </View>
            ) : null}
          </View>
        </SafeAreaView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  appBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 54 },
  backBtn: { marginRight: 14, padding: 4 },
  appBarTitle: { flex: 1, fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textDark },
  demoStrip: {
    alignItems: 'flex-start',
    paddingHorizontal: 16,
    marginTop: 12,
    marginBottom: 14,
    gap: 6,
  },
  demoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.inputBg,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  demoPillVerified: { backgroundColor: AppColors.mintPillBg, borderColor: AppColors.mintStroke },
  demoPillPending: { backgroundColor: '#FEF3C7', borderColor: '#FDE68A' },
  demoPillInactive: { backgroundColor: '#FEE2E2', borderColor: '#FECACA' },
  demoPillUnregistered: { backgroundColor: AppColors.inputBg, borderColor: AppColors.border },
  demoPillText: {
    fontFamily: FontFamily.extraBold,
    fontSize: 10,
    color: AppColors.textMedium,
    marginLeft: 5,
    letterSpacing: 0.3,
  },
  demoSub: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium },
  cardOuter: {
    marginHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: AppColors.primaryEmerald,
    ...createShadow(AppColors.primaryDark, 0.12, 16, 5, 4),
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingTop: 12,
    paddingBottom: 10,
  },
  cardLogoImg: { width: 142, height: 44, flexShrink: 1 },
  cardBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.primaryDark,
    borderRadius: 8,
    paddingHorizontal: 7,
    paddingVertical: 6,
  },
  cardBadgeText: { fontFamily: FontFamily.extraBold, fontSize: 9, color: '#FFFFFF', marginLeft: 4 },
  cardDivider: { height: 1, backgroundColor: AppColors.border },
  cardBody: { flexDirection: 'row', alignItems: 'center', padding: 12 },
  patientAvatarBox: {
    width: 56,
    height: 64,
    borderRadius: 12,
    backgroundColor: AppColors.mintPillBg,
    borderWidth: 1,
    borderColor: AppColors.mintStroke,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  patientAvatarImage: {
    width: '100%',
    height: '100%',
  },
  avatarEditBadge: {
    position: 'absolute',
    right: 3,
    bottom: 3,
    width: 18,
    height: 18,
    borderRadius: 9,
    backgroundColor: AppColors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: '#FFFFFF',
  },
  photoPickerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.mintBackground,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    padding: 12,
    marginBottom: 12,
    gap: 12,
  },
  photoPreviewCircle: {
    width: 58,
    height: 64,
    borderRadius: 12,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: AppColors.mintStroke,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
  },
  photoPickerActions: { flex: 1 },
  photoPickerLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 12.5,
    color: AppColors.textDark,
    marginBottom: 6,
  },
  photoPickerBtns: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  photoActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AppColors.primaryDark,
    paddingHorizontal: 10,
    paddingVertical: 7,
  },
  photoActionText: { fontFamily: FontFamily.bold, fontSize: 11.5, color: AppColors.primaryDark },
  photoClearBtn: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: '#FEE2E2',
    alignItems: 'center',
    justifyContent: 'center',
  },
  patientDetails: {
    flex: 1,
    minWidth: 0,
    marginHorizontal: 10,
  },
  fieldTiny: { fontFamily: FontFamily.semiBold, fontSize: 9, color: AppColors.textSlate, letterSpacing: 0.6 },
  patientIdText: {
    fontFamily: FontFamily.extraBold,
    fontSize: 14,
    color: AppColors.textDark,
    letterSpacing: 0.3,
  },
  patientNameLabel: { marginTop: 5 },
  patientNameText: { fontFamily: FontFamily.extraBold, fontSize: 13, color: AppColors.textDark },
  patientAgeGender: { fontFamily: FontFamily.semiBold, fontSize: 10, color: AppColors.textMedium, marginTop: 3 },
  qrAction: { alignItems: 'center', width: 62 },
  qrBox: {
    width: 54,
    height: 54,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.inputBg,
    borderRadius: 9,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  scanLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 8,
    lineHeight: 11,
    color: AppColors.textMedium,
    textAlign: 'center',
    marginTop: 4,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
    gap: 7,
    backgroundColor: '#F4FBF7',
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    paddingHorizontal: 10,
    paddingVertical: 9,
  },
  footerChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    paddingHorizontal: 7,
    paddingVertical: 6,
  },
  footerChipText: { fontFamily: FontFamily.bold, fontSize: 9, color: AppColors.primaryDark, marginLeft: 4 },
  verifiedGreenPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.primaryEmerald,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 6,
  },
  statusPillPending: {
    backgroundColor: '#B45309',
  },
  statusPillInactive: {
    backgroundColor: AppColors.error,
  },
  verifiedGreenText: { fontFamily: FontFamily.bold, fontSize: 9, color: '#FFFFFF', marginLeft: 4 },
  actionsRow: { flexDirection: 'row', gap: 8, paddingHorizontal: 16, paddingVertical: 12 },
  outlineActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.primaryDark,
    paddingVertical: 11,
  },
  outlineActionText: { fontFamily: FontFamily.bold, fontSize: 11, color: AppColors.primaryDark, marginLeft: 5 },
  fillActionBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: AppColors.primaryDark,
    paddingVertical: 11,
  },
  fillActionText: { fontFamily: FontFamily.bold, fontSize: 11, color: '#FFFFFF' },
  sectionSeparator: { height: 1, backgroundColor: '#F1F5F9', marginVertical: 10 },
  tabBarBox: {
    flexDirection: 'row',
    marginHorizontal: 16,
    backgroundColor: AppColors.inputBg,
    borderRadius: 12,
    padding: 4,
  },
  tabItem: { flex: 1, paddingVertical: 9, borderRadius: 10, alignItems: 'center' },
  tabItemActive: { backgroundColor: '#FFFFFF', ...createShadow('#000000', 0.05, 4, 1, 2) },
  tabText: { fontFamily: FontFamily.semiBold, fontSize: 12.5, color: AppColors.textMedium },
  tabTextActive: { fontFamily: FontFamily.bold, color: AppColors.primaryDark },
  tabContentPad: { paddingHorizontal: 16, paddingTop: 12 },
  tabHeaderRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  tabHeading: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textDark },
  tabAddBtn: { flexDirection: 'row', alignItems: 'center' },
  tabAddText: { fontFamily: FontFamily.bold, fontSize: 12, color: AppColors.primaryDark, marginLeft: 3 },
  emptyBox: { padding: 20, backgroundColor: AppColors.inputBg, borderRadius: 12, alignItems: 'center' },
  emptyBoxText: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium, textAlign: 'center' },
  listCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.border,
    marginBottom: 8,
  },
  famCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: AppColors.mintIconBg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  famInitial: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.primaryDark },
  listTitle: { fontFamily: FontFamily.bold, fontSize: 13, color: AppColors.textDark },
  listSub: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium, marginTop: 2 },
  recCircle: { padding: 10, borderRadius: 20, backgroundColor: AppColors.mintIconBg },
  recNotes: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textDark, marginTop: 2 },
  bookingThumb: { width: 44, height: 44, borderRadius: 8 },
  bookingStatusPill: { backgroundColor: AppColors.mintIconBg, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3 },
  bookingStatusText: { fontFamily: FontFamily.bold, fontSize: 10, color: AppColors.primaryDark },
  benefitsBox: {
    marginHorizontal: 16,
    marginTop: 20,
    padding: 16,
    backgroundColor: AppColors.mintBackground,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
  },
  benefitsHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  benefitsTitle: { fontFamily: FontFamily.extraBold, fontSize: 14, color: AppColors.primaryDark, marginLeft: 8 },
  benefitRow: { flexDirection: 'row', alignItems: 'flex-start', marginVertical: 3 },
  benefitText: { flex: 1, fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textDark, marginLeft: 8 },
  dialogOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 28,
  },
  dialogCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    alignItems: 'center',
  },
  qrDialogHeader: { flexDirection: 'row', alignItems: 'center', alignSelf: 'flex-start', marginBottom: 14 },
  qrDialogTitle: { fontFamily: FontFamily.bold, fontSize: 16, color: AppColors.textDark, marginLeft: 8 },
  qrDialogFrame: {
    width: 156,
    height: 156,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    padding: 8,
  },
  manageCardBox: {
    marginHorizontal: 16,
    marginBottom: 8,
    padding: 14,
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  manageSectionHead: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  manageSectionTitle: { fontFamily: FontFamily.bold, fontSize: 13, color: AppColors.textDark },
  manageSectionSub: {
    fontFamily: FontFamily.regular,
    fontSize: 11.5,
    color: AppColors.textMedium,
    marginTop: 3,
  },
  resendRow: { flexDirection: 'row', gap: 8, marginTop: 10 },
  resendBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AppColors.primaryDark,
    backgroundColor: '#FFFFFF',
    paddingVertical: 9,
  },
  resendBtnPrimary: {
    backgroundColor: AppColors.primaryDark,
  },
  resendBtnText: { fontFamily: FontFamily.bold, fontSize: 11, color: AppColors.primaryDark },
  manageDivider: { height: 1, backgroundColor: AppColors.border, marginVertical: 12 },
  statusControlRow: { flexDirection: 'row', alignItems: 'center' },
  deactivateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#FCA5A5',
    backgroundColor: '#FEF2F2',
    paddingHorizontal: 12,
    paddingVertical: 9,
  },
  deactivateBtnText: { fontFamily: FontFamily.bold, fontSize: 11.5, color: AppColors.error },
  reactivateBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    borderRadius: 10,
    backgroundColor: AppColors.primaryDark,
    paddingHorizontal: 14,
    paddingVertical: 9,
  },
  reactivateBtnText: { fontFamily: FontFamily.bold, fontSize: 12, color: '#FFFFFF' },
  verifyStatusBox: {
    width: '100%',
    marginTop: 12,
    padding: 12,
    borderRadius: 12,
    backgroundColor: AppColors.mintBackground,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    alignItems: 'center',
  },
  verifyRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  verifyLoadingText: { fontFamily: FontFamily.medium, fontSize: 12, color: AppColors.textMedium },
  verifyErrorText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: AppColors.error,
    textAlign: 'center',
  },
  verifyBadgeRow: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  verifyBadgeText: { fontFamily: FontFamily.extraBold, fontSize: 12, color: AppColors.primaryDark },
  verifyMeta: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium, marginTop: 3 },
  qrDialogBtnRow: {
    flexDirection: 'row',
    gap: 10,
    width: '100%',
    marginTop: 14,
  },
  qrSecondaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.primaryDark,
    paddingVertical: 10,
  },
  qrSecondaryBtnText: { fontFamily: FontFamily.bold, fontSize: 12.5, color: AppColors.primaryDark },
  qrPrimaryBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: 12,
    backgroundColor: AppColors.primaryDark,
    paddingVertical: 10,
  },
  qrPrimaryBtnText: { fontFamily: FontFamily.bold, fontSize: 12.5, color: '#FFFFFF' },
  confirmDeactivateBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: AppColors.error,
    paddingVertical: 10,
  },
  deactivateWarnText: {
    fontFamily: FontFamily.regular,
    fontSize: 12.5,
    color: AppColors.textMedium,
    textAlign: 'center',
    lineHeight: 18,
  },
  reasonChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 8,
    marginTop: 12,
  },
  reasonChip: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.border,
    backgroundColor: AppColors.inputBg,
    paddingHorizontal: 11,
    paddingVertical: 6,
  },
  reasonChipActive: {
    backgroundColor: AppColors.primaryDark,
    borderColor: AppColors.primaryDark,
  },
  reasonChipText: { fontFamily: FontFamily.semiBold, fontSize: 11.5, color: AppColors.textDark },
  qrDialogId: {
    fontFamily: FontFamily.extraBold,
    fontSize: 16,
    color: AppColors.primaryDark,
    letterSpacing: 1.2,
    marginTop: 12,
  },
  qrDialogUser: { fontFamily: FontFamily.semiBold, fontSize: 13, color: AppColors.textDark, marginTop: 2 },
  qrDialogNote: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium, textAlign: 'center', marginTop: 6 },
  closeDialogBtn: { marginTop: 14, paddingHorizontal: 20, paddingVertical: 8 },
  closeDialogText: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.primaryDark },
  sheetOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  modalSheet: {
    maxHeight: '85%',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  modalTitle: { fontFamily: FontFamily.extraBold, fontSize: 18, color: AppColors.textDark },
  modalSub: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium, marginTop: 4, marginBottom: 14 },
  modalInput: {
    backgroundColor: AppColors.inputBg,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: AppColors.textDark,
    marginBottom: 12,
  },
  modalRow: { flexDirection: 'row', alignItems: 'center' },
  chipSwitchRow: { flexDirection: 'row', marginBottom: 12 },
  miniPill: {
    flex: 1,
    paddingVertical: 11,
    borderRadius: 12,
    backgroundColor: AppColors.mintBackground,
    alignItems: 'center',
    marginHorizontal: 2,
  },
  miniPillActive: { backgroundColor: AppColors.primaryDark },
  miniPillText: { fontFamily: FontFamily.bold, fontSize: 11.5, color: AppColors.textDark },
  bloodWrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 12 },
  bloodChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    backgroundColor: AppColors.mintBackground,
    marginRight: 6,
    marginBottom: 6,
  },
  modalSaveBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: AppColors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
    marginBottom: 10,
  },
  modalSaveText: { fontFamily: FontFamily.bold, fontSize: 15, color: '#FFFFFF' },
  cardSideControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    marginBottom: 10,
  },
  sideSegmented: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    borderRadius: 10,
    padding: 3,
    gap: 4,
  },
  sideTab: {
    paddingHorizontal: 11,
    paddingVertical: 6,
    borderRadius: 8,
  },
  sideTabActive: {
    backgroundColor: '#FFFFFF',
    ...createShadow('#000000', 0.06, 3, 1, 1),
  },
  sideTabText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11.5,
    color: AppColors.textMedium,
  },
  sideTabTextActive: {
    fontFamily: FontFamily.bold,
    color: '#006837',
  },
  versionBadge: {
    backgroundColor: '#F1F5F9',
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  versionBadgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    color: AppColors.textMedium,
  },
  cardSectionWrap: {
    marginBottom: 14,
  },
  sideCaption: {
    fontFamily: FontFamily.bold,
    fontSize: 10,
    letterSpacing: 1,
    color: AppColors.textSlate,
    marginLeft: 18,
    marginBottom: 5,
  },
  freeCardCornerBadge: {
    backgroundColor: '#006837',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderBottomLeftRadius: 14,
    borderTopRightRadius: 16,
    marginRight: -12,
    marginTop: -12,
    alignItems: 'center',
  },
  freeCardTiny: {
    fontFamily: FontFamily.bold,
    fontSize: 8,
    letterSpacing: 0.8,
    color: '#A7F3D0',
  },
  freeCardTitle: {
    fontFamily: FontFamily.extraBold,
    fontSize: 10.5,
    letterSpacing: 0.4,
    color: '#FFFFFF',
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 3,
  },
  detailLabel: {
    width: 58,
    fontFamily: FontFamily.semiBold,
    fontSize: 9.5,
    color: '#4B5563',
  },
  detailColon: {
    width: 7,
    fontFamily: FontFamily.semiBold,
    fontSize: 9.5,
    color: '#4B5563',
  },
  detailValueBold: {
    flex: 1,
    fontFamily: FontFamily.extraBold,
    fontSize: 10.5,
    color: '#111827',
  },
  detailValue: {
    flex: 1,
    fontFamily: FontFamily.bold,
    fontSize: 9.5,
    color: '#1F2937',
  },
  detailBloodValue: {
    flex: 1,
    fontFamily: FontFamily.extraBold,
    fontSize: 10.5,
    color: '#DC2626',
  },
  idHighlightPill: {
    backgroundColor: '#DCFCE7',
    borderRadius: 4,
    paddingHorizontal: 5,
    paddingVertical: 1,
    flexShrink: 1,
  },
  idHighlightText: {
    fontFamily: FontFamily.extraBold,
    fontSize: 9.5,
    color: '#006837',
    letterSpacing: 0.2,
  },
  cardStatusPill: {
    marginTop: 4,
    paddingHorizontal: 10,
    paddingVertical: 2.5,
    borderRadius: 999,
    backgroundColor: '#006837',
    width: '100%',
    alignItems: 'center',
  },
  cardStatusPillText: {
    fontFamily: FontFamily.extraBold,
    fontSize: 8.5,
    color: '#FFFFFF',
    letterSpacing: 0.6,
  },
  cardBottomBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderBottomLeftRadius: 17,
    borderBottomRightRadius: 17,
  },
  cardBottomBannerLeft: {
    flex: 1,
    fontFamily: FontFamily.semiBold,
    fontSize: 8.5,
    color: '#FFFFFF',
    marginRight: 6,
  },
  cardBottomBannerRight: {
    fontFamily: FontFamily.medium,
    fontSize: 8.5,
    fontStyle: 'italic',
    color: '#D1FAE5',
  },
  backWatermark: {
    position: 'absolute',
    width: 170,
    height: 170,
    alignSelf: 'center',
    top: 32,
    opacity: 0.06,
  },
  backHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 11,
    paddingBottom: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#D1FAE5',
  },
  backLogoImg: {
    width: 115,
    height: 32,
  },
  priorityBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#ECFDF5',
    borderWidth: 1,
    borderColor: '#A7F3D0',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  priorityBadgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 9.5,
    color: '#006837',
  },
  backBody: {
    flexDirection: 'row',
    paddingHorizontal: 12,
    paddingVertical: 12,
    gap: 10,
  },
  backLeftCol: {
    flex: 1.25,
    paddingRight: 4,
  },
  backHeading: {
    fontFamily: FontFamily.extraBold,
    fontSize: 9.5,
    color: '#004D26',
    marginBottom: 4,
    letterSpacing: 0.4,
  },
  backBullet: {
    fontFamily: FontFamily.medium,
    fontSize: 8.5,
    lineHeight: 13,
    color: '#374151',
    marginBottom: 2,
  },
  backIdFooter: {
    fontFamily: FontFamily.medium,
    fontSize: 8,
    color: '#6B7280',
    marginTop: 6,
  },
  backRightCol: {
    flex: 1,
    borderLeftWidth: 1,
    borderLeftColor: '#D1FAE5',
    paddingLeft: 10,
    justifyContent: 'center',
    gap: 8,
  },
  backContactRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  backIconCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
  },
  backContactMain: {
    fontFamily: FontFamily.bold,
    fontSize: 9.5,
    color: '#111827',
  },
  backContactSub: {
    fontFamily: FontFamily.medium,
    fontSize: 8.5,
    color: '#6B7280',
  },
  cardQuickNav: {
    flexDirection: 'row',
    justifyContent: 'center',
    gap: 8,
    paddingHorizontal: 16,
    marginTop: -2,
  },
  btnInnerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  hiddenFamBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FEF3C7',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginBottom: 10,
  },
  hiddenFamBarText: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: '#92400E',
    marginRight: 8,
  },
  restoreFamBtn: {
    backgroundColor: '#D97706',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  restoreFamBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    color: '#FFFFFF',
  },
  famErrorText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: AppColors.error,
    marginBottom: 8,
  },
  recHeaderActions: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  tabSecondaryBtn: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    backgroundColor: '#FFFFFF',
  },
  tabSecondaryText: { fontFamily: FontFamily.semiBold, fontSize: 11.5, color: AppColors.primaryDark },
  recFileActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 8 },
  recPreviewChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DCFCE7',
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  recPreviewChipText: { fontFamily: FontFamily.bold, fontSize: 11, color: AppColors.primaryDark },
  recDownloadChip: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: '#DBEAFE',
    borderRadius: 10,
    paddingHorizontal: 9,
    paddingVertical: 5,
  },
  recDownloadChipText: { fontFamily: FontFamily.bold, fontSize: 11, color: '#1D4ED8' },
  recAttachBox: {
    backgroundColor: AppColors.mintBackground,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    padding: 12,
    marginBottom: 12,
  },
  recAttachLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.textDark,
    marginBottom: 8,
  },
  recFileSelectedRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 10,
    gap: 10,
  },
  recFileThumb: { width: 40, height: 40, borderRadius: 8, backgroundColor: '#E5E7EB' },
  recFileName: { flex: 1, fontFamily: FontFamily.medium, fontSize: 12, color: AppColors.textDark },
  recViewerSafe: { flex: 1, backgroundColor: '#FFFFFF' },
  recViewerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 54,
    borderBottomWidth: 1,
    borderBottomColor: AppColors.border,
  },
  recViewerTitle: { flex: 1, fontFamily: FontFamily.bold, fontSize: 16, color: AppColors.textDark },
  recViewerBody: { flex: 1, backgroundColor: '#F9FAFB' },
  recViewerLoader: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.75)',
  },
  recViewerFallback: { flex: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 10 },
  recViewerFallbackTitle: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textDark },
});
