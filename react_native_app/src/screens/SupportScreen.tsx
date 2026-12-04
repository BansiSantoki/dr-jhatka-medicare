import React, { useState } from 'react';
import { Image, Linking, ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppAssets } from '../constants/assets';
import { AppColors } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';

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

export const SupportScreen: React.FC<Props> = ({ navigation }) => {
  const { showToast } = useApp();
  const [expandedIdx, setExpandedIdx] = useState<number | null>(null);

  const contacts: Array<{
    icon: React.ComponentProps<typeof MaterialIcons>['name'];
    title: string;
    subtitle: string;
    onPress: () => void;
  }> = [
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
        <Text style={styles.appBarTitle}>Support & Help</Text>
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
