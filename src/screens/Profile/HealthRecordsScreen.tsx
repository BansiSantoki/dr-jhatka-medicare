import React from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, SafeAreaView, StatusBar } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Header } from '../../components/Header';
import { AppColors } from '../../constants/colors';
import { useHealthCard } from '../../context/HealthCardContext';

export const HealthRecordsScreen: React.FC = () => {
  const navigation = useNavigation();
  const { healthCard } = useHealthCard();

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Header title="Health Records & Reports" showBack onBack={() => navigation.goBack()} />

      <FlatList
        data={healthCard.healthRecords}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.headerRow}>
              <View style={styles.iconCircle}>
                <Ionicons name="document-text" size={20} color={AppColors.primary} />
              </View>
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.title}>{item.title}</Text>
                <Text style={styles.meta}>
                  {item.category} • {item.date}
                </Text>
              </View>
            </View>
            <Text style={styles.doctor}>Issued by: {item.doctorOrLab}</Text>
            {item.notes ? <Text style={styles.notes}>{item.notes}</Text> : null}
            <TouchableOpacity style={styles.viewBtn}>
              <Ionicons name="eye-outline" size={16} color={AppColors.primary} />
              <Text style={styles.viewBtnText}>View Document</Text>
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
    marginBottom: 12,
  },
  headerRow: { flexDirection: 'row', alignItems: 'center', marginBottom: 8 },
  iconCircle: { width: 40, height: 40, borderRadius: 20, backgroundColor: '#E8F7ED', justifyContent: 'center', alignItems: 'center' },
  title: { fontSize: 15, fontWeight: '700', color: AppColors.textDark },
  meta: { fontSize: 12, color: AppColors.textLight, marginTop: 2 },
  doctor: { fontSize: 12, fontWeight: '600', color: AppColors.textMedium, marginBottom: 4 },
  notes: { fontSize: 12, color: AppColors.textMedium, lineHeight: 18, marginBottom: 12 },
  viewBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    alignSelf: 'flex-start',
    backgroundColor: '#E8F7ED',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  viewBtnText: { fontSize: 12, fontWeight: '700', color: AppColors.primary },
});
