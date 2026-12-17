import { Alert } from 'react-native';
import { AppColors } from '../constants/colors';
import { RemoveFamilyMemberResult } from '../context/AppContext';

export function confirmAndRemoveFamilyMember(params: {
  memberId: string;
  memberName: string;
  removeMember: (memberId: string) => Promise<RemoveFamilyMemberResult>;
  showToast: (message: string, options?: { backgroundColor?: string }) => void;
}): void {
  const isLocalOnly = params.memberId.startsWith('fam_');
  const title = isLocalOnly ? 'Remove Family Member' : 'Hide Family Member';
  const message = isLocalOnly
    ? `Remove ${params.memberName} from your family list?`
    : `Remove ${params.memberName} from this device list?\n\nLinked family cards remain saved on the server account, so this hides ${params.memberName} here (you can restore hidden members anytime).`;

  Alert.alert(title, message, [
    { text: 'Cancel', style: 'cancel' },
    {
      text: isLocalOnly ? 'Remove' : 'Hide on Device',
      style: 'destructive',
      onPress: () => {
        void (async () => {
          const res = await params.removeMember(params.memberId);
          params.showToast(
            res.hiddenFromServerList
              ? `Hidden ${params.memberName} on this device (Restore anytime)`
              : `Removed ${params.memberName}`,
            { backgroundColor: AppColors.primaryDark }
          );
        })();
      },
    },
  ]);
}
