import React, { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  BackHandler,
  Image,
  KeyboardAvoidingView,
  Linking,
  Modal,
  Platform,
  RefreshControl,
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
import * as ImagePicker from 'expo-image-picker';
import { AppAssets } from '../constants/assets';
import { AppColors, createShadow } from '../constants/colors';
import { FontFamily } from '../constants/typography';
import { useApp } from '../context/AppContext';
import { useRazorpayCheckout } from '../hooks/useRazorpayCheckout';
import { RootStackParamList } from '../navigation/types';
import { bookingsApi, sumSuccessfulBookingPayments } from '../services/bookingsApi';
import { formatDdMmmYyyy } from '../utils/dateUtils';
import { resolveProfilePhone10 } from '../utils/profileUtils';

type Props = NativeStackScreenProps<RootStackParamList, 'Tracking'>;

function formatTimeOrDate(iso?: string, fallback?: string): string {
  if (!iso) return fallback || 'Scheduled';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' });
}

function getSessionStatusStyle(status: string): { bg: string; fg: string } {
  const s = (status || '').toLowerCase();
  if (s === 'completed') return { bg: '#DCFCE7', fg: '#15803D' };
  if (s === 'started') return { bg: '#DBEAFE', fg: '#1D4ED8' };
  if (s === 'cancelled' || s === 'no show') return { bg: '#FEE2E2', fg: '#B91C1C' };
  return { bg: AppColors.mintIconBg, fg: AppColors.primaryDark };
}

export const TrackingScreen: React.FC<Props> = ({ navigation, route }) => {
  const { booking: initialBooking, isFromConfirmation = false } = route.params;
  const {
    user,
    healthCard,
    setTabIndex,
    updateBookingStatus,
    markBookingPaid,
    refreshBookings,
    showToast,
  } = useApp();
  const { startRazorpayCheckout } = useRazorpayCheckout();
  const [booking, setBooking] = useState(initialBooking);
  const [refreshing, setRefreshing] = useState(false);
  const [payingDue, setPayingDue] = useState(false);
  const [lookupId, setLookupId] = useState('');
  const [lookupLoading, setLookupLoading] = useState(false);

  const [cancelModalVisible, setCancelModalVisible] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [refundMethod, setRefundMethod] = useState<'UPI' | 'Bank Transfer' | 'Original Mode'>('UPI');
  const [refundDetails, setRefundDetails] = useState('');
  const [cancelScreenshot, setCancelScreenshot] = useState<{
    uri: string;
    name: string;
    mimeType: string;
  } | null>(null);
  const [cancelError, setCancelError] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const fetchLiveTracking = useCallback(
    async (targetBookingId: string, showFeedback = false) => {
      try {
        const [live, paymentRecords] = await Promise.all([
          bookingsApi.trackBooking(targetBookingId),
          bookingsApi.getPaymentHistory(targetBookingId).catch(() => null),
        ]);
        if (!live) {
          if (showFeedback) {
            showToast(`No booking found for ID: ${targetBookingId}`, {
              backgroundColor: AppColors.error,
            });
          }
          return false;
        }
        const matchingPayments = paymentRecords?.filter(
          (payment) => payment.bookingId === live.bookingId
        );
        const paidAmount =
          matchingPayments && matchingPayments.length > 0
            ? sumSuccessfulBookingPayments(matchingPayments, live.bookingId)
            : live.paidAmount;
        const totalAmount = live.totalAmount ?? initialBooking.totalAmount;
        const resolvedPaidAmount = paidAmount ?? initialBooking.amountPaid;
        const balanceDue =
          (matchingPayments && matchingPayments.length > 0) || live.balanceDue === undefined
            ? totalAmount !== undefined
              ? Math.max(0, totalAmount - resolvedPaidAmount)
              : initialBooking.balanceDue
            : live.balanceDue;
        const paymentStatus =
          totalAmount !== undefined && resolvedPaidAmount >= totalAmount
            ? 'Paid'
            : resolvedPaidAmount > 0
            ? 'Partial'
            : live.paymentStatus;
        setBooking((prev) => ({
          ...prev,
          id: live.bookingId || prev.id,
          patientName: live.patientName || prev.patientName,
          patientPhone: live.phone || prev.patientPhone,
          serviceName: live.service || prev.serviceName,
          packageTitle: live.category || prev.packageTitle,
          scheduledDate: live.appointmentDate || prev.scheduledDate,
          scheduledTime: live.appointmentTime || prev.scheduledTime,
          address: live.address || prev.address,
          totalAmount: totalAmount ?? prev.totalAmount,
          amountPaid: resolvedPaidAmount,
          balanceDue: balanceDue ?? prev.balanceDue,
          paymentStatus: paymentStatus || prev.paymentStatus,
          patientCondition: live.patientCondition ?? prev.patientCondition,
          notes: live.notes ?? prev.notes,
          status: live.status || prev.status,
          partnerName: live.assignedStaff || prev.partnerName,
          partnerPhone: live.assignedStaffPhone || prev.partnerPhone,
          partnerRole: live.assignedStaffRole || prev.partnerRole,
          bookingDate: live.createdAt || prev.bookingDate,
          treatmentPlan: live.treatmentPlan ?? prev.treatmentPlan,
          sessions: live.sessions ?? prev.sessions,
          activityLogs: live.activityLogs ?? prev.activityLogs,
        }));
        if (live.status && live.status !== initialBooking.status && targetBookingId === initialBooking.id) {
          updateBookingStatus(initialBooking.id, live.status);
        }
        return true;
      } catch {
        return false;
      }
    },
    [
      initialBooking.amountPaid,
      initialBooking.balanceDue,
      initialBooking.id,
      initialBooking.status,
      initialBooking.totalAmount,
      showToast,
      updateBookingStatus,
    ]
  );

  useEffect(() => {
    fetchLiveTracking(initialBooking.id);
  }, [fetchLiveTracking, initialBooking.id]);

  const onRefresh = useCallback(async () => {
    setRefreshing(true);
    await fetchLiveTracking(booking.id);
    setRefreshing(false);
  }, [booking.id, fetchLiveTracking]);

  const handleLookupBooking = async () => {
    const clean = lookupId.trim().toUpperCase();
    if (!clean) {
      showToast('Enter a Booking ID (e.g. DJM-1234)', { backgroundColor: AppColors.error });
      return;
    }
    setLookupLoading(true);
    const ok = await fetchLiveTracking(clean, true);
    setLookupLoading(false);
    if (ok) {
      setLookupId('');
      showToast(`Loaded live tracking for ${clean}`, { backgroundColor: AppColors.primary });
    }
  };

  const handleCallPartner = async () => {
    const rawPhone = booking.partnerPhone.trim();
    if (!rawPhone) {
      showToast('Staff contact will be available after assignment.', {
        backgroundColor: AppColors.error,
      });
      return;
    }
    const digits = rawPhone.replace(/\D/g, '').slice(-10);
    const dialUrl = digits.length === 10 ? `tel:+91${digits}` : `tel:${rawPhone}`;
    try {
      await Linking.openURL(dialUrl);
    } catch {
      showToast(`Call ${booking.partnerName}: ${rawPhone}`, { backgroundColor: AppColors.primary });
    }
  };

  const openCancelModal = () => {
    setCancelError('');
    if (!refundDetails.trim()) {
      const phone10 = resolveProfilePhone10(user, healthCard);
      if (phone10) {
        setRefundDetails(phone10);
      }
    }
    setCancelModalVisible(true);
  };

  const handlePickCancelScreenshot = async (source: 'camera' | 'gallery') => {
    try {
      if (source === 'camera') {
        const perm = await ImagePicker.requestCameraPermissionsAsync();
        if (!perm.granted) {
          setCancelError('Camera permission is required to capture screenshot.');
          return;
        }
        const res = await ImagePicker.launchCameraAsync({
          mediaTypes: ['images'],
          quality: 0.85,
        });
        if (!res.canceled && res.assets[0]) {
          const asset = res.assets[0];
          setCancelScreenshot({
            uri: asset.uri,
            name: asset.fileName || `cancel_${Date.now()}.jpg`,
            mimeType: asset.mimeType || 'image/jpeg',
          });
          setCancelError('');
        }
      } else {
        const perm = await ImagePicker.requestMediaLibraryPermissionsAsync();
        if (!perm.granted) {
          setCancelError('Gallery permission is required to pick screenshot.');
          return;
        }
        const res = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          quality: 0.85,
        });
        if (!res.canceled && res.assets[0]) {
          const asset = res.assets[0];
          setCancelScreenshot({
            uri: asset.uri,
            name: asset.fileName || `cancel_${Date.now()}.jpg`,
            mimeType: asset.mimeType || 'image/jpeg',
          });
          setCancelError('');
        }
      }
    } catch {
      setCancelError('Unable to select screenshot image.');
    }
  };

  const handleSubmitCancel = async () => {
    if (!cancelReason.trim()) {
      setCancelError('Please enter a reason for cancellation.');
      return;
    }
    if (!refundDetails.trim()) {
      setCancelError(
        refundMethod === 'UPI'
          ? 'Please enter your UPI ID or registered phone number for refund.'
          : 'Please enter your refund account / reference details.'
      );
      return;
    }
    if (!cancelScreenshot) {
      setCancelError('Please attach a payment/booking screenshot (required by server).');
      return;
    }

    setCancelError('');
    setCancelling(true);
    try {
      const res = await bookingsApi.cancelBooking({
        bookingId: booking.id,
        reason: cancelReason.trim(),
        refundMethod,
        refundDetails: refundDetails.trim(),
        screenshot: cancelScreenshot,
      });
      if (res?.success === false) {
        throw new Error(res.message || res.error || 'Unable to submit cancellation request.');
      }
      setCancelModalVisible(false);
      setCancelReason('');
      setRefundDetails('');
      setCancelScreenshot(null);
      updateBookingStatus(booking.id, 'Cancellation Requested');
      setBooking((prev) => ({ ...prev, status: 'Cancellation Requested' }));
      void refreshBookings();
      showToast(res?.message || 'Cancellation request submitted successfully!', {
        backgroundColor: AppColors.primary,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Cancellation failed.';
      setCancelError(msg);
      showToast(msg, { backgroundColor: AppColors.error });
    } finally {
      setCancelling(false);
    }
  };

  const handleBack = useCallback(() => {
    if (isFromConfirmation) {
      setTabIndex(0);
      navigation.reset({ index: 0, routes: [{ name: 'MainTabs' }] });
    } else {
      navigation.goBack();
    }
  }, [isFromConfirmation, navigation, setTabIndex]);

  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      handleBack();
      return true;
    });
    return () => sub.remove();
  }, [handleBack]);

  const isCancelled = (booking.status || '').toLowerCase().includes('cancel');

  const getStepIndex = () => {
    if (isCancelled) return 0;
    if (booking.status === 'Booking Confirmed' || booking.status === 'New') return 0;
    if (booking.status === 'Partner Assigned') return 1;
    if (booking.status === 'On the Way') return 2;
    if (booking.status === 'Completed') return 3;
    return 0;
  };

  const activeStep = getStepIndex();

  const timelineSteps = [
    {
      title: isCancelled ? 'Booking Cancelled' : 'Booking Confirmed',
      time: formatTimeOrDate(booking.bookingDate, 'Received'),
      desc: isCancelled
        ? 'This booking has been cancelled'
        : 'Appointment verified by Dr Jhatka Medicare',
    },
    {
      title: 'Partner Assigned',
      time: booking.scheduledTime || 'Scheduled',
      desc: booking.partnerName
        ? `${booking.partnerName} assigned to your visit`
        : 'Specialist assignment in progress',
    },
    {
      title: 'On the Way',
      time: formatDdMmmYyyy(booking.scheduledDate),
      desc: 'Specialist is en-route with medical kit',
    },
    {
      title: 'Completed',
      time: activeStep >= 3 ? 'Done' : 'Pending',
      desc: 'Care session finished & prescription updated',
    },
  ];

  const sessions = booking.sessions ?? [];
  const plan = booking.treatmentPlan;
  const completedCount =
    plan?.completedSessions ?? sessions.filter((s) => s.status === 'Completed').length;
  const totalSessionsCount = plan?.totalSessions ?? sessions.length;
  const totalAmount = booking.totalAmount ?? booking.amountPaid ?? 0;
  const paidAmount = Math.min(totalAmount, Math.max(0, booking.amountPaid));
  const remainingDue =
    booking.balanceDue !== undefined
      ? Math.max(0, booking.balanceDue)
      : Math.max(0, totalAmount - paidAmount);

  const handlePayRemainingDue = async () => {
    if (payingDue || remainingDue <= 0) return;
    setPayingDue(true);
    try {
      const rzp = await startRazorpayCheckout({
        bookingId: booking.id,
        amount: remainingDue,
        patientName: booking.patientName || user.name || 'Patient',
        patientPhone:
          booking.patientPhone?.replace(/\D/g, '').slice(-10) ||
          resolveProfilePhone10(user, healthCard),
        patientEmail: user.email,
        description: `Balance Payment - ${booking.serviceName} (${booking.id})`,
      });

      if (!rzp.success) {
        showToast(rzp.error || 'Payment was not completed.', {
          backgroundColor: AppColors.error,
        });
        return;
      }

      const newPaid = paidAmount + remainingDue;
      markBookingPaid(booking.id, newPaid, 'UPI', { syncPaymentRecord: true });
      setBooking((prev) => ({
        ...prev,
        amountPaid: newPaid,
        balanceDue: 0,
        paymentStatus: 'Paid',
        paymentMethod: 'Razorpay',
      }));
      await Promise.all([fetchLiveTracking(booking.id), refreshBookings()]);
      showToast(`₹${Math.round(remainingDue)} payment recorded successfully!`, {
        backgroundColor: AppColors.primaryDark,
      });
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Unable to complete payment.', {
        backgroundColor: AppColors.error,
      });
    } finally {
      setPayingDue(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.appBar}>
        <TouchableOpacity onPress={handleBack} style={styles.backBtn}>
          <MaterialIcons name="arrow-back" size={24} color={AppColors.textDark} />
        </TouchableOpacity>
        <Text style={styles.appBarTitle}>Track Booking</Text>
        <TouchableOpacity onPress={onRefresh} style={styles.refreshBtn}>
          <MaterialIcons name="refresh" size={22} color={AppColors.primaryDark} />
        </TouchableOpacity>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.scrollPad}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            colors={[AppColors.primaryDark]}
            tintColor={AppColors.primaryDark}
          />
        }
      >
        {/* Booking Lookup Search Bar */}
        <View style={styles.lookupBar}>
          <MaterialIcons name="search" size={20} color={AppColors.textMedium} />
          <TextInput
            value={lookupId}
            onChangeText={setLookupId}
            placeholder="Track another Booking ID (e.g. DJM-001)"
            placeholderTextColor={AppColors.textLight}
            autoCapitalize="characters"
            returnKeyType="search"
            onSubmitEditing={handleLookupBooking}
            style={styles.lookupInput}
          />
          <TouchableOpacity
            onPress={handleLookupBooking}
            disabled={lookupLoading}
            style={styles.lookupBtn}
          >
            {lookupLoading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.lookupBtnText}>Track</Text>
            )}
          </TouchableOpacity>
        </View>

        {/* Booking Header Card */}
        <View style={styles.headerCard}>
          <View style={styles.verifiedCircle}>
            <MaterialIcons
              name={isCancelled ? 'cancel' : 'verified'}
              size={22}
              color={isCancelled ? AppColors.error : AppColors.primaryDark}
            />
          </View>
          <View style={{ flex: 1, marginHorizontal: 12 }}>
            <Text style={styles.serviceName}>{booking.serviceName}</Text>
            <Text style={styles.bookingId}>Booking ID: {booking.id}</Text>
            <Text style={styles.schedSub}>
              {formatDdMmmYyyy(booking.scheduledDate)} • {booking.scheduledTime || 'Flexible Slot'}
            </Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              isCancelled && { backgroundColor: AppColors.error },
            ]}
          >
            <Text style={styles.statusBadgeText}>
              {timelineSteps[activeStep].title}
            </Text>
          </View>
        </View>

        {/* Payment & Visit Summary Strip */}
        <View style={styles.summaryCard}>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Visit Address</Text>
            <Text style={styles.summaryVal} numberOfLines={2}>
              {booking.address || booking.city || 'Lucknow'}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Total</Text>
            <Text style={styles.summaryVal}>₹{Math.round(totalAmount)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Paid</Text>
            <Text style={styles.summaryVal}>₹{Math.round(paidAmount)}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Due</Text>
            <Text style={[styles.summaryVal, remainingDue > 0 && { color: '#D97706' }]}>
              ₹{Math.round(remainingDue)}
            </Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={styles.summaryLabel}>Payment Status</Text>
            <Text
              style={[
                styles.summaryVal,
                {
                  color:
                    booking.paymentStatus === 'Paid'
                      ? AppColors.success
                      : '#D97706',
                },
              ]}
            >
              {booking.paymentStatus || booking.paymentMethod || 'Pending'}
            </Text>
          </View>
          {remainingDue > 0 && !isCancelled && (
            <TouchableOpacity
              activeOpacity={0.85}
              disabled={payingDue}
              onPress={() => void handlePayRemainingDue()}
              style={styles.payDueBtn}
            >
              {payingDue ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <MaterialIcons name="payment" size={16} color="#FFFFFF" />
                  <Text style={styles.payDueBtnText}>
                    Pay Due Balance • ₹{Math.round(remainingDue)}
                  </Text>
                </>
              )}
            </TouchableOpacity>
          )}
        </View>

        <View style={{ height: 18 }} />

        {/* Vertical Timeline */}
        {timelineSteps.map((item, idx) => {
          const isCompleted = !isCancelled && idx <= activeStep;
          const isCurrent = idx === activeStep;
          const isLast = idx === timelineSteps.length - 1;
          return (
            <View key={item.title} style={styles.timelineRow}>
              <View style={styles.nodeCol}>
                <View
                  style={[
                    styles.nodeCircle,
                    isCancelled && idx === 0
                      ? { backgroundColor: AppColors.error, borderColor: AppColors.error }
                      : isCompleted
                      ? styles.nodeCompleted
                      : styles.nodePending,
                  ]}
                >
                  {(isCompleted || (isCancelled && idx === 0)) && (
                    <MaterialIcons
                      name={isCancelled && idx === 0 ? 'close' : 'check'}
                      size={14}
                      color="#FFFFFF"
                    />
                  )}
                </View>
                {!isLast && (
                  <View
                    style={[
                      styles.nodeLine,
                      {
                        backgroundColor:
                          !isCancelled && idx < activeStep
                            ? AppColors.primaryDark
                            : AppColors.border,
                      },
                    ]}
                  />
                )}
              </View>

              <View style={styles.stepContent}>
                <View style={styles.stepTitleRow}>
                  <Text
                    style={[
                      styles.stepTitle,
                      {
                        fontFamily:
                          isCurrent || isCompleted ? FontFamily.bold : FontFamily.medium,
                        color: isCancelled && idx === 0
                          ? AppColors.error
                          : isCompleted
                          ? AppColors.textDark
                          : AppColors.textLight,
                      },
                    ]}
                    numberOfLines={1}
                  >
                    {item.title}
                  </Text>
                  <Text
                    style={[
                      styles.stepTime,
                      {
                        color: isCompleted ? AppColors.primaryDark : AppColors.textLight,
                      },
                    ]}
                  >
                    {item.time}
                  </Text>
                </View>
                <Text
                  style={[
                    styles.stepDesc,
                    { color: isCompleted ? AppColors.textMedium : AppColors.textLight },
                  ]}
                >
                  {item.desc}
                </Text>
              </View>
            </View>
          );
        })}

        {/* Physiotherapy Session Tracking Card (live TherapySession[]) */}
        {sessions.length > 0 && (
          <View style={styles.sessionsCard}>
            <View style={styles.sessionsHeader}>
              <View style={{ flex: 1 }}>
                <Text style={styles.sessionsTitle}>Physiotherapy Session Tracking</Text>
                <Text style={styles.sessionsSub}>
                  {completedCount} of {totalSessionsCount} sessions completed
                </Text>
              </View>
              <View style={styles.sessionsBadge}>
                <Text style={styles.sessionsBadgeText}>
                  {plan?.status || 'Active'}
                </Text>
              </View>
            </View>

            <View style={styles.progressBarBg}>
              <View
                style={[
                  styles.progressBarFill,
                  {
                    width: `${totalSessionsCount > 0 ? Math.min(100, (completedCount / totalSessionsCount) * 100) : 0}%`,
                  },
                ]}
              />
            </View>

            {sessions.map((sess) => {
              const pill = getSessionStatusStyle(sess.status);
              return (
                <View key={sess._id || `sess_${sess.sessionNumber}`} style={styles.sessionRow}>
                  <View style={styles.sessionNumCircle}>
                    <Text style={styles.sessionNumText}>{sess.sessionNumber}</Text>
                  </View>
                  <View style={{ flex: 1, marginLeft: 10 }}>
                    <Text style={styles.sessionRowTitle}>Session {sess.sessionNumber}</Text>
                    <Text style={styles.sessionRowDate}>
                      {sess.scheduledDate && sess.scheduledDate !== 'TBD'
                        ? formatDdMmmYyyy(sess.scheduledDate)
                        : 'Date TBD'}{' '}
                      • {sess.scheduledTime || 'TBD'}
                    </Text>
                    {(sess.therapistNotes || sess.notes) ? (
                      <Text style={styles.sessionNote} numberOfLines={2}>
                        {sess.therapistNotes || sess.notes}
                      </Text>
                    ) : null}
                  </View>
                  <View style={[styles.sessionPill, { backgroundColor: pill.bg }]}>
                    <Text style={[styles.sessionPillText, { color: pill.fg }]}>
                      {sess.status || 'Scheduled'}
                    </Text>
                  </View>
                </View>
              );
            })}
          </View>
        )}

        {/* Activity Logs if provided */}
        {booking.activityLogs && booking.activityLogs.length > 0 && (
          <View style={styles.sessionsCard}>
            <Text style={[styles.sessionsTitle, { marginBottom: 8 }]}>Live Activity Updates</Text>
            {booking.activityLogs.map((log, i) => (
              <View key={`log_${i}`} style={styles.logRow}>
                <MaterialIcons name="fiber-manual-record" size={10} color={AppColors.primaryDark} />
                <View style={{ flex: 1, marginLeft: 8 }}>
                  <Text style={styles.logAction}>{log.action}</Text>
                  {(log.details || log.notes) ? (
                    <Text style={styles.logDetails}>{log.details || log.notes}</Text>
                  ) : null}
                </View>
              </View>
            ))}
          </View>
        )}

        <View style={{ height: 12 }} />

        {/* Map Card with Partner Overlay */}
        <View style={styles.mapCard}>
          <Image source={AppAssets.mapTracking} style={styles.mapImage} resizeMode="cover" />
          <View style={styles.partnerOverlay}>
            <Image source={AppAssets.partnerAvatar} style={styles.partnerAvatar} resizeMode="cover" />
            <View style={{ flex: 1, marginHorizontal: 10 }}>
              <Text style={styles.partnerName}>{booking.partnerName}</Text>
              <Text style={styles.partnerRole}>{booking.partnerRole}</Text>
            </View>
            <TouchableOpacity
              activeOpacity={0.8}
              disabled={!booking.partnerPhone.trim()}
              onPress={handleCallPartner}
              style={styles.callBtn}
            >
              <MaterialIcons name="phone" size={18} color={AppColors.primaryDark} />
            </TouchableOpacity>
          </View>
        </View>

        {!isCancelled && booking.status !== 'Completed' && (
          <TouchableOpacity
            onPress={openCancelModal}
            style={styles.cancelOutlineBtn}
          >
            <MaterialIcons name="cancel-schedule-send" size={18} color={AppColors.error} />
            <Text style={styles.cancelOutlineText}>Request Cancellation</Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* Cancel Request Modal */}
      <Modal
        visible={cancelModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setCancelModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <View style={styles.modalCard}>
            <ScrollView showsVerticalScrollIndicator={false} keyboardShouldPersistTaps="handled">
              <Text style={styles.modalTitle}>Cancel Booking {booking.id}</Text>
              <Text style={styles.modalSub}>
                Provide cancellation reason, refund details, and payment/booking screenshot.
              </Text>

              <View style={styles.cancelChipsWrap}>
                {['Schedule Changed', 'Booked by Mistake', 'Found Alternative'].map((preset) => (
                  <TouchableOpacity
                    key={preset}
                    onPress={() => setCancelReason(preset)}
                    style={[
                      styles.cancelPresetChip,
                      cancelReason === preset && styles.cancelPresetChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.cancelPresetText,
                        cancelReason === preset && { color: '#FFFFFF' },
                      ]}
                    >
                      {preset}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TextInput
                value={cancelReason}
                onChangeText={setCancelReason}
                placeholder="Reason for cancellation..."
                placeholderTextColor={AppColors.textLight}
                multiline
                numberOfLines={2}
                style={styles.modalInput}
              />

              <Text style={styles.modalFieldLabel}>Refund Method</Text>
              <View style={styles.refundMethodRow}>
                {(['UPI', 'Bank Transfer', 'Original Mode'] as const).map((method) => (
                  <TouchableOpacity
                    key={method}
                    onPress={() => setRefundMethod(method)}
                    style={[
                      styles.refundMethodChip,
                      refundMethod === method && styles.refundMethodChipActive,
                    ]}
                  >
                    <Text
                      style={[
                        styles.refundMethodText,
                        refundMethod === method && { color: '#FFFFFF' },
                      ]}
                    >
                      {method}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <TextInput
                value={refundDetails}
                onChangeText={setRefundDetails}
                placeholder={
                  refundMethod === 'UPI'
                    ? 'UPI ID / GPay / PhonePe Number'
                    : refundMethod === 'Bank Transfer'
                    ? 'Account Number & IFSC Code'
                    : 'Payment Reference / Notes'
                }
                placeholderTextColor={AppColors.textLight}
                style={styles.modalSingleInput}
              />

              <Text style={styles.modalFieldLabel}>Payment / Booking Screenshot *</Text>
              <View style={styles.screenshotPickerRow}>
                <TouchableOpacity
                  onPress={() => void handlePickCancelScreenshot('gallery')}
                  style={styles.screenshotPickBtn}
                >
                  <MaterialIcons name="photo-library" size={16} color={AppColors.primaryDark} />
                  <Text style={styles.screenshotPickText}>Pick Gallery</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => void handlePickCancelScreenshot('camera')}
                  style={styles.screenshotPickBtn}
                >
                  <MaterialIcons name="photo-camera" size={16} color={AppColors.primaryDark} />
                  <Text style={styles.screenshotPickText}>Take Photo</Text>
                </TouchableOpacity>
              </View>

              {cancelScreenshot ? (
                <View style={styles.screenshotPreviewRow}>
                  <Image
                    source={{ uri: cancelScreenshot.uri }}
                    style={styles.screenshotThumb}
                  />
                  <Text style={styles.screenshotName} numberOfLines={1}>
                    {cancelScreenshot.name}
                  </Text>
                  <TouchableOpacity onPress={() => setCancelScreenshot(null)}>
                    <MaterialIcons name="close" size={18} color={AppColors.error} />
                  </TouchableOpacity>
                </View>
              ) : null}

              {cancelError ? <Text style={styles.cancelErrorText}>{cancelError}</Text> : null}

              <View style={styles.modalActions}>
                <TouchableOpacity
                  disabled={cancelling}
                  onPress={() => setCancelModalVisible(false)}
                  style={styles.modalCancelBtn}
                >
                  <Text style={styles.modalCancelText}>Keep Booking</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  onPress={() => void handleSubmitCancel()}
                  disabled={cancelling}
                  style={[styles.modalConfirmBtn, cancelling && { opacity: 0.7 }]}
                >
                  {cancelling ? (
                    <ActivityIndicator size="small" color="#FFFFFF" />
                  ) : (
                    <Text style={styles.modalConfirmText}>Submit Cancel</Text>
                  )}
                </TouchableOpacity>
              </View>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  appBar: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    height: 54,
  },
  backBtn: {
    marginRight: 14,
    padding: 4,
  },
  appBarTitle: {
    flex: 1,
    fontFamily: FontFamily.bold,
    fontSize: 18,
    color: AppColors.textDark,
  },
  refreshBtn: {
    padding: 6,
    borderRadius: 18,
    backgroundColor: AppColors.mintBackground,
  },
  scrollPad: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    paddingBottom: 32,
  },
  lookupBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: AppColors.background,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: AppColors.border,
    paddingLeft: 12,
    paddingRight: 4,
    paddingVertical: 4,
    marginBottom: 14,
  },
  lookupInput: {
    flex: 1,
    fontFamily: FontFamily.medium,
    fontSize: 12.5,
    color: AppColors.textDark,
    marginLeft: 8,
    paddingVertical: 6,
  },
  lookupBtn: {
    backgroundColor: AppColors.primaryDark,
    borderRadius: 9,
    paddingHorizontal: 14,
    paddingVertical: 7,
  },
  lookupBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: '#FFFFFF',
  },
  headerCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 14,
    backgroundColor: AppColors.mintBackground,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
  },
  verifiedCircle: {
    padding: 10,
    borderRadius: 22,
    backgroundColor: '#FFFFFF',
  },
  serviceName: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: AppColors.textDark,
  },
  bookingId: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.textMedium,
    marginTop: 2,
  },
  schedSub: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: AppColors.textLight,
    marginTop: 2,
  },
  statusBadge: {
    backgroundColor: AppColors.primaryDark,
    borderRadius: 12,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  statusBadgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    color: '#FFFFFF',
  },
  summaryCard: {
    marginTop: 12,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: AppColors.border,
    backgroundColor: '#FFFFFF',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 6,
  },
  summaryLabel: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: AppColors.textMedium,
    marginRight: 10,
  },
  summaryVal: {
    flex: 1,
    textAlign: 'right',
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.textDark,
  },
  payDueBtn: {
    marginTop: 8,
    backgroundColor: AppColors.primaryEmerald,
    borderRadius: 10,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  payDueBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 12.5,
    color: '#FFFFFF',
    marginLeft: 6,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  nodeCol: {
    alignItems: 'center',
    marginRight: 14,
  },
  nodeCircle: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  nodeCompleted: {
    backgroundColor: AppColors.primaryDark,
    borderColor: AppColors.primaryDark,
  },
  nodePending: {
    backgroundColor: '#FFFFFF',
    borderColor: AppColors.border,
  },
  nodeLine: {
    width: 2.5,
    height: 44,
  },
  stepContent: {
    flex: 1,
    paddingTop: 1,
    paddingBottom: 18,
  },
  stepTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  stepTitle: {
    flex: 1,
    fontSize: 14,
    marginRight: 8,
  },
  stepTime: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
  },
  stepDesc: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    marginTop: 2,
  },
  sessionsCard: {
    marginTop: 12,
    padding: 14,
    borderRadius: 16,
    backgroundColor: '#FFFFFF',
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    ...createShadow('#000000', 0.04, 8, 2, 2),
  },
  sessionsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 10,
  },
  sessionsTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 14,
    color: AppColors.textDark,
  },
  sessionsSub: {
    fontFamily: FontFamily.medium,
    fontSize: 11.5,
    color: AppColors.primaryDark,
    marginTop: 2,
  },
  sessionsBadge: {
    backgroundColor: AppColors.mintIconBg,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 4,
  },
  sessionsBadgeText: {
    fontFamily: FontFamily.bold,
    fontSize: 11,
    color: AppColors.primaryDark,
  },
  progressBarBg: {
    height: 6,
    borderRadius: 4,
    backgroundColor: AppColors.border,
    overflow: 'hidden',
    marginBottom: 12,
  },
  progressBarFill: {
    height: '100%',
    backgroundColor: AppColors.primaryDark,
  },
  sessionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    borderTopWidth: 1,
    borderTopColor: AppColors.divider,
  },
  sessionNumCircle: {
    width: 28,
    height: 28,
    borderRadius: 14,
    backgroundColor: AppColors.mintBackground,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sessionNumText: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: AppColors.primaryDark,
  },
  sessionRowTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 12.5,
    color: AppColors.textDark,
  },
  sessionRowDate: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: AppColors.textMedium,
    marginTop: 1,
  },
  sessionNote: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: AppColors.textLight,
    marginTop: 2,
  },
  sessionPill: {
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    marginLeft: 8,
  },
  sessionPillText: {
    fontFamily: FontFamily.bold,
    fontSize: 10.5,
  },
  logRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 6,
    borderTopWidth: 1,
    borderTopColor: AppColors.divider,
  },
  logAction: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.textDark,
  },
  logDetails: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: AppColors.textMedium,
    marginTop: 1,
  },
  mapCard: {
    height: 220,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: AppColors.border,
    overflow: 'hidden',
    position: 'relative',
    ...createShadow('#000000', 0.06, 10, 3, 3),
  },
  mapImage: {
    width: '100%',
    height: '100%',
  },
  partnerOverlay: {
    position: 'absolute',
    left: 12,
    right: 12,
    bottom: 12,
    backgroundColor: '#FFFFFF',
    borderRadius: 14,
    padding: 12,
    flexDirection: 'row',
    alignItems: 'center',
    ...createShadow('#000000', 0.12, 10, 4, 5),
  },
  partnerAvatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
  },
  partnerName: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: AppColors.textDark,
  },
  partnerRole: {
    fontFamily: FontFamily.regular,
    fontSize: 11,
    color: AppColors.textMedium,
  },
  callBtn: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: AppColors.mintIconBg,
  },
  cancelOutlineBtn: {
    marginTop: 14,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#FECACA',
    backgroundColor: '#FEF2F2',
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelOutlineText: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: AppColors.error,
    marginLeft: 8,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.45)',
    justifyContent: 'center',
    padding: 20,
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    padding: 18,
    maxHeight: '88%',
  },
  modalTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: AppColors.textDark,
  },
  modalSub: {
    fontFamily: FontFamily.regular,
    fontSize: 12.5,
    color: AppColors.textMedium,
    marginTop: 4,
    marginBottom: 12,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: AppColors.border,
    borderRadius: 12,
    padding: 12,
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: AppColors.textDark,
    textAlignVertical: 'top',
    minHeight: 68,
    marginBottom: 10,
  },
  modalSingleInput: {
    borderWidth: 1,
    borderColor: AppColors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: FontFamily.regular,
    fontSize: 13,
    color: AppColors.textDark,
    marginBottom: 10,
  },
  modalFieldLabel: {
    fontFamily: FontFamily.semiBold,
    fontSize: 12,
    color: AppColors.textDark,
    marginBottom: 6,
  },
  cancelChipsWrap: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 6,
    marginBottom: 10,
  },
  cancelPresetChip: {
    backgroundColor: AppColors.mintBackground,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  cancelPresetChipActive: { backgroundColor: AppColors.primaryDark },
  cancelPresetText: { fontFamily: FontFamily.semiBold, fontSize: 11.5, color: AppColors.textDark },
  refundMethodRow: { flexDirection: 'row', gap: 6, marginBottom: 10 },
  refundMethodChip: {
    flex: 1,
    backgroundColor: AppColors.mintBackground,
    borderRadius: 10,
    paddingVertical: 8,
    alignItems: 'center',
  },
  refundMethodChipActive: { backgroundColor: AppColors.primaryDark },
  refundMethodText: { fontFamily: FontFamily.semiBold, fontSize: 11, color: AppColors.textDark },
  screenshotPickerRow: { flexDirection: 'row', gap: 8, marginBottom: 8 },
  screenshotPickBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    backgroundColor: AppColors.mintBackground,
    borderRadius: 10,
    paddingVertical: 9,
  },
  screenshotPickText: { fontFamily: FontFamily.bold, fontSize: 12, color: AppColors.primaryDark },
  screenshotPreviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: AppColors.mintBackground,
    borderRadius: 10,
    padding: 8,
    marginBottom: 8,
  },
  screenshotThumb: { width: 38, height: 38, borderRadius: 6, backgroundColor: '#E5E7EB' },
  screenshotName: { flex: 1, fontFamily: FontFamily.medium, fontSize: 12, color: AppColors.textDark },
  cancelErrorText: {
    fontFamily: FontFamily.medium,
    fontSize: 12,
    color: AppColors.error,
    marginTop: 2,
    marginBottom: 4,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: 14,
  },
  modalCancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    marginRight: 8,
  },
  modalCancelText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13,
    color: AppColors.textMedium,
  },
  modalConfirmBtn: {
    backgroundColor: AppColors.error,
    borderRadius: 10,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  modalConfirmText: {
    fontFamily: FontFamily.bold,
    fontSize: 13,
    color: '#FFFFFF',
  },
});
