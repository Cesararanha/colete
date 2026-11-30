import { useSyncExternalStore } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AppIcon } from '@/components/ui/AppIcon';
import { hasPendingInvite } from '@/features/groups/join-fragment';
import { pt } from '@/lib/i18n/pt';
import { useTheme } from '@/theme/ThemeProvider';
import { spacing } from '@/theme/spacing';
import { typography } from '@/theme/typography';

/**
 * Avaliação da 3ª AV: quem abria o link de convite sem estar logado caía num
 * Entrar genérico, sem saber que o convite continuava valendo. O nome do grupo
 * só é lido depois do login, então o aviso não o mostra. Lido depois da
 * hidratação, porque o convite guardado só existe no navegador.
 */
export function InviteNotice() {
  const { colors } = useTheme();
  const pending = useSyncExternalStore(noSubscription, hasPendingInvite, serverSnapshot);
  if (!pending) return null;
  return (
    <View style={styles.row} testID="auth-invite-notice">
      <AppIcon color={colors.info} name="link" size={20} />
      <Text style={[styles.text, { color: colors.text }]}>{pt.auth.inviteNotice}</Text>
    </View>
  );
}

// The pending invite only changes by navigation, which remounts the screen.
const noSubscription = () => () => {};
const serverSnapshot = () => false;

const styles = StyleSheet.create({
  row: { alignItems: 'flex-start', flexDirection: 'row', gap: spacing.sm },
  text: { ...typography.support, flex: 1 },
});
