import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { Bouton } from '@/components/ui/Bouton';
import { PageAvecRetour } from '@/components/ui/PageAvecRetour';
import { SqueletteListe } from '@/components/ui/Squelette';
import { MinTouchTarget, Spacing } from '@/constants/theme';
import { resumerModele } from '@/domain/modelesNaissance';
import { useModelesNaissance } from '@/hooks/queries/useModelesNaissance';
import { useTheme } from '@/hooks/use-theme';

/** Liste des infos de naissance enregistrées, ouverte depuis le Profil. */
export default function EcranModelesNaissance() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { data: modeles = [], isLoading, isRefetching, refetch } = useModelesNaissance();

  return (
    <PageAvecRetour titre="Infos de naissance">
      <FlatList
        data={modeles}
        keyExtractor={(m) => m.id}
        refreshing={isRefetching}
        onRefresh={refetch}
        contentContainerStyle={[styles.liste, { paddingBottom: insets.bottom + Spacing.five }]}
        ListHeaderComponent={
          <View style={styles.entete}>
            <Text style={{ color: theme.textSecondary }}>
              Nom de famille, lieu de naissance et parents, pour pré-remplir vos demandes d&apos;acte de naissance.
            </Text>
            <Bouton titre="Ajouter des infos" icone="plus" onPress={() => router.push('/modele-naissance/nouveau')} />
            {isLoading ? <SqueletteListe nombre={3} texte="Chargement de vos infos…" /> : null}
          </View>
        }
        ItemSeparatorComponent={() => <View style={{ height: Spacing.two }} />}
        renderItem={({ item }) => (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${item.titre}, modifier`}
            onPress={() => router.push(`/modele-naissance/${item.id}`)}
            style={({ pressed }) => [
              styles.carte,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border, opacity: pressed ? 0.8 : 1 },
            ]}
          >
            <View style={[styles.pastille, { backgroundColor: theme.backgroundSelected }]}>
              <MaterialCommunityIcons name="account-child-outline" size={22} color={theme.primary} />
            </View>
            <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
              <Text numberOfLines={1} style={{ color: theme.text, fontWeight: '700', fontSize: 16 }}>
                {item.titre}
              </Text>
              <Text numberOfLines={2} style={{ color: theme.textSecondary, fontSize: 13 }}>
                {resumerModele(item.infos)}
              </Text>
            </View>
            <MaterialCommunityIcons name="chevron-right" size={22} color={theme.textSecondary} />
          </Pressable>
        )}
        ListEmptyComponent={
          isLoading ? null : (
            <View style={styles.vide}>
              <MaterialCommunityIcons name="account-child-outline" size={48} color={theme.textSecondary} />
              <Text style={{ color: theme.textSecondary, textAlign: 'center' }}>
                Aucune info enregistrée. Elles vous seront aussi proposées à la fin de votre prochaine demande.
              </Text>
            </View>
          )
        }
      />
    </PageAvecRetour>
  );
}

const styles = StyleSheet.create({
  liste: { padding: Spacing.three },
  entete: { gap: Spacing.three, marginBottom: Spacing.three },
  carte: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: MinTouchTarget + 16,
    borderRadius: 14,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  pastille: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  vide: { alignItems: 'center', gap: Spacing.two, paddingVertical: Spacing.five },
});
