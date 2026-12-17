import { useCallback, useMemo, useState } from 'react';
import { useApp } from '../context/AppContext';
import { extractPhone10, resolveProfilePhone10 } from '../utils/profileUtils';

export function useProfilePhoneField(explicitInitialPhone?: string) {
  const { user, healthCard } = useApp();
  const profilePhone = useMemo(
    () => resolveProfilePhone10(user, healthCard),
    [healthCard, user]
  );
  const seededPhone = extractPhone10(explicitInitialPhone);
  const [editedPhone, setEditedPhone] = useState<string | null>(null);

  const phone = editedPhone !== null ? editedPhone : seededPhone || profilePhone;

  const resetPhoneToProfile = useCallback(() => {
    setEditedPhone(null);
  }, []);

  return {
    phone,
    setPhone: setEditedPhone,
    profilePhone,
    resetPhoneToProfile,
  };
}
