import React, { useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  Linking,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppAssets } from '../constants/assets';
import { AppColors } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import {
  BackendStaffMember,
  catalogApi,
  getStaffImageSource,
} from '../services/catalogApi';

type Props = NativeStackScreenProps<RootStackParamList, 'Support'>;

const FAQS = [
  {
    q: 'How quickly does the ambulance arrive?',
    a: 'Our average response time is 15-20 minutes depending on traffic and location. GPS tracking is provided in real-time.',
  },
  {
    q: 'Are home physiotherapy sessions verified?',
    a: 'Yes, all our physiotherapists are BPT/MPT qualified with rigorous background verification and experience.',
  },
  {
    q: 'When will I receive my lab test report?',
    a: 'Diagnostic blood test reports are delivered digitally to your registered mobile number within 12 hours from sample collection.',
  },
  {
    q: 'Can I pay cash on delivery for home visits?',
    a: 'Yes! We accept UPI, Net Banking, Cards, and Cash on Delivery after the session completes.',
  },
];

const STAFF_ROLE_FILTERS = ['All', 'Doctor', 'Physiotherapist', 'Nurse', 'Caregiver'];

export const SupportScreen: React.FC<Props> = ({ navigation }) => {
  const { showToast } = useApp();
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);
  const [staff, setStaff] = useState<BackendStaffMember[]>([]);
  const [loadingStaff, setLoadingStaff] = useState(true);
  const [roleFilter, setRoleFilter] = useState('All');

  useEffect(() => {
    let active = true;
    catalogApi
      .getStaff()
      .then((list) => {
        if (!active) return;
        setStaff(list);
        setLoadingStaff(false);
      })
      .catch(() => {
        if (active) setLoadingStaff(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filteredStaff = useMemo(() => {
    const visible = staff.filter((m) => (m.status || 'Active') !== 'Offline');
    if (roleFilter === 'All') return visible;
    return visible.filter((m) => (m.role || '').toLowerCase().includes(roleFilter.toLowerCase()));
  }, [roleFilter, staff]);

  const contacts: {
    icon: React.ComponentProps<typeof MaterialIcons>['name'];
    title: string;
    subtitle: string;
    onPress: () => void;
  }[] = [
    {
      icon: 'phone-in-talk',
      title: '24/7 Emergency Helpline',
      subtitle: '+91 80099 22334 (Toll Free)',
      onPress: () => {
        Linking.openURL('tel:+918009922334').catch(() =>
          showToast('Call +91 80099 22334 for 24/7 support')
        );
      },
    },
    {
      icon: 'chat',
      title: 'WhatsApp Assistance',
      subtitle: 'Chat directly with our care coordinator',
      onPress: () => {
        Linking.openURL(
          'https://wa.me/918009922334?text=Hello%20Dr%20Jhatka%20Medicare%2C%20I%20need%20assistance.'
        ).catch(() => showToast('WhatsApp: +91 80099 22334'));
      },
    },
    {
      icon: 'language',
      title: 'Official Website',
      subtitle: 'https://www.drjhatka.com/',
      onPress: () => {
        Linking.openURL('https://www.drjhatka.com/').catch(() =>
          showToast('Visit https://www.drjhatka.com/')
        );
      },
    },
    {
      icon: 'location-on',
      title: 'Headquarters',
      subtitle: 'Balaganj (Near Jal Nigam Road), Lucknow, Uttar Pradesh',
      onPress: () => {},
    },
  ];

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={AppColors.textDark} />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Support & Medical Team</Text>
      </View>

      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={styles.scrollPad}>
        <View style={styles.banner}>
          <Image source={AppAssets.logoEmblem} style={styles.emblem} resizeMode="contain" />
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.bannerTitle}>Dr Jhatka Medicare Support</Text>
            <Text style={styles.bannerSub}>24/7 Emergency & Home Healthcare Helpline</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Get in Touch</Text>
        {contacts.map((c) => (
          <TouchableOpacity
            key={c.title}
            activeOpacity={0.8}
            onPress={c.onPress}
            style={styles.contactCard}
          >
            <View style={styles.contactIcon}>
              <MaterialIcons name={c.icon} size={20} color={AppColors.primaryDark} />
            </View>
            <View style={{ flex: 1, marginHorizontal: 14 }}>
              <Text style={styles.contactTitle}>{c.title}</Text>
              <Text style={styles.contactSub}>{c.subtitle}</Text>
            </View>
            <MaterialIcons name="arrow-forward-ios" size={14} color={AppColors.textLight} />
          </TouchableOpacity>
        ))}

        {/* Verified Medical Team */}
        <View style={{ height: 14 }} />
        <View style={styles.teamHeaderRow}>
          <Text style={[styles.sectionTitle, { marginBottom: 0 }]}>Verified Medical Team</Text>
          {loadingStaff && <ActivityIndicator size="small" color={AppColors.primaryDark} />}
        </View>

        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.roleFilterRow}
        >
          {STAFF_ROLE_FILTERS.map((role) => {
            const active = roleFilter === role;
            return (
              <TouchableOpacity
                key={role}
                onPress={() => setRoleFilter(role)}
                style={[styles.roleChip, active && styles.roleChipActive]}
              >
                <Text style={[styles.roleChipText, active && styles.roleChipTextActive]}>
                  {role}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {!loadingStaff && filteredStaff.length === 0 ? (
          <View style={styles.emptyStaffBox}>
            <Text style={styles.emptyStaffText}>
              No medical specialists listed under {roleFilter} right now.
            </Text>
          </View>
        ) : (
          filteredStaff.map((member) => {
            const status = member.status || 'Active';
            const isActive = status === 'Active';
            const phoneDigits = (member.whatsapp || member.mobile || '')
              .replace(/\D/g, '')
              .slice(-10);
            return (
              <View key={member._id} style={styles.staffCard}>
                <Image
                  source={getStaffImageSource(member)}
                  style={styles.staffAvatar}
                  resizeMode="cover"
                />
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <View style={styles.staffTopRow}>
                    <Text style={styles.staffName} numberOfLines={1}>
                      {member.name}
                    </Text>
                    <View
                      style={[
                        styles.staffStatusPill,
                        { backgroundColor: isActive ? '#DCFCE7' : '#FEF3C7' },
                      ]}
                    >
                      <Text
                        style={[
                          styles.staffStatusText,
                          { color: isActive ? '#006837' : '#B45309' },
                        ]}
                      >
                        {status}
                      </Text>
                    </View>
                  </View>
                  <Text style={styles.staffRole}>
                    {member.role}
                    {member.qualification ? ` · ${member.qualification}` : ''}
                  </Text>
                  <Text style={styles.staffMeta}>
                    {member.experience ? `${member.experience}` : 'Verified Specialist'}
                    {member.zone ? ` · ${member.zone}` : ''}
                    {member.rating ? ` · ★ ${member.rating}` : ''}
                  </Text>
                  {member.description ? (
                    <Text style={styles.staffDesc} numberOfLines={2}>
                      {member.description}
                    </Text>
                  ) : null}
                  {phoneDigits ? (
                    <View style={styles.staffActions}>
                      {member.mobile ? (
                        <TouchableOpacity
                          onPress={() => Linking.openURL(`tel:${member.mobile}`).catch(() => {})}
                          style={styles.staffActionBtn}
                        >
                          <MaterialIcons name="call" size={14} color={AppColors.primaryDark} />
                          <Text style={styles.staffActionText}>Call</Text>
                        </TouchableOpacity>
                      ) : null}
                      {member.whatsapp ? (
                        <TouchableOpacity
                          onPress={() =>
                            Linking.openURL(
                              `https://wa.me/91${phoneDigits}?text=${encodeURIComponent(
                                `Hello ${member.name}, I found your profile on Dr Jhatka Medicare App.`
                              )}`
                            ).catch(() => {})
                          }
                          style={styles.staffActionBtn}
                        >
                          <MaterialIcons name="chat" size={14} color={AppColors.primaryDark} />
                          <Text style={styles.staffActionText}>WhatsApp</Text>
                        </TouchableOpacity>
                      ) : null}
                    </View>
                  ) : null}
                </View>
              </View>
            );
          })
        )}

        <View style={{ height: 14 }} />
        <Text style={styles.sectionTitle}>Frequently Asked Questions</Text>

        {FAQS.map((faq, idx) => {
          const isOpen = expandedIdx === idx;
          return (
            <TouchableOpacity
              key={faq.q}
              activeOpacity={0.85}
              onPress={() => setExpandedIdx(isOpen ? null : idx)}
              style={styles.faqCard}
            >
              <View style={styles.faqHeader}>
                <Text style={styles.faqQ}>{faq.q}</Text>
                <MaterialIcons
                  name={isOpen ? 'keyboard-arrow-up' : 'keyboard-arrow-down'}
                  size={20}
                  color={AppColors.textMedium}
                />
              </View>
              {isOpen && <Text style={styles.faqA}>{faq.a}</Text>}
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#FFFFFF' },
  appBar: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16, height: 54 },
  backBtn: { marginRight: 14, padding: 4 },
  appBarTitle: { fontFamily: FontFamily.bold, fontSize: 18, color: AppColors.textDark },
  scrollPad: { padding: 16 },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    backgroundColor: AppColors.mintSurface,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    marginBottom: 20,
  },
  emblem: { width: 50, height: 50 },
  bannerTitle: { fontFamily: FontFamily.bold, fontSize: 15, color: AppColors.primaryDark },
  bannerSub: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium, marginTop: 2 },
  sectionTitle: { fontFamily: FontFamily.bold, fontSize: 16, color: AppColors.textDark, marginBottom: 12 },
  contactCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.border,
    marginBottom: 10,
  },
  contactIcon: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: AppColors.mintIconBg,
  },
  contactTitle: { fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textDark },
  contactSub: { fontFamily: FontFamily.regular, fontSize: 12, color: AppColors.textMedium, marginTop: 2 },
  teamHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  roleFilterRow: { gap: 8, paddingBottom: 10 },
  roleChip: {
    borderRadius: 20,
    borderWidth: 1,
    borderColor: AppColors.border,
    backgroundColor: AppColors.inputBg,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  roleChipActive: { backgroundColor: AppColors.primaryDark, borderColor: AppColors.primaryDark },
  roleChipText: { fontFamily: FontFamily.semiBold, fontSize: 12, color: AppColors.textDark },
  roleChipTextActive: { color: '#FFFFFF' },
  emptyStaffBox: {
    padding: 16,
    borderRadius: 14,
    backgroundColor: AppColors.inputBg,
    borderWidth: 1,
    borderColor: AppColors.border,
    alignItems: 'center',
    marginBottom: 10,
  },
  emptyStaffText: { fontFamily: FontFamily.regular, fontSize: 12.5, color: AppColors.textMedium },
  staffCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: 13,
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    marginBottom: 10,
  },
  staffAvatar: {
    width: 54,
    height: 54,
    borderRadius: 27,
    backgroundColor: AppColors.mintBackground,
  },
  staffTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
  },
  staffName: { flex: 1, fontFamily: FontFamily.bold, fontSize: 14, color: AppColors.textDark },
  staffStatusPill: { borderRadius: 8, paddingHorizontal: 7, paddingVertical: 2 },
  staffStatusText: { fontFamily: FontFamily.bold, fontSize: 10 },
  staffRole: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.primaryDark,
    marginTop: 2,
  },
  staffMeta: {
    fontFamily: FontFamily.regular,
    fontSize: 11.5,
    color: AppColors.textMedium,
    marginTop: 2,
  },
  staffDesc: {
    fontFamily: FontFamily.regular,
    fontSize: 11.5,
    color: AppColors.textDark,
    marginTop: 4,
  },
  staffActions: { flexDirection: 'row', gap: 8, marginTop: 8 },
  staffActionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AppColors.primaryDark,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: AppColors.mintBackground,
  },
  staffActionText: { fontFamily: FontFamily.bold, fontSize: 11.5, color: AppColors.primaryDark },
  faqCard: {
    backgroundColor: AppColors.mintBackground,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    padding: 14,
    marginBottom: 8,
  },
  faqHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  faqQ: { flex: 1, fontFamily: FontFamily.bold, fontSize: 13, color: AppColors.textDark, marginRight: 8 },
  faqA: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: AppColors.textMedium,
    lineHeight: 18,
    marginTop: 10,
  },
});
