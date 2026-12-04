import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { Header } from '../../components/Header';
import { AppColors } from '../../constants/colors';
import { useHealthCard } from '../../context/HealthCardContext';

export const FamilyMembersScreen: React.FC = () => {
  const navigation = useNavigation();
  const { healthCard, addFamilyMember, removeFamilyMember } = useHealthCard();
  const [showModal, setShowModal] = useState<boolean>(false);

  const [name, setName] = useState<string>('');
  const [relation, setRelation] = useState<string>('Parent');
  const [age, setAge] = useState<string>('');
  const [blood, setBlood] = useState<string>('O+');

  const handleSave = async () => {
    if (!name.trim() || !age.trim()) {
      Alert.alert('Required', 'Please fill name and age.');
      return;
    }
    await addFamilyMember({
      name,
      relation,
      age: parseInt(age, 10) || 0,
      gender: 'Other',
      bloodGroup: blood,
    });
    setName('');
    setAge('');
    setShowModal(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Header title="My Family Members" showBack onBack={() => navigation.goBack()} />

      <View style={styles.topBanner}>
        <Text style={styles.topBannerText}>
          Your Free Health Card covers up to 6 immediate family members for doctor visits & physio care.
        </Text>
      </View>

      <FlatList
        data={healthCard.familyMembers}
        keyExtractor={item => item.id}
        contentContainerStyle={{ padding: 16 }}
        renderItem={({ item }) => (
          <View style={styles.memberCard}>
            <View style={styles.avatar}>
              <Text style={styles.avatarText}>{item.name.charAt(0)}</Text>
            </View>
            <View style={{ flex: 1, marginLeft: 12 }}>
              <Text style={styles.name}>{item.name}</Text>
              <Text style={styles.details}>
                {item.relation} • {item.age} Years • Blood: {item.bloodGroup}
              </Text>
            </View>
            <TouchableOpacity onPress={() => removeFamilyMember(item.id)}>
              <Ionicons name="trash-outline" size={18} color="#EF4444" />
            </TouchableOpacity>
          </View>
        )}
      />

      <View style={styles.bottomBar}>
        <TouchableOpacity style={styles.addBtn} onPress={() => setShowModal(true)}>
          <Ionicons name="person-add" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
          <Text style={styles.addBtnText}>+ Add Family Member</Text>
        </TouchableOpacity>
      </View>

      {/* Add Modal */}
      <Modal visible={showModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Family Member</Text>
            <TextInput style={styles.modalInput} placeholder="Full Name" value={name} onChangeText={setName} />
            <TextInput style={styles.modalInput} placeholder="Relationship (e.g. Spouse, Father, Mother)" value={relation} onChangeText={setRelation} />
            <TextInput style={styles.modalInput} placeholder="Age" value={age} onChangeText={setAge} keyboardType="number-pad" />
            <TextInput style={styles.modalInput} placeholder="Blood Group (e.g. A+, B+, O+)" value={blood} onChangeText={setBlood} />
            <View style={styles.modalActions}>
              <TouchableOpacity style={styles.cancelBtn} onPress={() => setShowModal(false)}>
                <Text style={styles.cancelBtnText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.saveBtn} onPress={handleSave}>
                <Text style={styles.saveBtnText}>Save</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  topBanner: { backgroundColor: '#E8F7ED', padding: 12, marginHorizontal: 16, marginTop: 12, borderRadius: 12 },
  topBannerText: { fontSize: 12, color: AppColors.primaryDark, fontWeight: '600' },
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    marginBottom: 10,
  },
  avatar: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#E8F7ED', justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 18, fontWeight: '800', color: AppColors.primaryDark },
  name: { fontSize: 15, fontWeight: '700', color: AppColors.textDark },
  details: { fontSize: 12, color: AppColors.textMedium, marginTop: 2 },
  bottomBar: { padding: 16, borderTopWidth: 1, borderTopColor: AppColors.divider },
  addBtn: {
    backgroundColor: AppColors.primaryDark,
    height: 50,
    borderRadius: 25,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
  },
  addBtnText: { fontSize: 15, fontWeight: '700', color: '#FFFFFF' },
  modalOverlay: { flex: 1, justifyContent: 'center', backgroundColor: 'rgba(0,0,0,0.5)', padding: 24 },
  modalContent: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20 },
  modalTitle: { fontSize: 18, fontWeight: '800', color: AppColors.textDark, marginBottom: 14 },
  modalInput: { borderWidth: 1, borderColor: '#E2E8F0', borderRadius: 10, padding: 10, fontSize: 14, marginBottom: 10, backgroundColor: '#F8FAFC' },
  modalActions: { flexDirection: 'row', justifyContent: 'flex-end', gap: 12, marginTop: 8 },
  cancelBtn: { padding: 10 },
  cancelBtnText: { fontSize: 14, fontWeight: '600', color: AppColors.textMedium },
  saveBtn: { backgroundColor: AppColors.primaryDark, paddingVertical: 10, paddingHorizontal: 18, borderRadius: 10 },
  saveBtnText: { fontSize: 14, fontWeight: '700', color: '#FFFFFF' },
});
