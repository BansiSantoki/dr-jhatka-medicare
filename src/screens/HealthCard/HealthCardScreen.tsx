import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Image,
  SafeAreaView,
  StatusBar,
  Modal,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootStackParamList } from '../../types/navigation';
import { Header } from '../../components/Header';
import { AppAssets } from '../../constants/assets';
import { AppColors } from '../../constants/colors';
import { useHealthCard } from '../../context/HealthCardContext';

export const HealthCardScreen: React.FC = () => {
  const navigation = useNavigation<NativeStackNavigationProp<RootStackParamList>>();
  const { healthCard, addFamilyMember, addHealthRecord } = useHealthCard();

  const [activeTab, setActiveTab] = useState<'card' | 'family' | 'records'>('card');
  const [showAddMemberModal, setShowAddMemberModal] = useState<boolean>(false);
  const [showAddRecordModal, setShowAddRecordModal] = useState<boolean>(false);

  // New member form state
  const [memName, setMemName] = useState<string>('');
  const [memRelation, setMemRelation] = useState<string>('Spouse');
  const [memAge, setMemAge] = useState<string>('');
  const [memBlood, setMemBlood] = useState<string>('B+');

  // New record form state
  const [recTitle, setRecTitle] = useState<string>('');
  const [recCategory, setRecCategory] = useState<string>('Lab Report');
  const [recDoctor, setRecDoctor] = useState<string>('Dr Jhatka Medicare');
  const [recNotes, setRecNotes] = useState<string>('');

  const handleAddMember = async () => {
    if (!memName.trim() || !memAge.trim()) {
      Alert.alert('Required', 'Please enter member name and age.');
      return;
    }
    await addFamilyMember({
      name: memName,
      relation: memRelation,
      age: parseInt(memAge, 10) || 0,
      gender: 'Other',
      bloodGroup: memBlood,
    });
    setMemName('');
    setMemAge('');
    setShowAddMemberModal(false);
  };

  const handleAddRecord = async () => {
    if (!recTitle.trim()) {
      Alert.alert('Required', 'Please enter record title.');
      return;
    }
    await addHealthRecord({
      title: recTitle,
      category: recCategory,
      date: new Date().toISOString().split('T')[0],
      doctorOrLab: recDoctor,
      notes: recNotes,
    });
    setRecTitle('');
    setRecNotes('');
    setShowAddRecordModal(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <Header title="Free Digital Health Card" showBack onBack={() => navigation.goBack()} />

      {/* Tabs */}
      <View style={styles.tabBar}>
        <TouchableOpacity
          style={[styles.tabItem, activeTab === 'card' && styles.activeTabItem]}
          onPress={() => setActiveTab('card')}
        >
          <Text style={[styles.tabLabel, activeTab === 'card' && styles.activeTabLabel]}>My Card</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabItem, activeTab === 'family' && styles.activeTabItem]}
          onPress={() => setActiveTab('family')}
        >
          <Text style={[styles.tabLabel, activeTab === 'family' && styles.activeTabLabel]}>
            Family ({healthCard.familyMembers.length})
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.tabItem, activeTab === 'records' && styles.activeTabItem]}
          onPress={() => setActiveTab('records')}
        >
          <Text style={[styles.tabLabel, activeTab === 'records' && styles.activeTabLabel]}>
            Records ({healthCard.healthRecords.length})
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        {activeTab === 'card' && (
          <View>
            {/* Digital Health Card Graphic */}
            <View style={styles.digitalCard}>
              <View style={styles.cardHeader}>
                <View style={styles.cardBrand}>
                  <Image source={AppAssets.dmLogo} style={styles.cardLogo} resizeMode="contain" />
                  <View>
                    <Text style={styles.cardTitle}>Dr Jhatka</Text>
                    <Text style={styles.cardSubtitle}>MEDICARE</Text>
                  </View>
                </View>
                <View style={styles.lifetimeBadge}>
                  <Text style={styles.lifetimeText}>LIFETIME FREE</Text>
                </View>
              </View>

              <View style={styles.cardMiddle}>
                <Image source={AppAssets.userAvatar} style={styles.cardAvatar} resizeMode="contain" />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.cardPatientName}>{healthCard.name}</Text>
                  <Text style={styles.cardPatientId}>ID: {healthCard.patientId}</Text>
                  <Text style={styles.cardDetails}>
                    Age: {healthCard.age} | Blood: {healthCard.bloodGroup} | Lucknow
                  </Text>
                </View>
                {/* Simulated QR Code Box */}
                <View style={styles.qrBox}>
                  <Ionicons name="qr-code" size={54} color={AppColors.primaryDark} />
                  <Text style={styles.qrText}>VERIFIED</Text>
                </View>
              </View>

              <View style={styles.cardFooter}>
                <Text style={styles.cardFooterText}>Serving Lucknow with Care • 24x7: +91 80050 12345</Text>
              </View>
            </View>

            {/* Quick Action Buttons */}
            <View style={styles.actionRow}>
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => Alert.alert('Downloaded', 'Digital Health Card saved to device gallery.')}
              >
                <Ionicons name="download-outline" size={18} color={AppColors.primary} />
                <Text style={styles.actionBtnText}>Download Card</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.actionBtn}
                onPress={() => Alert.alert('Share Link', 'Health Card sharing link copied to clipboard.')}
              >
                <Ionicons name="share-social-outline" size={18} color={AppColors.primary} />
                <Text style={styles.actionBtnText}>Share QR</Text>
              </TouchableOpacity>
            </View>

            {/* Exclusive Card Benefits */}
            <Text style={styles.sectionHeading}>Exclusive Health Card Benefits</Text>
            <View style={styles.benefitCard}>
              <View style={styles.benefitRow}>
                <Ionicons name="checkmark-circle" size={18} color={AppColors.success} />
                <Text style={styles.benefitText}>Flat 40% Off on Doctor Consultations at Home</Text>
              </View>
              <View style={styles.benefitRow}>
                <Ionicons name="checkmark-circle" size={18} color={AppColors.success} />
                <Text style={styles.benefitText}>Flat 30% Off on Physiotherapy Rehabilitation Packages</Text>
              </View>
              <View style={styles.benefitRow}>
                <Ionicons name="checkmark-circle" size={18} color={AppColors.success} />
                <Text style={styles.benefitText}>Priority 10-15 Min Emergency Ambulance Dispatch</Text>
              </View>
              <View style={styles.benefitRow}>
                <Ionicons name="checkmark-circle" size={18} color={AppColors.success} />
                <Text style={styles.benefitText}>Up to 6 Immediate Family Members Covered for Free</Text>
              </View>
            </View>
          </View>
        )}

        {activeTab === 'family' && (
          <View>
            <TouchableOpacity
              style={styles.addMemberBtn}
              onPress={() => setShowAddMemberModal(true)}
            >
              <Ionicons name="person-add" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.addMemberBtnText}>+ Add Family Member</Text>
            </TouchableOpacity>

            {healthCard.familyMembers.map(member => (
              <View key={member.id} style={styles.memberCard}>
                <View style={styles.memberAvatar}>
                  <Text style={styles.memberAvatarText}>{member.name.charAt(0)}</Text>
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text style={styles.memberName}>{member.name}</Text>
                  <Text style={styles.memberRelation}>
                    {member.relation} • {member.age} Yrs • Blood: {member.bloodGroup}
                  </Text>
                </View>
                <View style={styles.coveredBadge}>
                  <Text style={styles.coveredText}>Covered</Text>
                </View>
              </View>
            ))}
          </View>
        )}

        {activeTab === 'records' && (
          <View>
            <TouchableOpacity
              style={styles.addMemberBtn}
              onPress={() => setShowAddRecordModal(true)}
            >
              <Ionicons name="cloud-upload" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.addMemberBtnText}>+ Upload Health Record</Text>
            </TouchableOpacity>

            {healthCard.healthRecords.map(rec => (
              <View key={rec.id} style={styles.recordCard}>
                <View style={styles.recordHeader}>
                  <Ionicons name="document-text" size={20} color={AppColors.primary} />
                  <Text style={styles.recordTitle}>{rec.title}</Text>
                </View>
                <Text style={styles.recordMeta}>
                  {rec.category} • {rec.date} • {rec.doctorOrLab}
                </Text>
                {rec.notes ? <Text style={styles.recordNotes}>{rec.notes}</Text> : null}
              </View>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Add Member Modal */}
      <Modal visible={showAddMemberModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Add Family Member</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Full Name"
              value={memName}
              onChangeText={setMemName}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Relationship (e.g. Spouse, Father)"
              value={memRelation}
              onChangeText={setMemRelation}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Age"
              value={memAge}
              onChangeText={setMemAge}
              keyboardType="number-pad"
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Blood Group (e.g. B+, O+)"
              value={memBlood}
              onChangeText={setMemBlood}
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => setShowAddMemberModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSave} onPress={handleAddMember}>
                <Text style={styles.modalSaveText}>Save Member</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Add Record Modal */}
      <Modal visible={showAddRecordModal} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Upload Health Record</Text>
            <TextInput
              style={styles.modalInput}
              placeholder="Record Title (e.g. Blood Test, X-Ray)"
              value={recTitle}
              onChangeText={setRecTitle}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Category (e.g. Prescription, Lab Report)"
              value={recCategory}
              onChangeText={setRecCategory}
            />
            <TextInput
              style={styles.modalInput}
              placeholder="Doctor or Lab Name"
              value={recDoctor}
              onChangeText={setRecDoctor}
            />
            <TextInput
              style={[styles.modalInput, { height: 60 }]}
              placeholder="Clinical Notes"
              value={recNotes}
              onChangeText={setRecNotes}
              multiline
            />
            <View style={styles.modalActions}>
              <TouchableOpacity
                style={styles.modalCancel}
                onPress={() => setShowAddRecordModal(false)}
              >
                <Text style={styles.modalCancelText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={styles.modalSave} onPress={handleAddRecord}>
                <Text style={styles.modalSaveText}>Save Record</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  tabBar: {
    flexDirection: 'row',
    borderBottomWidth: 1,
    borderBottomColor: AppColors.divider,
    backgroundColor: '#FFFFFF',
  },
  tabItem: {
    flex: 1,
    paddingVertical: 12,
    alignItems: 'center',
    borderBottomWidth: 2,
    borderBottomColor: 'transparent',
  },
  activeTabItem: {
    borderBottomColor: AppColors.primaryDark,
  },
  tabLabel: {
    fontSize: 13,
    fontWeight: '600',
    color: AppColors.textMedium,
  },
  activeTabLabel: {
    color: AppColors.primaryDark,
    fontWeight: '700',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 32,
  },
  digitalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#C7EBD4',
    padding: 16,
    shadowColor: '#005B32',
    shadowOpacity: 0.12,
    shadowRadius: 10,
    elevation: 4,
    marginBottom: 16,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#E2E8F0',
    paddingBottom: 10,
    marginBottom: 12,
  },
  cardBrand: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  cardLogo: {
    width: 36,
    height: 36,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  cardSubtitle: {
    fontSize: 10,
    fontWeight: '800',
    color: AppColors.primary,
    letterSpacing: 2,
  },
  lifetimeBadge: {
    backgroundColor: '#E8F7ED',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  lifetimeText: {
    fontSize: 10,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  cardMiddle: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  cardAvatar: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: '#E8F7ED',
  },
  cardPatientName: {
    fontSize: 16,
    fontWeight: '800',
    color: AppColors.textDark,
  },
  cardPatientId: {
    fontSize: 12,
    fontWeight: '700',
    color: AppColors.primary,
    marginVertical: 2,
  },
  cardDetails: {
    fontSize: 11,
    color: AppColors.textMedium,
  },
  qrBox: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F8FAF9',
    borderRadius: 10,
    padding: 4,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  qrText: {
    fontSize: 8,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  cardFooter: {
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
    paddingTop: 8,
    alignItems: 'center',
  },
  cardFooterText: {
    fontSize: 10,
    fontWeight: '600',
    color: AppColors.textLight,
  },
  actionRow: {
    flexDirection: 'row',
    gap: 12,
    marginBottom: 20,
  },
  actionBtn: {
    flex: 1,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: 6,
    backgroundColor: '#E8F7ED',
    borderRadius: 12,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#C7EBD4',
  },
  actionBtnText: {
    fontSize: 13,
    fontWeight: '700',
    color: AppColors.primaryDark,
  },
  sectionHeading: {
    fontSize: 15,
    fontWeight: '800',
    color: AppColors.textDark,
    marginBottom: 10,
  },
  benefitCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 14,
    gap: 10,
  },
  benefitRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  benefitText: {
    fontSize: 13,
    color: AppColors.textDark,
    fontWeight: '500',
    flex: 1,
  },
  addMemberBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.primaryDark,
    borderRadius: 12,
    paddingVertical: 12,
    marginBottom: 14,
  },
  addMemberBtnText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
  memberCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    marginBottom: 10,
  },
  memberAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#E8F7ED',
    justifyContent: 'center',
    alignItems: 'center',
  },
  memberAvatarText: {
    fontSize: 18,
    fontWeight: '800',
    color: AppColors.primaryDark,
  },
  memberName: {
    fontSize: 15,
    fontWeight: '700',
    color: AppColors.textDark,
  },
  memberRelation: {
    fontSize: 12,
    color: AppColors.textMedium,
    marginTop: 2,
  },
  coveredBadge: {
    backgroundColor: '#E8F7ED',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 10,
  },
  coveredText: {
    fontSize: 10,
    fontWeight: '700',
    color: AppColors.primary,
  },
  recordCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    padding: 12,
    marginBottom: 10,
  },
  recordHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  recordTitle: {
    fontSize: 14,
    fontWeight: '700',
    color: AppColors.textDark,
  },
  recordMeta: {
    fontSize: 12,
    color: AppColors.textLight,
  },
  recordNotes: {
    fontSize: 12,
    color: AppColors.textMedium,
    marginTop: 6,
    lineHeight: 16,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    padding: 24,
  },
  modalContent: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: AppColors.textDark,
    marginBottom: 16,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontSize: 14,
    marginBottom: 10,
    backgroundColor: '#F8FAFC',
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
    marginTop: 8,
  },
  modalCancel: {
    paddingVertical: 8,
    paddingHorizontal: 14,
  },
  modalCancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: AppColors.textMedium,
  },
  modalSave: {
    backgroundColor: AppColors.primaryDark,
    paddingVertical: 8,
    paddingHorizontal: 18,
    borderRadius: 10,
  },
  modalSaveText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
