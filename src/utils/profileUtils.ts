import { HealthCardModel, UserModel } from '../types/models';

export const DEMO_PATIENT_ID = 'DJM-PT-000001';

export function extractPhone10(raw?: string | null): string {
  if (!raw) return '';
  const trimmed = raw.trim();
  if (!trimmed || trimmed.startsWith('google_') || trimmed.startsWith('dev_')) {
    return '';
  }
  const digits = trimmed.replace(/\D/g, '');
  if (digits.length < 10) return '';
  return digits.slice(-10);
}

export function resolveProfilePhone10(
  user?: Pick<UserModel, 'phone' | 'patientId'> | null,
  healthCard?: Pick<HealthCardModel, 'phone' | 'patientId'> | null
): string {
  const userDigits = extractPhone10(user?.phone);
  if (userDigits) return userDigits;
  if (healthCard && healthCard.patientId !== DEMO_PATIENT_ID) {
    return extractPhone10(healthCard.phone);
  }
  return '';
}
