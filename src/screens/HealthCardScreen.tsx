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
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppAssets, resolveImageSource } from '../constants/assets';
import { AppColors, createShadow } from '../constants/colors';
import { AppEnv } from '../config/env';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { healthCardApi } from '../services/healthCardApi';
import { formatDdMmm, formatDdMmmYyyy } from '../utils/dateUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'HealthCard'>;

const DEMO_PATIENT_ID = 'DJM-PT-000001';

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
    bookings,
    setTabIndex,
    registerHealthCard,
    addHealthCardFamilyMember,
    removeHealthCardFamilyMember,
    addHealthCardRecord,
    refreshFamilyMembers,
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
  const isPatientVerified = ['ACTIVE', 'VERIFIED'].includes(
    (currentPatient.cardStatus || '').trim().toUpperCase()
  );
  const patientStatusLabel = isPatientVerified
    ? 'VERIFIED'
    : isRegisteredBackendCard
      ? 'STATUS NOT CONFIRMED'
      : 'NOT REGISTERED';

  const [tabIdx, setTabIdx] = useState(0);
  const [qrVisible, setQrVisible] = useState(false);
  const [regModalVisible, setRegModalVisible] = useState(false);
  const [addFamModalVisible, setAddFamModalVisible] = useState(false);
  const [addRecModalVisible, setAddRecModalVisible] = useState(false);

  // Registration form
  const [regName, setRegName] = useState(patientName);
  const [regPhone, setRegPhone] = useState(currentPatient.phone || (cardMatchesPatient ? healthCard.phone : ''));
  const [regAge, setRegAge] = useState(patientAge === undefined ? '' : String(patientAge));
  const [regGender, setRegGender] = useState(patientGender);
  const [regBlood, setRegBlood] = useState(
    currentPatient.bloodGroup || (cardMatchesPatient ? healthCard.bloodGroup : '')
  );
  const [regAddr, setRegAddr] = useState(
    currentPatient.address || (cardMatchesPatient ? healthCard.address : '')
  );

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
    setRegName(patientName);
    setRegPhone(currentPatient.phone || (cardMatchesPatient ? healthCard.phone : ''));
    setRegAge(patientAge === undefined ? '' : String(patientAge));
    setRegGender(patientGender);
    setRegBlood(currentPatient.bloodGroup || (cardMatchesPatient ? healthCard.bloodGroup : ''));
    setRegAddr(currentPatient.address || (cardMatchesPatient ? healthCard.address : ''));
    setRegModalVisible(true);
  };

  const saveRegistration = async () => {
    const age = Number.parseInt(regAge, 10);
    if (!regName.trim() || !regPhone.trim() || !Number.isFinite(age) || !regGender.trim()) {
      showToast('Enter the patient name, phone, age, and gender to update the card.', {
        backgroundColor: AppColors.error,
      });
      return;
    }
    await registerHealthCard({
      name: regName.trim(),
      phone: regPhone.trim(),
      age,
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
            const pid = patientId;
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
              showToast('Register to sync your Digital Health Card.', {
                backgroundColor: AppColors.primaryDark,
              });
            }
          }}
          style={{ padding: 4 }}
        >
          <MaterialIcons name="refresh" size={24} color={AppColors.primaryDark} />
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
                : isRegisteredBackendCard
                  ? styles.demoPillPending
                  : styles.demoPillUnregistered,
            ]}
          >
            <MaterialIcons
              name={isPatientVerified ? 'verified' : isRegisteredBackendCard ? 'schedule' : 'info-outline'}
              size={14}
              color={isPatientVerified ? AppColors.primaryDark : isRegisteredBackendCard ? '#B45309' : AppColors.textSlate}
            />
            <Text style={styles.demoPillText}>{patientStatusLabel}</Text>
          </View>
          <Text style={styles.demoSub}>
            {isRegisteredBackendCard
              ? 'Patient details are linked to your account.'
              : 'Register with your details to issue your digital card.'}
          </Text>
        </View>

        {/* Digital Health Card */}
        <View style={styles.cardOuter}>
          <View style={styles.cardHeader}>
            <Image source={AppAssets.logoTransparent} style={styles.cardLogoImg} resizeMode="contain" />
            <View style={styles.cardBadge}>
              <MaterialIcons name="badge" size={14} color="#FFFFFF" />
              <Text style={styles.cardBadgeText}>HEALTH CARD</Text>
            </View>
          </View>

          <View style={styles.cardDivider} />

          <View style={styles.cardBody}>
            <View style={styles.patientAvatarBox}>
              {patientPhoto ? (
                <Image source={patientPhoto} style={styles.patientAvatarImage} resizeMode="cover" />
              ) : (
                <MaterialIcons name="person" size={36} color={AppColors.primaryDark} />
              )}
            </View>
            <View style={styles.patientDetails}>
              <Text style={styles.fieldTiny}>PATIENT ID</Text>
              <Text style={styles.patientIdText} numberOfLines={1} adjustsFontSizeToFit>
                {patientId || 'Not issued'}
              </Text>
              <Text style={[styles.fieldTiny, styles.patientNameLabel]}>FULL NAME</Text>
              <Text style={styles.patientNameText} numberOfLines={2}>
                {patientName || 'Register to view patient details'}
              </Text>
              <Text style={styles.patientAgeGender}>
                {patientAge !== undefined ? `${patientAge} years` : 'Age not provided'}
                {patientGender ? ` · ${patientGender}` : ''}
              </Text>
            </View>

            <TouchableOpacity
              accessibilityRole="button"
              accessibilityLabel="QR verification status"
              onPress={() => setQrVisible(true)}
              style={styles.qrAction}
            >
              <View style={styles.qrBox}>
                <MaterialIcons name="qr-code-2" size={38} color={AppColors.textSlate} />
              </View>
              <Text style={styles.scanLabel}>Verification{'\n'}QR unavailable</Text>
            </TouchableOpacity>
          </View>

          <View style={styles.cardFooter}>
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
            <View style={[styles.verifiedGreenPill, !isPatientVerified && styles.statusPillPending]}>
              <MaterialIcons
                name={isPatientVerified ? 'check-circle' : 'schedule'}
                size={12}
                color="#FFFFFF"
              />
              <Text style={styles.verifiedGreenText}>
                {isPatientVerified ? 'Verified' : isRegisteredBackendCard ? 'Pending' : 'Not issued'}
              </Text>
            </View>
          </View>
        </View>

        {/* Card Actions */}
        <View style={styles.actionsRow}>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel="Download Health Card"
            onPress={() =>
              showToast(`Health Card (${patientId || 'not issued'}) download requested.`, {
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
            accessibilityRole="button"
            accessibilityLabel="Share Health Card"
            onPress={() =>
              showToast(
                `Sharing Dr Jhatka Medicare Health Card for ${patientName || 'patient'} (ID: ${patientId || 'not issued'})`,
                { backgroundColor: AppColors.primaryDark }
              )
            }
            style={styles.outlineActionBtn}
          >
            <MaterialIcons name="share" size={16} color={AppColors.primaryDark} />
            <Text style={styles.outlineActionText}>Share</Text>
          </TouchableOpacity>
          <TouchableOpacity
            accessibilityRole="button"
            accessibilityLabel={isRegisteredBackendCard ? 'Update Health Card' : 'Register Health Card'}
            onPress={openRegModal}
            style={styles.fillActionBtn}
          >
            <Text style={styles.fillActionText}>{isRegisteredBackendCard ? 'Update' : 'Register'}</Text>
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
              <MaterialIcons name="qr-code-2" size={64} color={AppColors.textSlate} />
            </View>
            <Text style={styles.qrDialogId}>{patientId || 'Card not issued'}</Text>
            <Text style={styles.qrDialogUser}>
              {patientName || 'Patient details unavailable'}
              {patientAge !== undefined ? ` · ${patientAge} years` : ''}
              {patientGender ? ` · ${patientGender}` : ''}
            </Text>
            <Text style={styles.qrDialogNote}>
              A scannable verification QR is not configured in this app. No placeholder code is shown.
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
    width: 120,
    height: 120,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: AppColors.inputBg,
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
