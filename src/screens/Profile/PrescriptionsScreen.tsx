import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Header } from '../../components/Header';
import { AppColors } from '../../constants/colors';

const prescriptionsData = [
  {
    id: 'rx_1',
    doctor: 'Dr. Vivek Saxena (MD Medicine)',
    specialty: 'Senior General Physician',
    date: '24 Nov 2026',
    diagnosis: 'Acute Viral Bronchitis & Joint Fatigue',
    medications: ['Paracetamol 650mg (TDS)', 'Azithromycin 500mg (OD)', 'Vitamin D3 Chewable (Weekly)'],
  },
  {
    id: 'rx_2',
    doctor: 'Dr. Rajesh Sharma (MPT Ortho)',
    specialty: 'Lead Physiotherapist',
    date: '18 Nov 2026',
    diagnosis: 'Grade-II Right Knee Osteoarthritis & Cartilage Strain',
    medications: ['IFT Electrotherapy (15 Sessions)', 'Quadriceps Isometric Sets (3x Daily)', 'Calcium & Glucosamine Tabs'],
  },
];

export const PrescriptionsScreen: React.FC = () => {
  const navigation = useNavigation();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Header title="Digital Prescriptions" showBack onBack={() => navigation.goBack()} />

      <FlatList
        data={prescriptionsData}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.headerRow}>
              <View style={styles.iconCircle}>
                <Ionicons name="medkit" size={20} color={AppColors.primary} />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.doctorName}>{item.doctor}</Text>
                <Text style={styles.specialty}>{item.specialty} • {item.date}</Text>
              </View>
            </View>

            <View style={styles.diagBox}>
              <Text style={styles.diagLabel}>Diagnosis:</Text>
              <Text style={styles.diagVal}>{item.diagnosis}</Text>
            </View>

            <Text style={styles.rxHeading}>Rx Medications & Regimen:</Text>
            {item.medications.map((med, i) => (
              <View key={i} style={styles.medRow}>
                <Text style={styles.bullet}>•</Text>
                <Text style={styles.medText}>{med}</Text>
              </View>
            ))}

            <TouchableOpacity style={styles.downloadBtn}>
              <Ionicons name="download-outline" size={16} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.downloadBtnText}>Download Official PDF Slip</Text>
            </TouchableOpacity>
          </View>
        )}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  card: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 16,
    marginBottom: 14,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  iconCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E8F7ED', justifyContent: 'center', alignItems: 'center' },
  doctorName: { fontSize: 15, fontWeight: '800', color: AppColors.textDark },
  specialty: { fontSize: 12, color: AppColors.textLight, marginTop: 2 },
  diagBox: { backgroundColor: '#F8FAFC', borderRadius: 10, padding: 10, marginBottom: 12 },
  diagLabel: { fontSize: 11, fontWeight: '700', color: AppColors.primary },
  diagVal: { fontSize: 13, fontWeight: '600', color: AppColors.textDark, marginTop: 2 },
  rxHeading: { fontSize: 13, fontWeight: '700', color: AppColors.textDark, marginBottom: 6 },
  medRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 4 },
  bullet: { fontSize: 14, color: AppColors.primary, marginRight: 6 },
  medText: { fontSize: 13, color: AppColors.textMedium },
  downloadBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.primaryDark,
    borderRadius: 10,
    paddingVertical: 10,
    marginTop: 12,
  },
  downloadBtnText: { fontSize: 13, fontWeight: '700', color: '#FFFFFF' },
});
