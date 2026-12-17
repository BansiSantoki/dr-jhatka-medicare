import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Linking,
  Modal,
  Platform,
  RefreshControl,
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
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import * as WebBrowser from 'expo-web-browser';
import { WebView } from 'react-native-webview';
import { AppColors, AppGradients } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import {
  BackendPrescriptionItem,
  contentApi,
  getPrescriptionFileUrl,
} from '../services/contentApi';
import { DEMO_PATIENT_ID, resolveProfilePhone10 } from '../utils/profileUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'Prescriptions'>;

interface PrescriptionItem {
  id: string;
  prescriptionId?: string;
  title: string;
  doctor: string;
  date: string;
  status: string;
  notes: string;
  fileName?: string;
  fileType?: string;
  fileSize?: number;
  previewUrl?: string;
  downloadUrl?: string;
  isDemo?: boolean;
}

const DEMO_PRESCRIPTIONS: PrescriptionItem[] = [
  {
    id: 'demo_rx_1',
    title: 'Knee Pain Physiotherapy Protocol',
    doctor: 'Dr. Rajesh Sharma (PT)',
    date: '20 Nov 2026',
    status: 'Verified',
    notes: 'Quadriceps strengthening & IFT 10 sessions',
    isDemo: true,
  },
  {
    id: 'demo_rx_2',
    title: 'General Health & Blood Sugar Report',
    doctor: 'Dr. Alok Verma (MD Medicine)',
    date: '12 Nov 2026',
    status: 'Verified',
    notes: 'Fasting blood sugar 108 mg/dL, HbA1c 5.8%',
    isDemo: true,
  },
];

function formatFileSize(bytes?: number): string {
  if (!bytes || !Number.isFinite(bytes) || bytes <= 0) return '';
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function isPdfItem(item: PrescriptionItem): boolean {
  const mime = item.fileType?.toLowerCase() || '';
  const name = item.fileName?.toLowerCase() || '';
  return mime.includes('pdf') || name.endsWith('.pdf');
}

function getStatusColor(status: string): string {
  const normalized = status.trim().toLowerCase();
  if (normalized === 'verified' || normalized === 'accepted') return AppColors.primaryDark;
  if (normalized === 'reviewed') return '#0284C7';
  if (normalized === 'rejected') return AppColors.error;
  return AppColors.warning;
}

function mapBackendPrescription(p: BackendPrescriptionItem): PrescriptionItem {
  const formattedDate = p.createdAt
    ? new Date(p.createdAt).toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'short',
        year: 'numeric',
      })
    : 'Recent';

  return {
    id: p.prescriptionId || p._id,
    prescriptionId: p.prescriptionId,
    title: p.prescriptionId ? `Prescription ${p.prescriptionId}` : 'Medical Prescription',
    doctor: p.reviewedBy
      ? `Reviewed by ${p.reviewedBy}`
      : p.uploadSource || 'Dr Jhatka Medicare',
    date: formattedDate,
    status: p.status || 'Pending',
    notes: p.notes?.trim() || 'Uploaded medical prescription',
    fileName: p.fileName,
    fileType: p.fileType,
    fileSize: p.fileSize,
    previewUrl: getPrescriptionFileUrl(p, false),
    downloadUrl: getPrescriptionFileUrl(p, true),
    isDemo: false,
  };
}

