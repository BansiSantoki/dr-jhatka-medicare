import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Modal,
  RefreshControl,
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
import { useProfilePhoneField } from '../hooks/useProfilePhoneField';
import { RootStackParamList } from '../navigation/types';
import { confirmAndRemoveFamilyMember } from '../utils/familyMemberUtils';
import { DEMO_PATIENT_ID, extractPhone10, resolveProfilePhone10 } from '../utils/profileUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'FamilyMembers'>;

interface FamilyItem {
  id?: string;
  name: string;
  relation: string;
  age: string;
  gender: string;
  bloodGroup?: string;
  phone: string;
  isLocalOnly?: boolean;
}

const BLOOD_GROUPS = ['O+', 'O-', 'A+', 'A-', 'B+', 'B-', 'AB+', 'AB-'];

export const FamilyMembersScreen: React.FC<Props> = ({ navigation }) => {
  const {
    user,
    healthCard,
    addHealthCardFamilyMember,
    removeHealthCardFamilyMember,
    refreshFamilyMembers,
    hiddenFamilyMembersCount,
    restoreHiddenFamilyMembers,
    showToast,
  } = useApp();
  const [dialogVisible, setDialogVisible] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');
  const [name, setName] = useState('');
  const [age, setAge] = useState('');
  const {
    phone,
    setPhone,
    resetPhoneToProfile,
  } = useProfilePhoneField();
  const [gender, setGender] = useState('Female');
  const [relation, setRelation] = useState('Spouse');
  const [bloodGroup, setBloodGroup] = useState('O+');

  const openAddDialog = () => {
    setFormError('');
    resetPhoneToProfile();
    setDialogVisible(true);
  };

  useEffect(() => {
    void refreshFamilyMembers();
  }, [refreshFamilyMembers]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    try {
      await refreshFamilyMembers();
    } finally {
      setRefreshing(false);
    }
  }, [refreshFamilyMembers]);

  const hasRealCard = Boolean(
    (user.patientId && user.patientId !== DEMO_PATIENT_ID) ||
      (healthCard.patientId && healthCard.patientId !== DEMO_PATIENT_ID) ||
      user.familyId
  );

  const profileDisplayPhone = resolveProfilePhone10(user, healthCard);
  const members: FamilyItem[] = [
    {
      id: user.patientId || healthCard.patientId,
      name: `${user.name && user.name !== 'Patient' ? user.name : healthCard.name} (Self)`,
      relation: 'Self',
      age: String(user.age ?? healthCard.age ?? 28),
      gender: user.gender || healthCard.gender || 'Male',
      bloodGroup: user.bloodGroup || healthCard.bloodGroup || undefined,
      phone: profileDisplayPhone,
    },
    ...healthCard.familyMembers.map((m) => ({
      id: m.id,
      name: m.name,
      relation: m.relation,
      age: String(m.age),
      gender: m.gender,
      bloodGroup: m.bloodGroup,
      phone: m.mobile || profileDisplayPhone,
      isLocalOnly: m.id.startsWith('fam_'),
    })),
  ];

  const onAddMember = async () => {
    if (!name.trim()) {
      setFormError('Please enter the member full name.');
      return;
    }
    const parsedAge = age.trim() ? parseInt(age, 10) : 30;
    if (age.trim() && (!Number.isFinite(parsedAge) || parsedAge < 1 || parsedAge > 120)) {
      setFormError('Please enter a valid age between 1 and 120.');
      return;
    }
    const cleanPhone = extractPhone10(phone);
    if (phone.trim() && cleanPhone.length !== 10) {
      setFormError('Please enter a valid 10-digit mobile number or leave blank.');
      return;
    }

    setFormError('');
    setSaving(true);
    try {
      const result = await addHealthCardFamilyMember({
        name: name.trim(),
        relation,
        age: parsedAge,
        gender,
        bloodGroup,
        mobile: cleanPhone || undefined,
      });

      if (result.rejected) {
        setFormError(result.errorMessage || 'Could not add family member.');
        return;
      }

      setName('');
      setAge('');
      setBloodGroup('O+');
      resetPhoneToProfile();
      setDialogVisible(false);
      showToast(
        result.synced
          ? 'Family member synced to your Health Card!'
          : result.errorMessage || 'Family member saved on this device!',
        result.synced ? { backgroundColor: AppColors.primaryDark } : undefined
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={AppColors.textDark} />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Family Members</Text>
        <TouchableOpacity onPress={openAddDialog} style={{ padding: 4 }}>
          <MaterialIcons name="person-add-alt-1" size={24} color={AppColors.primaryDark} />
        </TouchableOpacity>
      </View>

      <FlatList
        data={members}
        keyExtractor={(item, i) => `${item.id || item.name}_${i}`}
        contentContainerStyle={styles.listPad}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={() => void onRefresh()}
            colors={[AppColors.primaryDark]}
          />
        }
        ListHeaderComponent={
          <View style={styles.headerMetaWrap}>
            <View style={styles.syncBanner}>
              <MaterialIcons
                name={hasRealCard ? 'verified-user' : 'devices'}
                size={16}
                color={hasRealCard ? AppColors.primaryDark : '#B45309'}
              />
              <Text style={styles.syncBannerText}>
                {user.familyId
                  ? `Synced with Family ID: ${user.familyId}`
                  : hasRealCard
                  ? `Synced with Health Card: ${user.patientId || healthCard.patientId}`
                  : 'Device-only list until your Health Card is registered'}
              </Text>
            </View>
            {hiddenFamilyMembersCount > 0 ? (
              <View style={styles.hiddenBar}>
                <Text style={styles.hiddenBarText}>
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
                  style={styles.restoreBtn}
                >
                  <Text style={styles.restoreBtnText}>Restore</Text>
                </TouchableOpacity>
              </View>
            ) : null}
          </View>
        }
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
              <View style={styles.nameRow}>
                <Text style={styles.memberName}>{item.name}</Text>
                {index > 0 && item.isLocalOnly ? (
                  <View style={styles.localPill}>
                    <Text style={styles.localPillText}>Local</Text>
                  </View>
                ) : null}
              </View>
              <Text style={styles.memberMeta}>
                {item.relation} • {item.age} yrs • {item.gender}
                {item.bloodGroup ? ` • ${item.bloodGroup}` : ''}
              </Text>
              <Text style={styles.memberPhone}>{item.phone}</Text>
            </View>
            {index > 0 && Boolean(item.id) && (
              <TouchableOpacity
                onPress={() =>
                  confirmAndRemoveFamilyMember({
                    memberId: item.id as string,
                    memberName: item.name,
                    removeMember: removeHealthCardFamilyMember,
                    showToast,
                  })
                }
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
          onPress={openAddDialog}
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

            <View style={styles.relWrap}>
              {BLOOD_GROUPS.map((bg) => (
                <TouchableOpacity
                  key={bg}
                  onPress={() => setBloodGroup(bg)}
                  style={[styles.relChip, bloodGroup === bg && styles.smallChipActive]}
                >
                  <Text style={[styles.smallChipText, bloodGroup === bg && { color: '#FFFFFF' }]}>
                    {bg}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>

            {formError ? <Text style={styles.errorText}>{formError}</Text> : null}

            <View style={styles.dialogActions}>
              <TouchableOpacity
                disabled={saving}
                onPress={() => setDialogVisible(false)}
                style={styles.cancelBtn}
              >
                <Text style={styles.cancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                disabled={saving}
                onPress={() => void onAddMember()}
                style={[styles.confirmBtn, saving && { opacity: 0.7 }]}
              >
                {saving ? (
                  <ActivityIndicator size="small" color="#FFFFFF" />
                ) : (
                  <Text style={styles.confirmText}>Add Member</Text>
                )}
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
    minWidth: 112,
    alignItems: 'center',
  },
  confirmText: { fontFamily: FontFamily.bold, color: '#FFFFFF' },
  headerMetaWrap: { marginBottom: 12, gap: 8 },
  syncBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.mintBackground,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    paddingHorizontal: 12,
    paddingVertical: 9,
    gap: 8,
  },
  syncBannerText: {
    flex: 1,
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.textDark,
  },
  hiddenBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#FEF3C7',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },
  hiddenBarText: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: '#92400E',
    marginRight: 8,
  },
  restoreBtn: {
    backgroundColor: '#D97706',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  restoreBtnText: { fontFamily: FontFamily.bold, fontSize: 11, color: '#FFFFFF' },
  nameRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  localPill: {
    backgroundColor: '#FEF3C7',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  localPillText: { fontFamily: FontFamily.bold, fontSize: 10, color: '#B45309' },
  errorText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: AppColors.error,
    marginBottom: 6,
  },
});
