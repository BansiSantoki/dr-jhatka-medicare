import React, { useState } from 'react';
import {
  Image,
  KeyboardAvoidingView,
  Modal,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Svg, { Rect } from 'react-native-svg';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppAssets, resolveImageSource } from '../constants/assets';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { healthCardApi } from '../services/healthCardApi';
import { formatDdMmm, formatDdMmmYyyy } from '../utils/dateUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'HealthCard'>;

const QR_PATTERN = [
  [5, 1], [6, 1], [8, 1], [9, 1],
  [5, 2], [7, 2], [9, 2],
  [5, 3], [8, 3],
  [1, 5], [2, 5], [4, 5], [6, 5], [7, 5], [9, 5], [11, 5], [13, 5],
  [2, 6], [5, 6], [7, 6], [8, 6], [10, 6], [12, 6],
  [0, 7], [3, 7], [6, 7], [9, 7], [11, 7], [13, 7],
  [2, 8], [4, 8], [7, 8], [9, 8], [11, 8], [14, 8],
  [1, 9], [5, 9], [7, 9], [10, 9], [12, 9],
  [5, 11], [6, 11], [8, 11], [10, 11], [13, 11],
  [5, 12], [7, 12], [9, 12], [11, 12], [14, 12],
  [5, 13], [8, 13], [10, 13], [12, 13],
];

const VisualQrCode: React.FC<{ size: number }> = ({ size }) => {
  const step = size / 15;
  const renderCorner = (x: number, y: number) => (
    <>
      <Rect x={x} y={y} width={step * 4} height={step * 4} fill="#0F172A" />
      <Rect x={x + step} y={y + step} width={step * 2} height={step * 2} fill="#FFFFFF" />
      <Rect x={x + step * 1.5} y={y + step * 1.5} width={step} height={step} fill="#0F172A" />
    </>
  );

  return (
    <Svg width={size} height={size}>
      {renderCorner(0, 0)}
      {renderCorner(size - step * 4, 0)}
      {renderCorner(0, size - step * 4)}
      {QR_PATTERN.map(([px, py], idx) => (
        <Rect
          key={idx}
          x={px * step}
          y={py * step}
          width={step * 0.9}
          height={step * 0.9}
          fill="#0F172A"
        />
      ))}
    </Svg>
  );
};