export const PrescriptionsScreen: React.FC<Props> = ({ navigation }) => {
  const { isLoggedIn, user, healthCard, showToast } = useApp();

  const queryKeys = useMemo(() => {
    const keys: string[] = [];
    if (user.patientId && user.patientId !== DEMO_PATIENT_ID) {
      keys.push(user.patientId);
    }
    if (healthCard.patientId && healthCard.patientId !== DEMO_PATIENT_ID) {
      keys.push(healthCard.patientId);
    }
    const phone = resolveProfilePhone10(user, healthCard);
    if (phone) {
      keys.push(phone);
    }
    return Array.from(new Set(keys));
  }, [healthCard, user]);

  const hasAccountIdentity = isLoggedIn || queryKeys.length > 0;

  const [prescriptions, setPrescriptions] = useState<PrescriptionItem[]>(
    hasAccountIdentity ? [] : DEMO_PRESCRIPTIONS
  );
  const [loading, setLoading] = useState<boolean>(queryKeys.length > 0);
  const [refreshing, setRefreshing] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [sheetVisible, setSheetVisible] = useState(false);
  const [uploadNotes, setUploadNotes] = useState('');
  const [previewItem, setPreviewItem] = useState<PrescriptionItem | null>(null);
  const [previewLoading, setPreviewLoading] = useState(false);
  const [previewError, setPreviewError] = useState(false);

  const loadPrescriptions = useCallback(
    async (isRefresh = false) => {
      if (queryKeys.length === 0) {
        setPrescriptions(isLoggedIn ? [] : DEMO_PRESCRIPTIONS);
        setLoading(false);
        setRefreshing(false);
        return;
      }

      if (isRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        const items = await contentApi.getPrescriptions(queryKeys);
        setPrescriptions(items.map(mapBackendPrescription));
      } catch {
        if (!isRefresh && isLoggedIn) {
          setPrescriptions([]);
        }
        showToast('Could not fetch prescriptions right now.', {
          backgroundColor: AppColors.error,
        });
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [isLoggedIn, queryKeys, showToast]
  );

  useEffect(() => {
    let active = true;
    if (queryKeys.length === 0) {
      return () => {
        active = false;
      };
    }

    contentApi
      .getPrescriptions(queryKeys)
      .then((items) => {
        if (!active) return;
        setPrescriptions(items.map(mapBackendPrescription));
        setLoading(false);
      })
      .catch(() => {
        if (!active) return;
        if (isLoggedIn) {
          setPrescriptions([]);
        }
        setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [isLoggedIn, queryKeys]);

  const handleOpenPreview = (item: PrescriptionItem) => {
    if (!item.previewUrl) {
      showToast('File preview is only available for uploaded prescriptions.', {
        backgroundColor: AppColors.warning,
      });
      return;
    }
    setPreviewError(false);
    setPreviewLoading(true);
    setPreviewItem(item);
  };

  const handleOpenInBrowser = async (url?: string) => {
    if (!url) return;
    try {
      await WebBrowser.openBrowserAsync(url);
    } catch {
      try {
        await Linking.openURL(url);
      } catch {
        showToast('Could not open file in browser.', {
          backgroundColor: AppColors.error,
        });
      }
    }
  };

  const handleDownload = async (item: PrescriptionItem) => {
    const url = item.downloadUrl || item.previewUrl;
    if (!url) {
      showToast('Download link unavailable for this item.', {
        backgroundColor: AppColors.warning,
      });
      return;
    }
    try {
      await Linking.openURL(url);
    } catch {
      await handleOpenInBrowser(url);
    }
  };

  const handleShare = async (item: PrescriptionItem) => {
    if (!item.previewUrl) return;
    try {
      await Share.share({
        title: item.fileName || item.title,
        message: `${item.title} (${item.date})\n${item.previewUrl}`,
        url: item.previewUrl,
      });
    } catch {
      // ignore dismissed share dialog
    }
  };

  const handleUploadFromSource = async (source: 'camera' | 'gallery') => {
    if (uploading) return;
    setSheetVisible(false);
    try {
      if (source === 'camera') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          showToast('Camera permission is required to capture a prescription.', {
            backgroundColor: AppColors.error,
          });
          return;
        }
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          showToast('Gallery permission is required to select a prescription.', {
            backgroundColor: AppColors.error,
          });
          return;
        }
      }

      const pickerResult =
        source === 'camera'
          ? await ImagePicker.launchCameraAsync({ mediaTypes: ['images'], quality: 0.85 })
          : await ImagePicker.launchImageLibraryAsync({ mediaTypes: ['images'], quality: 0.85 });

      if (pickerResult.canceled || !pickerResult.assets?.length) {
        return;
      }

      const asset = pickerResult.assets[0];
      const fileName = asset.fileName || `prescription_${Date.now()}.jpg`;
      const mimeType = asset.mimeType || 'image/jpeg';

      const profilePhone = resolveProfilePhone10(user, healthCard);
      if (!profilePhone) {
        showToast('Please update your mobile number in Profile / Health Card before uploading.', {
          backgroundColor: AppColors.error,
        });
        return;
      }

      setUploading(true);
      const trimmedNotes = uploadNotes.trim();

      await contentApi.uploadPrescription({
        fileUri: asset.uri,
        fileName,
        mimeType,
        patientName: user.name && user.name !== 'Patient' ? user.name : healthCard.name || 'Patient',
        patientPhone: profilePhone,
        patientId:
          user.patientId && user.patientId !== DEMO_PATIENT_ID
            ? user.patientId
            : healthCard.patientId !== DEMO_PATIENT_ID
              ? healthCard.patientId
              : undefined,
        notes:
          trimmedNotes || `Uploaded via Mobile ${source === 'camera' ? 'Camera' : 'Gallery'}`,
        uploadSource: source === 'camera' ? 'Take Photo' : 'Gallery',
      });

      setUploadNotes('');
      await loadPrescriptions(true);
      showToast('Prescription uploaded successfully! Pharmacist will verify shortly.', {
        backgroundColor: AppColors.primaryDark,
      });
    } catch (err) {
      showToast(
        err instanceof Error ? err.message : 'Could not upload prescription. Please try again.',
        { backgroundColor: AppColors.error }
      );
    } finally {
      setUploading(false);
    }
  };

  const renderEmptyState = () => {
    if (loading) {
      return (
        <View style={styles.emptyCard}>
          <ActivityIndicator size="large" color={AppColors.primaryDark} />
          <Text style={styles.emptyTitle}>Loading prescriptions...</Text>
          <Text style={styles.emptySub}>Fetching your uploaded records from the clinic.</Text>
        </View>
      );
    }
    return (
      <View style={styles.emptyCard}>
        <View style={styles.emptyIconCircle}>
          <MaterialIcons name="description" size={32} color={AppColors.primaryDark} />
        </View>
        <Text style={styles.emptyTitle}>No Prescriptions Yet</Text>
        <Text style={styles.emptySub}>
          Upload a clear photo of your doctor prescription to preview, track verification, and reuse
          it for home visits or medicines.
        </Text>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setSheetVisible(true)}
          style={styles.emptyUploadBtn}
        >
          <MaterialIcons name="cloud-upload" size={18} color="#FFFFFF" />
          <Text style={styles.emptyUploadText}>Upload Prescription</Text>
        </TouchableOpacity>
      </View>
    );
  };

  const previewIsPdf = previewItem ? isPdfItem(previewItem) : false;
  const pdfViewerUrl =
    previewItem?.previewUrl && previewIsPdf
      ? Platform.OS === 'ios'
        ? previewItem.previewUrl
        : `https://docs.google.com/gview?embedded=true&url=${encodeURIComponent(
            previewItem.previewUrl
          )}`
      : undefined;

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={AppColors.textDark} />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Prescriptions</Text>
        {queryKeys.length > 0 && (
          <TouchableOpacity
            onPress={() => loadPrescriptions(true)}
            style={styles.refreshIconBtn}
            disabled={refreshing}
          >
            <MaterialIcons name="refresh" size={22} color={AppColors.primaryDark} />
          </TouchableOpacity>
        )}
      </View>

      {/* Upload Banner */}
      <View style={styles.bannerWrap}>
        <LinearGradient
          colors={AppGradients.heroCard}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.banner}
        >
          <MaterialIcons name="cloud-upload" size={40} color="#FFFFFF" />
          <View style={{ flex: 1, marginHorizontal: 14 }}>
            <Text style={styles.bannerTitle}>Have a Prescription?</Text>
            <Text style={styles.bannerSub}>
              Upload now for quick medicine orders and home visits.
            </Text>
          </View>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setSheetVisible(true)}
            disabled={uploading}
            style={styles.uploadBtn}
          >
            {uploading ? (
              <ActivityIndicator size="small" color={AppColors.primaryDark} />
            ) : (
              <Text style={styles.uploadBtnText}>Upload</Text>
            )}
          </TouchableOpacity>
        </LinearGradient>
      </View>

      <FlatList
        data={prescriptions}
        keyExtractor={(item, i) => `${item.id}_${i}`}
        contentContainerStyle={styles.listPad}
        ListEmptyComponent={renderEmptyState}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => loadPrescriptions(true)}
            colors={[AppColors.primaryDark]}
            tintColor={AppColors.primaryDark}
          />
        }
        renderItem={({ item }) => {
          const statusColor = getStatusColor(item.status);
          const isPdf = isPdfItem(item);
          const sizeLabel = formatFileSize(item.fileSize);
          return (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                {item.isDemo && (
                  <View style={styles.demoPill}>
                    <Text style={styles.demoPillText}>Sample</Text>
                  </View>
                )}
                <View style={[styles.statusPill, { backgroundColor: statusColor }]}>
                  <Text style={styles.statusText}>{item.status}</Text>
                </View>
              </View>

              <Text style={styles.doctorText}>Source: {item.doctor}</Text>
              <Text style={styles.dateText}>Date: {item.date}</Text>
              <Text style={styles.notesText}>{item.notes}</Text>

              {Boolean(item.fileName || sizeLabel) && (
                <View style={styles.fileChip}>
                  <MaterialIcons
                    name={isPdf ? 'picture-as-pdf' : 'image'}
                    size={16}
                    color={isPdf ? '#DC2626' : AppColors.primaryDark}
                  />
                  <Text style={styles.fileChipText} numberOfLines={1}>
                    {item.fileName || (isPdf ? 'Prescription.pdf' : 'Prescription Image')}
                    {sizeLabel ? ` · ${sizeLabel}` : ''}
                  </Text>
                </View>
              )}

              {item.previewUrl ? (
                <View style={styles.actionRow}>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => handleOpenPreview(item)}
                    style={styles.previewBtn}
                  >
                    <MaterialIcons name="visibility" size={16} color="#FFFFFF" />
                    <Text style={styles.previewBtnText}>View File</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    activeOpacity={0.85}
                    onPress={() => handleDownload(item)}
                    style={styles.downloadBtn}
                  >
                    <MaterialIcons name="download" size={16} color={AppColors.primaryDark} />
                    <Text style={styles.downloadBtnText}>Download</Text>
                  </TouchableOpacity>
                </View>
              ) : null}
            </View>
          );
        }}
      />

      {/* Upload Sheet */}
      <Modal
        visible={sheetVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setSheetVisible(false)}
      >
        <View style={styles.sheetOverlay}>
          <TouchableOpacity
            style={{ flex: 1 }}
            activeOpacity={1}
            onPress={() => setSheetVisible(false)}
          />
          <View style={styles.sheetCard}>
            <Text style={styles.sheetTitle}>Upload Medical Prescription</Text>
            <TextInput
              value={uploadNotes}
              onChangeText={setUploadNotes}
              placeholder="Optional note (e.g. prescribed by Dr. Sharma)"
              placeholderTextColor={AppColors.textLight}
              style={styles.notesInput}
            />
            <TouchableOpacity
              onPress={() => handleUploadFromSource('camera')}
              style={styles.sheetRow}
            >
              <View style={styles.sheetIconCircle}>
                <MaterialIcons name="camera-alt" size={22} color={AppColors.primaryDark} />
              </View>
              <Text style={styles.sheetRowText}>Take a Photo</Text>
            </TouchableOpacity>
            <TouchableOpacity
              onPress={() => handleUploadFromSource('gallery')}
              style={styles.sheetRow}
            >
              <View style={styles.sheetIconCircle}>
                <MaterialIcons name="photo-library" size={22} color={AppColors.primaryDark} />
              </View>
              <Text style={styles.sheetRowText}>Upload from Gallery</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* In-App File Preview Modal */}
      <Modal
        visible={previewItem !== null}
        animationType="slide"
        onRequestClose={() => setPreviewItem(null)}
      >
        <SafeAreaView style={styles.viewerContainer}>
          <View style={styles.viewerHeader}>
            <TouchableOpacity onPress={() => setPreviewItem(null)} style={styles.viewerIconBtn}>
              <MaterialIcons name="close" size={24} color={AppColors.textDark} />
            </TouchableOpacity>
            <View style={{ flex: 1, marginHorizontal: 10 }}>
              <Text style={styles.viewerTitle} numberOfLines={1}>
                {previewItem?.fileName || previewItem?.title || 'Prescription'}
              </Text>
              <Text style={styles.viewerSub} numberOfLines={1}>
                {previewItem?.status} · {previewItem?.date}
              </Text>
            </View>
            {previewItem?.previewUrl ? (
              <TouchableOpacity
                onPress={() => handleShare(previewItem)}
                style={styles.viewerIconBtn}
              >
                <MaterialIcons name="share" size={22} color={AppColors.primaryDark} />
              </TouchableOpacity>
            ) : null}
            {previewItem ? (
              <TouchableOpacity
                onPress={() => handleDownload(previewItem)}
                style={styles.viewerIconBtn}
              >
                <MaterialIcons name="download" size={22} color={AppColors.primaryDark} />
              </TouchableOpacity>
            ) : null}
          </View>

          <View style={styles.viewerBody}>
            {previewItem?.previewUrl && !previewError ? (
              previewIsPdf && pdfViewerUrl ? (
                <WebView
                  source={{ uri: pdfViewerUrl }}
                  style={styles.viewerWebView}
                  onLoadStart={() => setPreviewLoading(true)}
                  onLoadEnd={() => setPreviewLoading(false)}
                  onError={() => {
                    setPreviewLoading(false);
                    setPreviewError(true);
                  }}
                />
              ) : (
                <ScrollView
                  style={styles.imageScroll}
                  contentContainerStyle={styles.imageScrollContent}
                  maximumZoomScale={3}
                  minimumZoomScale={1}
                  centerContent
                >
                  <Image
                    source={{ uri: previewItem.previewUrl }}
                    style={styles.previewImage}
                    resizeMode="contain"
                    onLoadStart={() => setPreviewLoading(true)}
                    onLoadEnd={() => setPreviewLoading(false)}
                    onError={() => {
                      setPreviewLoading(false);
                      setPreviewError(true);
                    }}
                  />
                </ScrollView>
              )
            ) : (
              <View style={styles.viewerFallback}>
                <MaterialIcons name="broken-image" size={44} color={AppColors.textLight} />
                <Text style={styles.viewerFallbackTitle}>Could not render preview in-app</Text>
                <Text style={styles.viewerFallbackSub}>
                  Open the prescription directly in your browser or download it to your device.
                </Text>
                <View style={styles.viewerFallbackBtns}>
                  <TouchableOpacity
                    onPress={() => handleOpenInBrowser(previewItem?.previewUrl)}
                    style={styles.previewBtn}
                  >
                    <MaterialIcons name="open-in-new" size={16} color="#FFFFFF" />
                    <Text style={styles.previewBtnText}>Open in Browser</Text>
                  </TouchableOpacity>
                  {previewItem && (
                    <TouchableOpacity
                      onPress={() => handleDownload(previewItem)}
                      style={styles.downloadBtn}
                    >
                      <MaterialIcons name="download" size={16} color={AppColors.primaryDark} />
                      <Text style={styles.downloadBtnText}>Download</Text>
                    </TouchableOpacity>
                  )}
                </View>
              </View>
            )}

            {previewLoading && !previewError && (
              <View style={styles.viewerLoaderOverlay} pointerEvents="none">
                <ActivityIndicator size="large" color={AppColors.primaryDark} />
                <Text style={styles.viewerLoaderText}>Loading prescription...</Text>
              </View>
            )}
          </View>

          {previewItem ? (
            <View style={styles.viewerFooter}>
              <Text style={styles.viewerFooterNotes} numberOfLines={2}>
                {previewItem.notes}
              </Text>
              <View style={styles.viewerFooterActions}>
                <TouchableOpacity
                  onPress={() => handleOpenInBrowser(previewItem.previewUrl)}
                  style={styles.downloadBtn}
                >
                  <MaterialIcons name="open-in-new" size={16} color={AppColors.primaryDark} />
                  <Text style={styles.downloadBtnText}>Open Browser</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => handleDownload(previewItem)}
                  style={styles.previewBtn}
                >
                  <MaterialIcons name="download" size={16} color="#FFFFFF" />
                  <Text style={styles.previewBtnText}>Download</Text>
                </TouchableOpacity>
              </View>
            </View>
          ) : null}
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
  refreshIconBtn: { padding: 6 },
  bannerWrap: { padding: 16 },
  banner: {
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  bannerTitle: { fontFamily: FontFamily.bold, fontSize: 15, color: '#FFFFFF' },
  bannerSub: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: 'rgba(255,255,255,0.75)',
    marginTop: 2,
  },
  uploadBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
    minWidth: 68,
    alignItems: 'center',
  },
  uploadBtnText: { fontFamily: FontFamily.bold, fontSize: 12, color: AppColors.primaryDark },
  listPad: { paddingHorizontal: 16, paddingBottom: 24, flexGrow: 1 },
  card: {
    padding: 14,
    backgroundColor: AppColors.mintBackground,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    marginBottom: 12,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: {
    flex: 1,
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: AppColors.textDark,
    marginRight: 8,
  },
  demoPill: {
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 3,
    backgroundColor: '#E2E8F0',
    marginRight: 6,
  },
  demoPillText: { fontFamily: FontFamily.semiBold, fontSize: 10, color: AppColors.textMedium },
  statusPill: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  statusText: { fontFamily: FontFamily.bold, fontSize: 10, color: '#FFFFFF' },
  doctorText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.textMedium,
    marginTop: 4,
  },
  dateText: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textLight, marginTop: 2 },
  notesText: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textDark, marginTop: 6 },
  fileChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    paddingHorizontal: 10,
    paddingVertical: 6,
    marginTop: 10,
    gap: 6,
  },
  fileChipText: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: AppColors.textDark,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 12,
  },
  previewBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: AppColors.primaryDark,
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  previewBtnText: { fontFamily: FontFamily.bold, fontSize: 12, color: '#FFFFFF' },
  downloadBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: AppColors.primaryDark,
    borderRadius: 10,
    paddingVertical: 9,
    paddingHorizontal: 12,
  },
  downloadBtnText: { fontFamily: FontFamily.bold, fontSize: 12, color: AppColors.primaryDark },
  emptyCard: {
    marginTop: 28,
    padding: 24,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    backgroundColor: AppColors.mintBackground,
    alignItems: 'center',
  },
  emptyIconCircle: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: AppColors.mintIconBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  emptyTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: AppColors.textDark,
    marginTop: 6,
  },
  emptySub: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: AppColors.textMedium,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: 19,
  },
  emptyUploadBtn: {
    marginTop: 16,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: AppColors.primaryDark,
    borderRadius: 12,
    paddingHorizontal: 18,
    paddingVertical: 11,
  },
  emptyUploadText: { fontFamily: FontFamily.bold, fontSize: 13, color: '#FFFFFF' },
  sheetOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheetCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 32,
  },
  sheetTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: AppColors.textDark,
    marginBottom: 14,
    textAlign: 'center',
  },
  notesInput: {
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: AppColors.textDark,
    marginBottom: 12,
    backgroundColor: '#F8FAFC',
  },
  sheetRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 12 },
  sheetIconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: AppColors.mintIconBg,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 14,
  },
  sheetRowText: { fontFamily: FontFamily.semiBold, fontSize: 14, color: AppColors.textDark },
  viewerContainer: { flex: 1, backgroundColor: '#F8FAFC' },
  viewerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 10,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
  },
  viewerIconBtn: { padding: 6 },
  viewerTitle: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.textDark },
  viewerSub: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium, marginTop: 1 },
  viewerBody: { flex: 1, backgroundColor: '#0F172A' },
  viewerWebView: { flex: 1, backgroundColor: '#FFFFFF' },
  imageScroll: { flex: 1 },
  imageScrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 12,
  },
  previewImage: { width: '100%', height: '100%', minHeight: 420 },
  viewerLoaderOverlay: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    backgroundColor: 'rgba(15, 23, 42, 0.72)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  viewerLoaderText: {
    marginTop: 10,
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: '#FFFFFF',
  },
  viewerFallback: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  viewerFallbackTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: AppColors.textDark,
    marginTop: 12,
  },
  viewerFallbackSub: {
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: AppColors.textMedium,
    textAlign: 'center',
    marginTop: 6,
    marginBottom: 18,
  },
  viewerFallbackBtns: { flexDirection: 'row', gap: 10, width: '100%' },
  viewerFooter: {
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    padding: 14,
  },
  viewerFooterNotes: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: AppColors.textMedium,
    marginBottom: 10,
  },
  viewerFooterActions: { flexDirection: 'row', gap: 10 },
});
