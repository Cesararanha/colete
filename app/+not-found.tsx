import type { Metadata } from 'expo-router/server';
import { StyleSheet, View } from 'react-native';

import { AppButton } from '@/components/ui/AppButton';
import { AuthShell } from '@/components/ui/AuthShell';
import { pt } from '@/lib/i18n/pt';
import { spacing } from '@/theme/spacing';

// Any address the router does not know. It lives outside the auth gate on
// purpose: it reads no data, and "Ir para os grupos" lets the gate decide
// between the sign-in screen and the list.
export default function NotFoundRoute() {
  const copy = pt.notFound;
  return (
    <AuthShell description={copy.description} title={copy.title}>
      <View style={styles.actions} testID="not-found">
        <AppButton href="/grupos" icon="users" label={copy.groups} onPress={() => {}} replace />
        <AppButton
          href="/rachas"
          icon="calendar"
          label={copy.matches}
          onPress={() => {}}
          replace
          variant="outline"
        />
      </View>
    </AuthShell>
  );
}

export function generateMetadata(): Metadata {
  return { title: pt.app.pageTitle(pt.notFound.title) };
}

const styles = StyleSheet.create({
  actions: { gap: spacing.sm, marginTop: spacing.lg },
});