export const HealthCardScreen: React.FC<Props> = ({ navigation }) => {
  const {
    user,
    healthCard,
    bookings,
    setTabIndex,
    registerHealthCard,
    addHealthCardFamilyMember,
    removeHealthCardFamilyMember,
    addHealthCardRecord,
    resetHealthCardToDemo,
    refreshFamilyMembers,
    refreshBookings,
    showToast,
  } = useApp();
  const isRegisteredBackendCard = Boolean(
    user.patientId || (healthCard.patientId && healthCard.patientId !== 'DJM-PT-000001')
  );

  const [tabIdx, setTabIdx] = useState(0);
  const [qrVisible, setQrVisible] = useState(false);
  const [regModalVisible, setRegModalVisible] = useState(false);
  const [addFamModalVisible, setAddFamModalVisible] = useState(false);
  const [addRecModalVisible, setAddRecModalVisible] = useState(false);

  // Registration form
  const [regName, setRegName] = useState(healthCard.name);
  const [regPhone, setRegPhone] = useState(healthCard.phone);
  const [regAge, setRegAge] = useState(String(healthCard.age));
  const [regGender, setRegGender] = useState(healthCard.gender);
  const [regBlood, setRegBlood] = useState(healthCard.bloodGroup);
  const [regAddr, setRegAddr] = useState(healthCard.address);

  // Family member form
  const [famName, setFamName] = useState('');
  const [famAge, setFamAge] = useState('');
  const [famRelation, setFamRelation] = useState('Spouse');
  const [famGender, setFamGender] = useState('Female');
  const [famBlood, setFamBlood] = useState('B+');

  // Health record form
  const [recTitle, setRecTitle] = useState('');
  const [recCategory, setRecCategory] = useState('Prescription');
  const [recNotes, setRecNotes] = useState('');

  const openRegModal = () => {
    setRegName(healthCard.name);
    setRegPhone(healthCard.phone);
    setRegAge(String(healthCard.age));
    setRegGender(healthCard.gender);
    setRegBlood(healthCard.bloodGroup);
    setRegAddr(healthCard.address);
    setRegModalVisible(true);
  };

  const saveRegistration = async () => {
    if (!regName.trim() || !regPhone.trim()) return;
    await registerHealthCard({
      name: regName.trim(),
      phone: regPhone.trim(),
      age: parseInt(regAge, 10) || 28,
      gender: regGender,
      bloodGroup: regBlood,
      address: regAddr.trim(),
    });
    setRegModalVisible(false);
    showToast('Free Digital Health Card issued successfully!', {
      backgroundColor: AppColors.primaryDark,
    });
  };

  const saveFamilyMember = async () => {
    if (!famName.trim()) return;
    await addHealthCardFamilyMember({
      name: famName.trim(),
      relation: famRelation,
      age: parseInt(famAge, 10) || 25,
      gender: famGender,
      bloodGroup: famBlood,
    });
    setFamName('');
    setFamAge('');
    setAddFamModalVisible(false);
    showToast('Family member added to your health card!');
  };

  const saveRecord = async () => {
    if (!recTitle.trim()) return;
    await addHealthCardRecord({
      title: recTitle.trim(),
      category: recCategory,
      doctorOrLab: 'Dr. Jhatka Specialist',
      notes: recNotes.trim(),
    });
    setRecTitle('');
    setRecNotes('');
    setAddRecModalVisible(false);
    showToast('Medical record attached to health card!');
  };

  return (
    <SafeAreaView edges={['top']} style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={AppColors.textDark} />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Free Digital Health Card</Text>
        <TouchableOpacity
          onPress={async () => {
            const pid = user.patientId || healthCard.patientId;
            if (isRegisteredBackendCard && pid) {
              try {
                await Promise.all([
                  healthCardApi.getHealthCardDashboard(pid),
                  refreshFamilyMembers(),
                  refreshBookings(),
                ]);
                showToast('Digital Health Card synced with Dr Jhatka Medicare.', {
                  backgroundColor: AppColors.primaryDark,
                });
              } catch {
                showToast('Unable to sync Health Card right now.', {
                  backgroundColor: AppColors.error,
                });
              }
            } else {
              await resetHealthCardToDemo();
              showToast('Refreshed Digital Health Card preview.');
            }
          }}
          style={{ padding: 4 }}
        >
          <MaterialIcons name="refresh" size={24} color={AppColors.primaryDark} />
        </TouchableOpacity>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 28 }}>
        {/* Promo Banner */}
        <View style={styles.bannerCard}>
          <Image source={AppAssets.healthCardPromo} style={styles.bannerImg} resizeMode="cover" />
        </View>

        {/* Verification Status Strip */}
        <View style={styles.demoStrip}>
          <View
            style={[
              styles.demoPill,
              isRegisteredBackendCard && { backgroundColor: '#DCFCE7', borderColor: '#86EFAC' },
            ]}
          >
            <MaterialIcons
              name={isRegisteredBackendCard ? 'verified' : 'info-outline'}
              size={14}
              color={isRegisteredBackendCard ? AppColors.primaryDark : '#D97706'}
            />
            <Text
              style={[
                styles.demoPillText,
                isRegisteredBackendCard && { color: AppColors.primaryDark },
              ]}
            >
              {isRegisteredBackendCard ? 'VERIFIED DIGITAL HEALTH CARD' : 'REGISTER YOUR FREE CARD'}
            </Text>
          </View>
          <Text style={styles.demoSub}>
            {isRegisteredBackendCard
              ? 'Synced live with Dr Jhatka Medicare Portal'
              : 'Tap Register / Update below to activate on backend'}
          </Text>
        </View>

        {/* Digital Health Card Preview */}
        <View style={styles.cardOuter}>
          <View style={styles.cardHeader}>
            <View style={styles.cardLogoRow}>
              <Image source={AppAssets.dmLogo} style={styles.cardLogoImg} resizeMode="contain" />
              <View style={{ marginLeft: 8 }}>
                <Text style={styles.cardBrandName}>Dr Jhatka</Text>
                <Text style={styles.cardBrandSub}>MEDICARE</Text>
              </View>
            </View>
            <View style={styles.cardBadge}>
              <MaterialIcons name="badge" size={14} color="#FFFFFF" />
              <Text style={styles.cardBadgeText}>HEALTH CARD</Text>
            </View>
          </View>

          <View style={styles.cardDivider} />

          <View style={styles.cardBody}>
            <View style={styles.patientAvatarBox}>
              <MaterialIcons name="person" size={40} color="#15803D" />
            </View>
            <View style={{ flex: 1, marginHorizontal: 14 }}>
              <Text style={styles.fieldTiny}>Patient ID</Text>
              <Text style={styles.patientIdText}>{healthCard.patientId}</Text>
              <Text style={[styles.fieldTiny, { marginTop: 4 }]}>Name</Text>
              <Text style={styles.patientNameText} numberOfLines={1}>
                {healthCard.name}
              </Text>
              <Text style={styles.patientAgeGender}>
                Age / Gender: {healthCard.age} Y / {healthCard.gender.slice(0, 1)}
              </Text>
            </View>

            <TouchableOpacity onPress={() => setQrVisible(true)} style={{ alignItems: 'center' }}>
              <View style={styles.qrBox}>
                <VisualQrCode size={58} />
              </View>
              <Text style={styles.scanLabel}>Scan for{'\n'}Quick Access</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.cardFooter}>
            <View style={styles.footerChip}>
              <MaterialIcons name="groups" size={13} color="#15803D" />
              <Text style={styles.footerChipText}>Family</Text>
            </View>
            <View style={styles.footerChip}>
              <MaterialIcons name="calendar-month" size={13} color="#15803D" />
              <Text style={styles.footerChipText}>Bookings</Text>
            </View>
            <View style={styles.footerChip}>
              <MaterialIcons name="description" size={13} color="#15803D" />
              <Text style={styles.footerChipText}>Records</Text>
            </View>
            <View style={styles.verifiedGreenPill}>
              <MaterialIcons name="check-circle" size={11} color="#FFFFFF" />
              <Text style={styles.verifiedGreenText}>Verified</Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            onPress={() =>
              showToast(`Health Card (${healthCard.patientId}) downloaded to your device!`, {
                backgroundColor: AppColors.primaryDark,
                actionLabel: 'View',
                onAction: () => setQrVisible(true),
              })
            }
            style={styles.outlineActionBtn}
          >
            <MaterialIcons name="download" size={16} color={AppColors.primaryDark} />
            <Text style={styles.outlineActionText}>Download</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() =>
              showToast(
                `Sharing Dr Jhatka Medicare Health Card for ${healthCard.name} (ID: ${healthCard.patientId})`,
                { backgroundColor: AppColors.primaryDark }
              )
            }
            style={styles.outlineActionBtn}
          >
            <MaterialIcons name="share" size={16} color={AppColors.primaryDark} />
            <Text style={styles.outlineActionText}>Share Card</Text>
          </TouchableOpacity>
          <TouchableOpacity onPress={openRegModal} style={styles.fillActionBtn}>
            <Text style={styles.fillActionText}>Edit / New</Text>
          </TouchableOpacity>
        </View>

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
                <TouchableOpacity onPress={() => setAddFamModalVisible(true)} style={styles.tabAddBtn}>
                  <MaterialIcons name="add" size={18} color={AppColors.primaryDark} />
                  <Text style={styles.tabAddText}>Add Member</Text>
                </TouchableOpacity>
              </View>
              {healthCard.familyMembers.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Text style={styles.emptyBoxText}>
                    No family members added yet. Tap "+ Add Member" to include family.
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
                      onPress={async () => {
                        await removeHealthCardFamilyMember(m.id);
                        showToast(`Removed ${m.name}`);
                      }}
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
                <TouchableOpacity onPress={() => setAddRecModalVisible(true)} style={styles.tabAddBtn}>
                  <MaterialIcons name="upload-file" size={18} color={AppColors.primaryDark} />
                  <Text style={styles.tabAddText}>Add Record</Text>
                </TouchableOpacity>
              </View>
              {healthCard.healthRecords.length === 0 ? (
                <View style={styles.emptyBox}>
                  <Text style={styles.emptyBoxText}>No health records attached yet.</Text>
                </View>
              ) : (
                healthCard.healthRecords.map((rec) => (
                  <View key={rec.id} style={styles.listCard}>
                    <View style={styles.recCircle}>
                      <MaterialIcons name="description" size={20} color={AppColors.primaryDark} />
                    </View>
                    <View style={{ flex: 1, marginHorizontal: 12 }}>
                      <Text style={styles.listTitle}>{rec.title}</Text>
                      <Text style={styles.listSub}>
                        {rec.category} • {formatDdMmmYyyy(rec.date)}
                      </Text>
                      {rec.notes ? <Text style={styles.recNotes}>{rec.notes}</Text> : null}
                    </View>
                    <MaterialIcons name="verified" size={18} color={AppColors.primaryDark} />
                  </View>
                ))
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

      {/* QR Code Dialog */}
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
              <Text style={styles.qrDialogTitle}>Digital Health QR</Text>
            </View>
            <View style={styles.qrDialogFrame}>
              <VisualQrCode size={160} />
            </View>
            <Text style={styles.qrDialogId}>{healthCard.patientId}</Text>
            <Text style={styles.qrDialogUser}>
              {healthCard.name} ({healthCard.age}Y / {healthCard.gender})
            </Text>
            <Text style={styles.qrDialogNote}>
              Scan at any partner clinic or hospital for immediate verified check-in.
            </Text>
            <TouchableOpacity onPress={() => setQrVisible(false)} style={styles.closeDialogBtn}>
              <Text style={styles.closeDialogText}>Close</Text>
            </TouchableOpacity>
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
              <Text style={styles.modalTitle}>Health Card Registration</Text>
              <TouchableOpacity onPress={() => setRegModalVisible(false)}>
                <MaterialIcons name="close" size={24} color={AppColors.textDark} />
              </TouchableOpacity>
            </View>
            <Text style={styles.modalSub}>
              Instant free generation of your verified unique Patient ID
            </Text>
            <ScrollView showsVerticalScrollIndicator={false}>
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
              <TextInput
                value={regAddr}
                onChangeText={setRegAddr}
                placeholder="City & Address"
                style={styles.modalInput}
              />
              <TouchableOpacity onPress={saveRegistration} style={styles.modalSaveBtn}>
                <Text style={styles.modalSaveText}>Generate Free Health Card</Text>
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
            <TouchableOpacity onPress={saveFamilyMember} style={styles.modalSaveBtn}>
              <Text style={styles.modalSaveText}>Add to Health Card</Text>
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
              value={recNotes}
              onChangeText={setRecNotes}
              placeholder="Key Summary / Doctor Note"
              style={styles.modalInput}
            />
            <TouchableOpacity onPress={saveRecord} style={styles.modalSaveBtn}>
              <Text style={styles.modalSaveText}>Save Record</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  appBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 54 },
  backBtn: { marginRight: 14, padding: 4 },
  appBarTitle: { flex: 1, fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textDark },
  bannerCard: {
    marginHorizontal: 16,
    marginVertical: 8,
    borderRadius: 18,
    overflow: 'hidden',
    ...createShadow(AppColors.primaryDark, 0.12, 14, 4, 4),
  },
  bannerImg: { width: '100%', aspectRatio: 16 / 9 },
  demoStrip: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 4,
    marginBottom: 8,
  },
  demoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FEF3C7',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#FDE68A',
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  demoPillText: { fontFamily: FontFamily.extraBold, fontSize: 10, color: '#B45309', marginLeft: 4 },
  demoSub: { flex: 1, fontFamily: FontFamily.regular, fontSize: 11, color: AppColors.textMedium, marginLeft: 8 },
  cardOuter: {
    marginHorizontal: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    borderWidth: 1.5,
    borderColor: '#16A34A',
    ...createShadow('#16A34A', 0.16, 18, 6, 5),
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 10,
  },
  cardLogoRow: { flexDirection: 'row', alignItems: 'center' },
  cardLogoImg: { width: 32, height: 32 },
  cardBrandName: { fontFamily: FontFamily.extraBold, fontSize: 16, color: '#14532D' },
  cardBrandSub: { fontFamily: FontFamily.extraBold, fontSize: 10, color: '#16A34A', letterSpacing: 2 },
  cardBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#14532D',
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  cardBadgeText: { fontFamily: FontFamily.extraBold, fontSize: 11, color: '#FFFFFF', marginLeft: 4 },
  cardDivider: { height: 1, backgroundColor: AppColors.border },
  cardBody: { flexDirection: 'row', alignItems: 'center', padding: 16 },
  patientAvatarBox: {
    width: 64,
    height: 64,
    borderRadius: 14,
    backgroundColor: AppColors.mintPillBg,
    borderWidth: 1,
    borderColor: AppColors.mintStroke,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fieldTiny: { fontFamily: FontFamily.semiBold, fontSize: 10, color: AppColors.textMedium },
  patientIdText: { fontFamily: FontFamily.extraBold, fontSize: 15, color: AppColors.textDark, letterSpacing: 0.6 },
  patientNameText: { fontFamily: FontFamily.extraBold, fontSize: 14, color: AppColors.textDark },
  patientAgeGender: { fontFamily: FontFamily.semiBold, fontSize: 11, color: AppColors.textMedium, marginTop: 2 },
  qrBox: {
    padding: 6,
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#CBD5E1',
  },
  scanLabel: { fontFamily: FontFamily.bold, fontSize: 8, color: AppColors.textMedium, textAlign: 'center', marginTop: 3 },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: AppColors.mintSoft,
    borderBottomLeftRadius: 18,
    borderBottomRightRadius: 18,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  footerChip: { flexDirection: 'row', alignItems: 'center' },
  footerChipText: { fontFamily: FontFamily.bold, fontSize: 10, color: '#15803D', marginLeft: 3 },
  verifiedGreenPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#16A34A',
    borderRadius: 6,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  verifiedGreenText: { fontFamily: FontFamily.bold, fontSize: 9, color: '#FFFFFF', marginLeft: 3 },
  actionsRow: { flexDirection: 'row', paddingHorizontal: 16, paddingVertical: 12 },
  outlineActionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.primaryDark,
    paddingVertical: 10,
    marginRight: 8,
  },
  outlineActionText: { fontFamily: FontFamily.bold, fontSize: 12.5, color: AppColors.primaryDark, marginLeft: 5 },
  fillActionBtn: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: AppColors.primaryDark,
    paddingVertical: 10,
  },
  fillActionText: { fontFamily: FontFamily.bold, fontSize: 12.5, color: '#FFFFFF' },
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
    padding: 16,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
  },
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
});
