import React from 'react';
import {
  Image,
  Linking,
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppColors } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { BackendCenterItem, getCenterImageSource } from '../services/catalogApi';

interface CenterDetailModalProps {
  center: BackendCenterItem | null;
  visible: boolean;
  onClose: () => void;
  onSelectLocation?: (locationName: string) => void;
  onBookPhysio?: () => void;
}

function collectPhones(center: BackendCenterItem): string[] {
  const raw = [
    center.mobileNumber,
    center.whatsappNumber,
    ...(Array.isArray(center.numbers) ? center.numbers : []),
  ];
  const unique: string[] = [];
  for (const item of raw) {
    const trimmed = item?.trim();
    if (trimmed && !unique.includes(trimmed)) {
      unique.push(trimmed);
    }
  }
  return unique;
}

export const CenterDetailModal: React.FC<CenterDetailModalProps> = ({
  center,
  visible,
  onClose,
  onSelectLocation,
  onBookPhysio,
}) => {
  if (!center) return null;

  const phones = collectPhones(center);
  const primaryPhone = phones[0];
  const whatsappDigits = (center.whatsappNumber || primaryPhone || '')
    .replace(/\D/g, '')
    .slice(-10);

  const openCall = (num: string) => {
    const clean = num.replace(/[^\d+]/g, '');
    if (!clean) return;
    Linking.openURL(`tel:${clean}`).catch(() => {});
  };

  const openWhatsApp = () => {
    if (!whatsappDigits) return;
    const msg = encodeURIComponent(`Hi, I would like information about ${center.name} (${center.location}).`);
    Linking.openURL(`https://wa.me/91${whatsappDigits}?text=${msg}`).catch(() => {});
  };

  const openMap = () => {
    const url =
      center.googleMapPin?.trim() && /^https?:\/\//i.test(center.googleMapPin.trim())
        ? center.googleMapPin.trim()
        : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
            `${center.name}, ${center.location}`
          )}`;
    Linking.openURL(url).catch(() => {});
  };

  const treatments = Array.isArray(center.treatments) ? center.treatments.filter(Boolean) : [];
  const features = Array.isArray(center.features) ? center.features.filter(Boolean) : [];
  const equipment = Array.isArray(center.equipment) ? center.equipment.filter(Boolean) : [];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <TouchableOpacity style={{ flex: 1 }} activeOpacity={1} onPress={onClose} />
        <View style={styles.sheet}>
          <View style={styles.headerRow}>
            <Text style={styles.headerTitle} numberOfLines={1}>
              Service Center Details
            </Text>
            <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
              <MaterialIcons name="close" size={22} color={AppColors.textDark} />
            </TouchableOpacity>
          </View>

          <ScrollView showsVerticalScrollIndicator={false}>
            <View style={styles.heroWrap}>
              <Image
                source={getCenterImageSource(center)}
                style={styles.heroImg}
                resizeMode="cover"
              />
              {typeof center.rating === 'number' && center.rating > 0 && (
                <View style={styles.ratingBadge}>
                  <MaterialIcons name="star" size={14} color="#F59E0B" />
                  <Text style={styles.ratingText}>{center.rating.toFixed(1)}</Text>
                </View>
              )}
            </View>

            <Text style={styles.centerName}>{center.name}</Text>
            {center.subtitle ? <Text style={styles.centerSub}>{center.subtitle}</Text> : null}

            <View style={styles.metaRow}>
              <MaterialIcons name="location-on" size={16} color={AppColors.primaryEmerald} />
              <Text style={styles.metaText}>{center.location}</Text>
            </View>

            {Boolean(center.openTime || center.closeTime) && (
              <View style={styles.metaRow}>
                <MaterialIcons name="schedule" size={16} color={AppColors.primaryEmerald} />
                <Text style={styles.metaText}>
                  {center.openTime || '08:00 AM'} - {center.closeTime || '08:00 PM'}
                  {center.closedDays?.length ? ` (Closed: ${center.closedDays.join(', ')})` : ''}
                </Text>
              </View>
            )}

            <View style={styles.pillsWrap}>
              {center.homeVisitAvailable && (
                <View style={styles.infoPill}>
                  <MaterialIcons name="home" size={14} color={AppColors.primaryDark} />
                  <Text style={styles.infoPillText}>
                    Home Visit ({center.serviceRadius || 5} km)
                  </Text>
                </View>
              )}
              {center.sessionDuration ? (
                <View style={styles.infoPill}>
                  <MaterialIcons name="timer" size={14} color={AppColors.primaryDark} />
                  <Text style={styles.infoPillText}>{center.sessionDuration} min session</Text>
                </View>
              ) : null}
              {center.experience ? (
                <View style={styles.infoPill}>
                  <MaterialIcons name="verified" size={14} color={AppColors.primaryDark} />
                  <Text style={styles.infoPillText}>{center.experience}</Text>
                </View>
              ) : null}
            </View>

            {treatments.length > 0 && (
              <View style={styles.sectionBlock}>
                <Text style={styles.sectionLabel}>Treatments & Care</Text>
                <View style={styles.tagsWrap}>
                  {treatments.map((t) => (
                    <View key={t} style={styles.tagChip}>
                      <Text style={styles.tagChipText}>{t}</Text>
                    </View>
                  ))}
                </View>
              </View>
            )}

            {(features.length > 0 || equipment.length > 0) && (
              <View style={styles.sectionBlock}>
                <Text style={styles.sectionLabel}>Facilities & Equipment</Text>
                {[...features, ...equipment].map((feat) => (
                  <View key={feat} style={styles.featureRow}>
                    <MaterialIcons name="check-circle" size={15} color={AppColors.primaryDark} />
                    <Text style={styles.featureText}>{feat}</Text>
                  </View>
                ))}
              </View>
            )}

            {phones.length > 0 && (
              <View style={styles.sectionBlock}>
                <Text style={styles.sectionLabel}>Contact Numbers</Text>
                {phones.map((num) => (
                  <TouchableOpacity
                    key={num}
                    onPress={() => openCall(num)}
                    style={styles.phoneRow}
                  >
                    <MaterialIcons name="phone" size={16} color={AppColors.primaryDark} />
                    <Text style={styles.phoneText}>{num}</Text>
                    <Text style={styles.callNowTag}>Tap to Call</Text>
                  </TouchableOpacity>
                ))}
              </View>
            )}

            <View style={styles.quickActionRow}>
              {primaryPhone ? (
                <TouchableOpacity onPress={() => openCall(primaryPhone)} style={styles.outlineBtn}>
                  <MaterialIcons name="call" size={16} color={AppColors.primaryDark} />
                  <Text style={styles.outlineBtnText}>Call</Text>
                </TouchableOpacity>
              ) : null}
              {whatsappDigits ? (
                <TouchableOpacity onPress={openWhatsApp} style={styles.outlineBtn}>
                  <MaterialIcons name="chat" size={16} color={AppColors.primaryDark} />
                  <Text style={styles.outlineBtnText}>WhatsApp</Text>
                </TouchableOpacity>
              ) : null}
              <TouchableOpacity onPress={openMap} style={styles.outlineBtn}>
                <MaterialIcons name="directions" size={16} color={AppColors.primaryDark} />
                <Text style={styles.outlineBtnText}>Map</Text>
              </TouchableOpacity>
            </View>

            <View style={styles.footerBtns}>
              {onSelectLocation && (
                <TouchableOpacity
                  onPress={() => {
                    onSelectLocation(center.location || center.name);
                    onClose();
                  }}
                  style={styles.secondaryCta}
                >
                  <Text style={styles.secondaryCtaText}>Select Area</Text>
                </TouchableOpacity>
              )}
              {onBookPhysio && (
                <TouchableOpacity
                  onPress={() => {
                    onClose();
                    onBookPhysio();
                  }}
                  style={styles.primaryCta}
                >
                  <Text style={styles.primaryCtaText}>Book Home Care</Text>
                </TouchableOpacity>
              )}
            </View>
          </ScrollView>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.48)', justifyContent: 'flex-end' },
  sheet: {
    maxHeight: '88%',
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    paddingBottom: 24,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  headerTitle: { fontFamily: FontFamily.extraBold, fontSize: 17, color: AppColors.textDark },
  closeBtn: { padding: 4 },
  heroWrap: { position: 'relative', borderRadius: 16, overflow: 'hidden', marginBottom: 12 },
  heroImg: { width: '100%', height: 150, backgroundColor: AppColors.mintBackground },
  ratingBadge: {
    position: 'absolute',
    top: 10,
    right: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 14,
    paddingHorizontal: 9,
    paddingVertical: 4,
  },
  ratingText: { fontFamily: FontFamily.bold, fontSize: 12, color: AppColors.textDark },
  centerName: { fontFamily: FontFamily.extraBold, fontSize: 18, color: AppColors.textDark },
  centerSub: {
    fontFamily: FontFamily.medium,
    fontSize: 13,
    color: AppColors.textMedium,
    marginTop: 2,
  },
  metaRow: { flexDirection: 'row', alignItems: 'flex-start', gap: 6, marginTop: 8 },
  metaText: { flex: 1, fontFamily: FontFamily.regular, fontSize: 12.5, color: AppColors.textDark },
  pillsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 12 },
  infoPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    backgroundColor: AppColors.mintBackground,
    borderRadius: 10,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  infoPillText: { fontFamily: FontFamily.bold, fontSize: 11.5, color: AppColors.primaryDark },
  sectionBlock: { marginTop: 14 },
  sectionLabel: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: AppColors.textDark,
    marginBottom: 7,
  },
  tagsWrap: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  tagChip: {
    backgroundColor: '#F1F5F9',
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  tagChipText: { fontFamily: FontFamily.semiBold, fontSize: 11.5, color: AppColors.textDark },
  featureRow: { flexDirection: 'row', alignItems: 'center', gap: 7, marginBottom: 4 },
  featureText: { flex: 1, fontFamily: FontFamily.regular, fontSize: 12.5, color: AppColors.textDark },
  phoneRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.mintBackground,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    marginBottom: 6,
    gap: 8,
  },
  phoneText: { flex: 1, fontFamily: FontFamily.bold, fontSize: 13, color: AppColors.textDark },
  callNowTag: { fontFamily: FontFamily.bold, fontSize: 11, color: AppColors.primaryDark },
  quickActionRow: { flexDirection: 'row', gap: 8, marginTop: 14 },
  outlineBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.primaryDark,
    paddingVertical: 10,
  },
  outlineBtnText: { fontFamily: FontFamily.bold, fontSize: 12, color: AppColors.primaryDark },
  footerBtns: { flexDirection: 'row', gap: 10, marginTop: 12 },
  secondaryCta: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: '#E9F7EF',
    paddingVertical: 13,
  },
  secondaryCtaText: { fontFamily: FontFamily.bold, fontSize: 13, color: AppColors.primaryDark },
  primaryCta: {
    flex: 1.4,
    alignItems: 'center',
    justifyContent: 'center',
    borderRadius: 12,
    backgroundColor: AppColors.primaryDark,
    paddingVertical: 13,
  },
  primaryCtaText: { fontFamily: FontFamily.bold, fontSize: 13.5, color: '#FFFFFF' },
});
