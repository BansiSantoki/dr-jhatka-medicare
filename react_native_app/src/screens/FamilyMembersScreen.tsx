import React, { useEffect, useState } from 'react';
import {
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppColors } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';

type Props = NativeStackScreenProps<RootStackParamList, 'FamilyMembers'>;

interface FamilyItem {
  id?: string;
  name: string;
  relation: string;
  age: string;
  gender: string;
  phone: string;
}

export const FamilyMembersScreen: React.FC<Props> = ({ navigation }) => {
  const { user, healthCard, addHealthCardFamilyMember, removeHealthCardFamilyMember, refreshFamilyMembers, showToast } = useApp();
  const [dialogVisible, setDialogVisible] = useState(false);
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const [phone, setPhone] = useState('');
  const [gender, setGender] = useState('Female');
  const [relation, setRelation] = useState('Spouse');

  useEffect(() => {
    refreshFamilyMembers();
  }, [refreshFamilyMembers]);

  const members: FamilyItem[] = [
    {
      id: user.patientId || healthCard.patientId,
      name: `${user.name && user.name !== 'Patient' ? user.name : healthCard.name} (Self)`,
      relation: 'Self',
      age: String(user.age ?? healthCard.age ?? 28),
      gender: user.gender || healthCard.gender || 'Male',
      phone: user.phone || healthCard.phone || '',
    },
    ...healthCard.familyMembers.map((m) => ({
      id: m.id,
      name: m.name,
      relation: m.relation,
      age: String(m.age),
      gender: m.gender,
      phone: user.phone || healthCard.phone || '',
    })),
  ];

  const onAddMember = async () => {
    if (!name.trim()) return;
    await addHealthCardFamilyMember({
      name: name.trim(),
      relation,
      age: parseInt(age, 10) || 30,
      gender,
      bloodGroup: 'O+',
    });
    setName('');
    setAge('');
    setPhone('');
    setDialogVisible(false);
    showToast('Family member saved to your profile!');
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={AppColors.textDark} />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Family Members</Text>
        <TouchableOpacity onPress={() => setDialogVisible(true)} style={{ padding: 4 }}>
          <MaterialIcons name="person-add-alt-1" size={24} color={AppColors.primaryDark} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={members}
        keyExtractor={(item, i) => `${item.name}_${i}`}
        contentContainerStyle={styles.listPad}
        renderItem={({ item, index }) => (
          <View style={styles.card}>
            <View style={styles.avatarCircle}>
              <MaterialIcons
                name={item.gender === 'Female' ? 'face-3' : 'face'}
                size={24}
                color={AppColors.primaryDark}
              />
            </View>
            <View style={{ flex: 1, marginLeft: 14 }}>
              <Text style={styles.memberName}>{item.name}</Text>
              <Text style={styles.memberMeta}>
                {item.relation} • {item.age} yrs • {item.gender}
              </Text>
              <Text style={styles.memberPhone}>{item.phone}</Text>
            </View>
            {index > 0 && item.id && (
              <TouchableOpacity
                onPress={() => removeHealthCardFamilyMember(item.id as string)}
                style={{ padding: 6 }}
              >
                <MaterialIcons name="delete-outline" size={20} color={AppColors.error} />
              </TouchableOpacity>
            )}
          </View>
        )}
      />

      <View style={styles.bottomBar}>
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => setDialogVisible(true)}
          style={styles.addBtn}
        >
          <MaterialIcons name="add" size={20} color="#FFFFFF" />
          <Text style={styles.addBtnText}>Add Family Member</Text>
        </TouchableOpacity>
      </View>

      <Modal
        visible={dialogVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setDialogVisible(false)}
      >
        <View style={styles.dialogOverlay}>
          <View style={styles.dialogCard}>
            <Text style={styles.dialogTitle}>Add Family Member</Text>
            <TextInput
              value={name}
              onChangeText={setName}
              placeholder="Full Name"
              placeholderTextColor={AppColors.textLight}
              style={styles.input}
            />
            <View style={styles.rowInputs}>
              <TextInput
                value={age}
                onChangeText={setAge}
                placeholder="Age"
                keyboardType="number-pad"
                placeholderTextColor={AppColors.textLight}
                style={[styles.input, { flex: 1, marginRight: 8 }]}
              />
              <View style={[styles.chipRow, { flex: 1 }]}>
                {['Male', 'Female'].map((g) => (
                  <TouchableOpacity
                    key={g}
                    onPress={() => setGender(g)}
                    style={[styles.smallChip, gender === g && styles.smallChipActive]}
                  >
                    <Text style={[styles.smallChipText, gender === g && { color: '#FFFFFF' }]}>
                      {g}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>

            <View style={styles.relWrap}>
              {['Spouse', 'Child', 'Parent', 'Sibling'].map((r) => (
                <TouchableOpacity
                  key={r}
                  onPress={() => setRelation(r)}
                  style={[styles.relChip, relation === r && styles.smallChipActive]}
                >
                  <Text style={[styles.smallChipText, relation === r && { color: '#FFFFFF' }]}>
                    {r}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            <TextInput
              value={phone}
              onChangeText={setPhone}
              placeholder="Phone Number"
              keyboardType="phone-pad"
              placeholderTextColor={AppColors.textLight}
              style={styles.input}
            />

            <View style={styles.dialogActions}>
              <TouchableOpacity onPress={() => setDialogVisible(false)} style={styles.cancelBtn}>
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity onPress={onAddMember} style={styles.confirmBtn}>
                <Text style={styles.confirmText}>Add Member</Text>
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
  appBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 54 },
  backBtn: { marginRight: 14, padding: 4 },
  appBarTitle: { flex: 1, fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textDark },
  listPad: { padding: 16 },
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: AppColors.mintBackground,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    marginBottom: 12,
  },
  avatarCircle: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
    alignItems: 'center',
    justifyContent: 'center',
  },
  memberName: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textDark },
  memberMeta: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium, marginTop: 2 },
  memberPhone: { fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textLight, marginTop: 2 },
  bottomBar: { padding: 16 },
  addBtn: {
    height: 50,
    borderRadius: 25,
    backgroundColor: AppColors.primaryDark,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addBtnText: { fontFamily: FontFamily.bold, fontSize: 15, color: '#FFFFFF', marginLeft: 8 },
  dialogOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },
  dialogCard: { width: '100%', backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20 },
  dialogTitle: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textDark, marginBottom: 14 },
  input: {
    backgroundColor: AppColors.inputBg,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingHorizontal: 14,
    paddingVertical: 11,
    fontFamily: FontFamily.medium,
    fontSize: 14,
    color: AppColors.textDark,
    marginBottom: 10,
  },
  rowInputs: { flexDirection: 'row', alignItems: 'center' },
  chipRow: { flexDirection: 'row', marginBottom: 10 },
  smallChip: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    backgroundColor: AppColors.mintBackground,
    alignItems: 'center',
    marginHorizontal: 2,
  },
  smallChipActive: { backgroundColor: AppColors.primaryDark },
  smallChipText: { fontFamily: FontFamily.semiBold, fontSize: 12, color: AppColors.textDark },
  relWrap: { flexDirection: 'row', flexWrap: 'wrap', marginBottom: 10 },
  relChip: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 12,
    backgroundColor: AppColors.mintBackground,
    marginRight: 6,
    marginBottom: 6,
  },
  dialogActions: { flexDirection: 'row', justifyContent: 'flex-end', marginTop: 8 },
  cancelBtn: { paddingHorizontal: 14, paddingVertical: 8, marginRight: 8 },
  cancelText: { fontFamily: FontFamily.semiBold, color: AppColors.textMedium },
  confirmBtn: {
    backgroundColor: AppColors.primaryDark,
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  confirmText: { fontFamily: FontFamily.bold, color: '#FFFFFF' },
});
