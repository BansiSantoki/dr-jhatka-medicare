import React, { useCallback, useEffect, useState } from 'react';
import {
  Animated,
  BackHandler,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { MaterialIcons } from '@expo/vector-icons';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { RootStackParamList } from '../navigation/types';
import { formatDdMmmYyyy } from '../utils/dateUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'Confirmation'>;

export const ConfirmationScreen: React.FC<Props> = ({ navigation, route }) => {
  const { booking } = route.params;
  const { setTabIndex } = useApp();
  const [scaleAnim] = useState(() => new Animated.Value(0.3));

  const goToHome = useCallback(() => {
    setTabIndex(0);
    navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
  }, [navigation, setTabIndex]);

  useEffect(() => {
    Animated.spring(scaleAnim, {
      toValue: 1,
      friction: 4,
      tension: 65,
      useNativeDriver: true,
    }).start();

    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      goToHome();
      return true;
    });
    return () => sub.remove();
  }, [goToHome, scaleAnim]);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}>
          {/* Animated Check Circle */}
          <Animated.View style={[styles.checkCircle, { transform: [{ scale: scaleAnim }] }]}>
            <MaterialIcons name="check" size={58} color="#FFFFFF" />
          </Animated.View>

          <Text style={styles.title}>Booking Confirmed!</Text>

          {/* Booking ID Card */}
          <View style={styles.idCard}>c
            <Text style={styles.idLabel}>Booking ID</Text>
            <Text style={styles.idValue}>{booking.id}</Text>
          </View>

          {/* Summary Card */}
          <View style={styles.summaryCard}>
            <View style={styles.serviceHeader}>
              <MaterialIcons name="medical-services" size={18} color={AppColors.primaryDark} />
              <Text style={styles.serviceTitle}>{booking.serviceName}</Text>
            </View>
            <View style={styles.divider} />

            <View style={styles.row}>
              <Text style={styles.rowLabel}>Scheduled Date</Text>
              <Text style={styles.rowValue}>{formatDdMmmYyyy(booking.scheduledDate)}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Scheduled Time</Text>
              <Text style={styles.rowValue}>{booking.scheduledTime}</Text>
            </View>
            <View style={styles.row}>
              <Text style={styles.rowLabel}>Patient Name</Text>
              <Text style={styles.rowValue}>{booking.patientName}</Text>
            </View>
            <View style={[styles.row, { marginBottom: 0 }]}>
              <Text style={styles.rowLabel}>Amount Paid</Text>
              <Text style={styles.amountValue}>₹{Math.round(booking.amountPaid)}</Text>
            </View>
          </View>
        </View>

        <View style={styles.actionsWrap}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() =>
              navigation.replace('Tracking', { booking, isFromConfirmation: true })
            }
            style={styles.trackBtn}
          >
            <Text style={styles.trackBtnText}>Track Your Booking</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={goToHome} style={styles.homeBtn}>
            <Text style={styles.homeBtnText}>Go To Home</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 20,
    justifyContent: 'space-between',
  },
  checkCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: AppColors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 28,
    ...createShadow('#006837', 0.25, 24, 10, 8),
  },
  title: {
    fontFamily: FontFamily.extraBold,
    fontSize: 24,
    color: AppColors.textDark,
    letterSpacing: -0.4,
    marginBottom: 14,
  },
  idCard: {
    backgroundColor: AppColors.mintBackground,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    paddingHorizontal: 20,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 24,
  },
  idLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: AppColors.textMedium,
  },
  idValue: {
    fontFamily: FontFamily.extraBold,
    fontSize: 22,
    color: AppColors.textDark,
    letterSpacing: 1.2,
    marginTop: 4,
  },
  summaryCard: {
    width: '100%',
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.border,
    padding: 16,
    marginBottom: 20,
  },
  serviceHeader: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  serviceTitle: {
    flex: 1,
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: AppColors.textDark,
    marginLeft: 8,
  },
  divider: {
    height: 1,
    backgroundColor: AppColors.border,
    marginVertical: 12,
  },
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 6,
  },
  rowLabel: {
    fontFamily: FontFamily.regular,
    fontSize: 12,
    color: AppColors.textMedium,
  },
  rowValue: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.textDark,
  },
  amountValue: {
    fontFamily: FontFamily.extraBold,
    fontSize: 13,
    color: AppColors.primaryDark,
  },
  actionsWrap: {
    marginTop: 12,
  },
  trackBtn: {
    height: 52,
    borderRadius: 26,
    backgroundColor: AppColors.primaryDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  trackBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: '#FFFFFF',
  },
  homeBtn: {
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  homeBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 15,
    color: AppColors.primaryDark,
  },
});
