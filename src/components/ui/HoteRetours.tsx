import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useEffect, useState } from 'react';
import { Animated, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bouton } from '@/components/ui/Bouton';
import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { useRetoursStore, type Toast } from '@/stores/retoursStore';

const DUREE_TOAST_MS = 3500;

/** À monter une fois, au-dessus de la navigation : affiche toasts et feuille de confirmation. */
export function HoteRetours() {
  const toast = useRetoursStore((s) => s.toast);
  return (
    <>
      {toast ? <BandeauToast key={toast.id} toast={toast} /> : null}
      <FeuilleConfirmation />
    </>
  );
}

function BandeauToast({ toast }: { toast: Toast }) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const masquerToast = useRetoursStore((s) => s.masquerToast);
  const [apparition] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(apparition, { toValue: 1, duration: 200, useNativeDriver: true }).start();
    const minuteur = setTimeout(() => {
      Animated.timing(apparition, { toValue: 0, duration: 200, useNativeDriver: true }).start(() => masquerToast(toast.id));
    }, DUREE_TOAST_MS);
    return () => clearTimeout(minuteur);
  }, [apparition, masquerToast, toast.id]);

  const style = {
    succes: { icone: 'check-circle' as const, couleur: theme.success },
    erreur: { icone: 'alert-circle' as const, couleur: theme.danger },
    info: { icone: 'information' as const, couleur: theme.primary },
  }[toast.type];

  return (
    <Animated.View
      pointerEvents="box-none"
      style={[
        styles.zoneToast,
        {
          top: insets.top + Spacing.two,
          opacity: apparition,
          transform: [{ translateY: apparition.interpolate({ inputRange: [0, 1], outputRange: [-16, 0] }) }],
        },
      ]}
    >
      <Pressable
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        onPress={() => masquerToast(toast.id)}
        style={[styles.toast, { backgroundColor: theme.backgroundElement, borderColor: theme.border, borderLeftColor: style.couleur }]}
      >
        <MaterialCommunityIcons name={style.icone} size={22} color={style.couleur} />
        <Text style={{ color: theme.text, fontSize: 15, flex: 1 }}>{toast.message}</Text>
      </Pressable>
    </Animated.View>
  );
}

function FeuilleConfirmation() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const confirmation = useRetoursStore((s) => s.confirmation);
  const fermer = useRetoursStore((s) => s.fermerConfirmation);

  function repondre(confirme: boolean) {
    confirmation?.repondre(confirme);
    fermer();
  }

  return (
    <Modal visible={!!confirmation} transparent animationType="fade" onRequestClose={() => repondre(false)}>
      <Pressable accessibilityLabel="Fermer" style={styles.fond} onPress={() => repondre(false)} />
      {confirmation ? (
        <View
          style={[
            styles.feuille,
            { backgroundColor: theme.backgroundElement, paddingBottom: insets.bottom + Spacing.three },
          ]}
        >
          <View style={[styles.poignee, { backgroundColor: theme.border }]} />
          <Text style={[styles.titre, { color: theme.text }]}>{confirmation.titre}</Text>
          {confirmation.message ? (
            <Text style={{ color: theme.textSecondary, fontSize: 15, lineHeight: 21 }}>{confirmation.message}</Text>
          ) : null}
          <View style={styles.boutons}>
            <Bouton
              titre={confirmation.libelleConfirmer ?? 'Confirmer'}
              variante={confirmation.destructif ? 'danger' : 'primaire'}
              onPress={() => repondre(true)}
            />
            <Bouton titre={confirmation.libelleAnnuler ?? 'Annuler'} variante="secondaire" onPress={() => repondre(false)} />
          </View>
        </View>
      ) : null}
    </Modal>
  );
}

const styles = StyleSheet.create({
  zoneToast: { position: 'absolute', left: Spacing.three, right: Spacing.three, alignItems: 'center', zIndex: 1000 },
  toast: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    width: '100%',
    maxWidth: 520,
    borderRadius: 14,
    borderWidth: 1,
    borderLeftWidth: 4,
    paddingVertical: Spacing.three,
    paddingHorizontal: Spacing.three,
    shadowColor: '#000',
    shadowOpacity: 0.12,
    shadowRadius: 12,
    shadowOffset: { width: 0, height: 4 },
    elevation: 6,
  },
  fond: { flex: 1, backgroundColor: 'rgba(10, 16, 28, 0.45)' },
  feuille: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingHorizontal: Spacing.four,
    paddingTop: Spacing.two,
    gap: Spacing.two,
    alignSelf: 'center',
    maxWidth: 640,
    width: '100%',
  },
  poignee: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2, marginBottom: Spacing.two },
  titre: { fontSize: 20, fontWeight: '800' },
  boutons: { gap: Spacing.two, marginTop: Spacing.two },
});
