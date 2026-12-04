import React from 'react';
import { Modal, View, Text, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { AppColors } from '../constants/colors';

interface EmergencyCallModalProps {
  visible: boolean;
  onClose: () => void;
}

export const EmergencyCallModal: React.FC<EmergencyCallModalProps> = ({ visible, onClose }) => {
  const handleCall = () => {
    Linking.openURL('tel:+918005012345');
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <View style={styles.overlay}>
        <View style={styles.dialog}>
          <View style={styles.header}>
            <View style={styles.iconCircle}>
              <Ionicons name="call" size={24} color="#EF4444" />
            </View>
            <Text style={styles.title}>24x7 Emergency Help</Text>
          </View>

          <Text style={styles.description}>
            Call Dr Jhatka Medicare 24x7 Emergency Ambulance & Helpline in Lucknow:
          </Text>

          <TouchableOpacity style={styles.phoneBox} onPress={handleCall} activeOpacity={0.8}>
            <Ionicons name="call" size={20} color="#EF4444" />
            <Text style={styles.phoneNumber}>+91 80050 12345</Text>
          </TouchableOpacity>

          <Text style={styles.subtext}>
            Serving Gomti Nagar, Alambagh, Telibagh, Balaganj, Dubagga, Arjunganj & all areas of Lucknow.
          </Text>

          <View style={styles.actions}>
            <TouchableOpacity style={styles.cancelBtn} onPress={onClose}>
              <Text style={styles.cancelText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity style={styles.callBtn} onPress={handleCall}>
              <Ionicons name="call" size={18} color="#FFFFFF" style={{ marginRight: 6 }} />
              <Text style={styles.callText}>Call Now</Text>
            </TouchableOpacity>
          </View>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  dialog: {
    backgroundColor: '#FFFFFF',
    borderRadius: 20,
    padding: 20,
    width: '100%',
    maxWidth: 360,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 8,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  iconCircle: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#FEE2E2',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    color: AppColors.textDark,
  },
  description: {
    fontSize: 14,
    color: AppColors.textMedium,
    lineHeight: 20,
    marginBottom: 16,
  },
  phoneBox: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FEF2F2',
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: 14,
    marginBottom: 12,
  },
  phoneNumber: {
    fontSize: 18,
    fontWeight: '800',
    color: '#EF4444',
    marginLeft: 8,
    letterSpacing: 0.5,
  },
  subtext: {
    fontSize: 12,
    color: AppColors.textLight,
    lineHeight: 16,
    textAlign: 'center',
    marginBottom: 20,
  },
  actions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 12,
  },
  cancelBtn: {
    paddingVertical: 10,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '600',
    color: AppColors.textMedium,
  },
  callBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#EF4444',
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 20,
  },
  callText: {
    fontSize: 14,
    fontWeight: '700',
    color: '#FFFFFF',
  },
});
