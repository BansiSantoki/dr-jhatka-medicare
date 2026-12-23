import React, { useState } from 'react';
import {
  Modal,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import { AppColors } from '../constants/colors';
import { FontFamily } from '../constants/typography';

interface ClockTimePickerModalProps {
  visible: boolean;
  initialTime?: string;
  onClose: () => void;
  onConfirm: (formattedTime: string) => void;
}

type DialMode = 'hour' | 'minute';
type Period = 'AM' | 'PM';

const DIAL_SIZE = 240;
const DIAL_CENTER = DIAL_SIZE / 2;
const NUMBER_RADIUS = 92;
const NUMBER_BTN_SIZE = 38;
const HAND_LENGTH = 74;

const HOURS = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
const MINUTES = [0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55];

function padTwo(value: number): string {
  return value < 10 ? `0${value}` : `${value}`;
}

function parseInitialTime(raw?: string): { hour: number; minute: number; period: Period } {
  const match = raw?.trim().match(/^(\d{1,2})\s*:\s*(\d{2})\s*(AM|PM)?$/i);
  if (!match) {
    return { hour: 10, minute: 0, period: 'AM' };
  }

  let parsedHour = Number.parseInt(match[1], 10);
  const parsedMinute = Math.min(59, Math.max(0, Number.parseInt(match[2], 10)));
  let period: Period = (match[3]?.toUpperCase() as Period) || 'AM';

  if (!match[3] && parsedHour >= 12) {
    period = 'PM';
    if (parsedHour > 12) parsedHour -= 12;
  }
  if (parsedHour === 0) parsedHour = 12;
  if (parsedHour > 12) parsedHour = ((parsedHour - 1) % 12) + 1;

  return { hour: parsedHour, minute: parsedMinute, period };
}

interface ClockContentProps {
  initialTime?: string;
  onClose: () => void;
  onConfirm: (formattedTime: string) => void;
}

const ClockTimePickerContent: React.FC<ClockContentProps> = ({
  initialTime,
  onClose,
  onConfirm,
}) => {
  const [initial] = useState(() => parseInitialTime(initialTime));
  const [mode, setMode] = useState<DialMode>('hour');
  const [hour, setHour] = useState(initial.hour);
  const [minute, setMinute] = useState(initial.minute);
  const [period, setPeriod] = useState<Period>(initial.period);

  const dialValues = mode === 'hour' ? HOURS : MINUTES;
  const activeStepDeg = mode === 'hour' ? (hour % 12) * 30 : minute * 6;
  const handAngleRad = ((activeStepDeg - 90) * Math.PI) / 180;
  const handCenterX = DIAL_CENTER + (HAND_LENGTH / 2) * Math.cos(handAngleRad);
  const handCenterY = DIAL_CENTER + (HAND_LENGTH / 2) * Math.sin(handAngleRad);

  const handleSelectDialValue = (val: number) => {
    if (mode === 'hour') {
      setHour(val);
      setMode('minute');
    } else {
      setMinute(val);
    }
  };

  const adjustMinute = (delta: number) => {
    setMinute((prev) => (prev + delta + 60) % 60);
  };

  const formattedTime = `${padTwo(hour)}:${padTwo(minute)} ${period}`;

  return (
    <View style={styles.overlay}>
      <View style={styles.card}>
        <View style={styles.headerRow}>
          <MaterialIcons name="schedule" size={20} color={AppColors.primaryDark} />
          <Text style={styles.headerTitle}>Select Visit Time</Text>
        </View>

        {/* Digital Time Display + AM/PM */}
        <View style={styles.digitalRow}>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setMode('hour')}
            style={[styles.timeBox, mode === 'hour' && styles.timeBoxActive]}
          >
            <Text style={[styles.timeDigits, mode === 'hour' && styles.timeDigitsActive]}>
              {padTwo(hour)}
            </Text>
          </TouchableOpacity>

          <Text style={styles.colonText}>:</Text>

          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => setMode('minute')}
            style={[styles.timeBox, mode === 'minute' && styles.timeBoxActive]}
          >
            <Text style={[styles.timeDigits, mode === 'minute' && styles.timeDigitsActive]}>
              {padTwo(minute)}
            </Text>
          </TouchableOpacity>

          <View style={styles.periodCol}>
            {(['AM', 'PM'] as Period[]).map((p) => {
              const active = period === p;
              return (
                <TouchableOpacity
                  key={p}
                  activeOpacity={0.85}
                  onPress={() => setPeriod(p)}
                  style={[styles.periodBtn, active && styles.periodBtnActive]}
                >
                  <Text style={[styles.periodText, active && styles.periodTextActive]}>{p}</Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Analog Clock Dial */}
        <View style={styles.dialWrap}>
          <View style={styles.dialCircle}>
            {/* Clock Hand */}
            <View
              pointerEvents="none"
              style={[
                styles.clockHand,
                {
                  width: HAND_LENGTH,
                  left: handCenterX - HAND_LENGTH / 2,
                  top: handCenterY - 1,
                  transform: [{ rotate: `${activeStepDeg - 90}deg` }],
                },
              ]}
            />
            <View pointerEvents="none" style={styles.centerDot} />

            {dialValues.map((val, idx) => {
              const angleRad = ((idx * 30 - 90) * Math.PI) / 180;
              const x = DIAL_CENTER + NUMBER_RADIUS * Math.cos(angleRad) - NUMBER_BTN_SIZE / 2;
              const y = DIAL_CENTER + NUMBER_RADIUS * Math.sin(angleRad) - NUMBER_BTN_SIZE / 2;
              const isSelected = mode === 'hour' ? hour === val : minute === val;

              return (
                <TouchableOpacity
                  key={`${mode}-${val}`}
                  activeOpacity={0.8}
                  onPress={() => handleSelectDialValue(val)}
                  style={[
                    styles.dialNumberBtn,
                    { left: x, top: y },
                    isSelected && styles.dialNumberBtnActive,
                  ]}
                  accessibilityRole="button"
                  accessibilityLabel={`${mode} ${val}`}
                >
                  <Text
                    style={[
                      styles.dialNumberText,
                      isSelected && styles.dialNumberTextActive,
                    ]}
                  >
                    {mode === 'hour' ? val : padTwo(val)}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Fine Minute Adjustment */}
        <View style={styles.steppersRow}>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              setMode('minute');
              adjustMinute(-1);
            }}
            style={styles.stepBtn}
          >
            <Text style={styles.stepBtnText}>-1 min</Text>
          </TouchableOpacity>
          <Text style={styles.modeHint}>
            {mode === 'hour' ? 'Tap hour on clock' : 'Tap minute or adjust'}
          </Text>
          <TouchableOpacity
            activeOpacity={0.8}
            onPress={() => {
              setMode('minute');
              adjustMinute(1);
            }}
            style={styles.stepBtn}
          >
            <Text style={styles.stepBtnText}>+1 min</Text>
          </TouchableOpacity>
        </View>

        {/* Footer Actions */}
        <View style={styles.actionsRow}>
          <TouchableOpacity activeOpacity={0.8} onPress={onClose} style={styles.cancelBtn}>
            <Text style={styles.cancelBtnText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            activeOpacity={0.85}
            onPress={() => onConfirm(formattedTime)}
            style={styles.confirmBtn}
          >
            <MaterialIcons name="check" size={17} color="#FFFFFF" />
            <Text style={styles.confirmBtnText}>Set {formattedTime}</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

export const ClockTimePickerModal: React.FC<ClockTimePickerModalProps> = ({
  visible,
  initialTime,
  onClose,
  onConfirm,
}) => (
  <Modal
    visible={visible}
    transparent
    animationType="fade"
    onRequestClose={onClose}
  >
    {visible ? (
      <ClockTimePickerContent
        initialTime={initialTime}
        onClose={onClose}
        onConfirm={onConfirm}
      />
    ) : null}
  </Modal>
);

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(15, 23, 42, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  card: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: '#FFFFFF',
    borderRadius: 22,
    padding: 18,
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 14,
  },
  headerTitle: {
    fontFamily: FontFamily.bold,
    fontSize: 16,
    color: AppColors.textDark,
  },
  digitalRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  timeBox: {
    width: 72,
    height: 58,
    borderRadius: 14,
    backgroundColor: AppColors.inputBg,
    borderWidth: 1.5,
    borderColor: AppColors.border,
    alignItems: 'center',
    justifyContent: 'center',
  },
  timeBoxActive: {
    backgroundColor: AppColors.mintBackground,
    borderColor: AppColors.primaryDark,
  },
  timeDigits: {
    fontFamily: FontFamily.extraBold,
    fontSize: 28,
    color: AppColors.textDark,
  },
  timeDigitsActive: {
    color: AppColors.primaryDark,
  },
  colonText: {
    fontFamily: FontFamily.extraBold,
    fontSize: 28,
    color: AppColors.textDark,
    marginHorizontal: 6,
  },
  periodCol: {
    marginLeft: 12,
    gap: 6,
  },
  periodBtn: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: AppColors.inputBg,
    borderWidth: 1,
    borderColor: AppColors.border,
  },
  periodBtnActive: {
    backgroundColor: AppColors.primaryDark,
    borderColor: AppColors.primaryDark,
  },
  periodText: {
    fontFamily: FontFamily.bold,
    fontSize: 12,
    color: AppColors.textMedium,
  },
  periodTextActive: {
    color: '#FFFFFF',
  },
  dialWrap: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
  },
  dialCircle: {
    width: DIAL_SIZE,
    height: DIAL_SIZE,
    borderRadius: DIAL_SIZE / 2,
    backgroundColor: AppColors.mintSoft,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
    position: 'relative',
  },
  clockHand: {
    position: 'absolute',
    height: 2,
    backgroundColor: AppColors.primaryEmerald,
  },
  centerDot: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: AppColors.primaryDark,
    left: DIAL_CENTER - 5,
    top: DIAL_CENTER - 5,
  },
  dialNumberBtn: {
    position: 'absolute',
    width: NUMBER_BTN_SIZE,
    height: NUMBER_BTN_SIZE,
    borderRadius: NUMBER_BTN_SIZE / 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  dialNumberBtnActive: {
    backgroundColor: AppColors.primaryDark,
  },
  dialNumberText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13.5,
    color: AppColors.textDark,
  },
  dialNumberTextActive: {
    color: '#FFFFFF',
    fontFamily: FontFamily.bold,
  },
  steppersRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: 12,
  },
  stepBtn: {
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 8,
    backgroundColor: AppColors.mintBackground,
    borderWidth: 1,
    borderColor: AppColors.mintBorder,
  },
  stepBtnText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 11.5,
    color: AppColors.primaryDark,
  },
  modeHint: {
    fontFamily: FontFamily.medium,
    fontSize: 11,
    color: AppColors.textSlate,
  },
  actionsRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    alignItems: 'center',
    gap: 10,
    marginTop: 16,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: AppColors.divider,
  },
  cancelBtn: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 10,
  },
  cancelBtnText: {
    fontFamily: FontFamily.semiBold,
    fontSize: 13.5,
    color: AppColors.textMedium,
  },
  confirmBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 5,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 12,
    backgroundColor: AppColors.primaryDark,
  },
  confirmBtnText: {
    fontFamily: FontFamily.bold,
    fontSize: 13.5,
    color: '#FFFFFF',
  },
});
