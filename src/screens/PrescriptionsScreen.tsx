import React, { useCallback, useEffect, useState } from 'react';
import { FlatList, Modal, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import * as ImagePicker from 'expo-image-picker';
import { AppColors, AppGradients } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { contentApi } from '../services/contentApi';

type Props = NativeStackScreenProps<RootStackParamList, 'Prescriptions'>;

interface PrescriptionItem {
  id?: string;
  title: string;
  doctor: string;
  date: string;
  status: string;
  notes: string;
}

const INITIAL_PRESCRIPTIONS: PrescriptionItem[] = [
  {
    title: 'Knee Pain Physiotherapy Protocol',
    doctor: 'Dr. Rajesh Sharma (PT)',
    date: '20 Nov 2026',
    status: 'Verified',
    notes: 'Quadriceps strengthening & IFT 10 sessions',
  },
  {
    title: 'General Health & Blood Sugar Report',
    doctor: 'Dr. Alok Verma (MD Medicine)',
    date: '12 Nov 2026',
    status: 'Verified',
    notes: 'Fasting blood sugar 108 mg/dL, HbA1c 5.8%',
  },
];

export const PrescriptionsScreen: React.FC<Props> = ({ navigation }) => {
  const { user, healthCard, showToast } = useApp();
  const [prescriptions, setPrescriptions] = useState<PrescriptionItem[]>(INITIAL_PRESCRIPTIONS);
  const [sheetVisible, setSheetVisible] = useState(false);

  const loadPrescriptions = useCallback(async () => {
    const queryKey = user.patientId || user.phone || healthCard.patientId;
    if (!queryKey) return;
    try {
      const items = await contentApi.getPrescriptions(queryKey);
      if (items.length > 0) {
        setPrescriptions(
          items.map((p) => ({
            id: p.prescriptionId || p._id,
            title: `Prescription ${p.prescriptionId}`,
            doctor: p.uploadSource || 'Dr Jhatka Medicare',
            date: new Date(p.createdAt).toLocaleDateString('en-IN', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            }),
            status: p.status || 'Pending',
            notes: p.notes || 'Uploaded medical prescription',
          }))
        );
      }
    } catch {
      // Keep local items if offline
    }
  }, [healthCard.patientId, user.patientId, user.phone]);

  useEffect(() => {
    loadPrescriptions();
  }, [loadPrescriptions]);

  const handleUploadFromSource = async (source: 'camera' | 'gallery') => {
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

      await contentApi.uploadPrescription({
        fileUri: asset.uri,
        fileName,
        mimeType,
        patientName: user.name && user.name !== 'Patient' ? user.name : healthCard.name || 'Patient',
        patientPhone: (user.phone || healthCard.phone || '9876543210').replace(/[^0-9]/g, '').slice(-10),
        patientId: user.patientId || healthCard.patientId,
        notes: `Uploaded via Mobile ${source === 'camera' ? 'Camera' : 'Gallery'}`,
        uploadSource: 'Mobile App',
      });

      await loadPrescriptions();
      showToast('Prescription uploaded successfully! Pharmacist will verify shortly.', {
        backgroundColor: AppColors.primaryDark,
      });
    } catch {
      showToast('Could not upload prescription. Please try again.', {
        backgroundColor: AppColors.error,
      });
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={AppColors.textDark} />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Prescriptions</Text>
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
            style={styles.uploadBtn}
          >
            <Text style={styles.uploadBtnText}>Upload</Text>
          </TouchableOpacity>
        </LinearGradient>
      </View>

      <FlatList
        data={prescriptions}
        keyExtractor={(item, i) => `${item.title}_${i}`}
        contentContainerStyle={styles.listPad}
        renderItem={({ item }) => {
          const isVerified = item.status === 'Verified';
          return (
            <View style={styles.card}>
              <View style={styles.cardTop}>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <View
                  style={[
                    styles.statusPill,
                    { backgroundColor: isVerified ? AppColors.primaryDark : AppColors.warning },
                  ]}
                >
                  <Text style={styles.statusText}>{item.status}</Text>
                </View>
              </View>
              <Text style={styles.doctorText}>Prescribed by: {item.doctor}</Text>
              <Text style={styles.dateText}>Date: {item.date}</Text>
              <Text style={styles.notesText}>{item.notes}</Text>
            </View>
          );
        }}
      />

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
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  appBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 54 },
  backBtn: { marginRight: 14, padding: 4 },
  appBarTitle: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textDark },
  bannerWrap: { padding: 16 },
  banner: {
    borderRadius: 18,
    padding: 16,
    flexDirection: 'row',
    alignItems: 'center',
  },
  bannerTitle: { fontFamily: FontFamily.bold, fontSize: 15, color: '#FFFFFF' },
  bannerSub: { fontFamily: FontFamily.regular, fontSize: 11, color: 'rgba(255,255,255,0.75)', marginTop: 2 },
  uploadBtn: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  uploadBtnText: { fontFamily: FontFamily.bold, fontSize: 12, color: AppColors.primaryDark },
  listPad: { paddingHorizontal: 16, paddingBottom: 20 },
  card: {
    padding: 14,
    backgroundColor: AppColors.mintBackground,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    marginBottom: 12,
  },
  cardTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  cardTitle: { flex: 1, fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textDark, marginRight: 8 },
  statusPill: { borderRadius: 10, paddingHorizontal: 8, paddingVertical: 3 },
  statusText: { fontFamily: FontFamily.bold, fontSize: 10, color: '#FFFFFF' },
  doctorText: { fontFamily: FontFamily.semiBold, fontSize: 12, color: AppColors.textMedium, marginTop: 4 },
  dateText: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textLight, marginTop: 2 },
  notesText: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textDark, marginTop: 6 },
  sheetOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  sheetCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    padding: 20,
    paddingBottom: 32,
  },
  sheetTitle: { fontFamily: FontFamily.bold, fontSize: 16, color: AppColors.textDark, marginBottom: 16, textAlign: 'center' },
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
});
