import { MaterialCommunityIcons } from '@expo/vector-icons';
import { format } from 'date-fns';
import { fr } from 'date-fns/locale';
import { router } from 'expo-router';
import { useMemo, useState } from 'react';
import { FlatList, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { BadgeStatut } from '@/components/ui/BadgeStatut';
import { BarreRecherche } from '@/components/ui/BarreRecherche';
import { Bouton } from '@/components/ui/Bouton';
import { SqueletteListe } from '@/components/ui/Squelette';
import { Spacing } from '@/constants/theme';
import { FILTRES_DOSSIERS_CLIENT, filtrerDossiers, type CleFiltreDossiers } from '@/domain/filtresDossiersClient';
import type { StatutDemande } from '@/domain/statuts/statutConfig';
import { useMesDemandes } from '@/hooks/queries/useMesDemandes';
import { useTheme } from '@/hooks/use-theme';

export default function EcranDossiers() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { data: demandes = [], isLoading, isRefetching, refetch } = useMesDemandes();
  const [recherche, setRecherche] = useState('');
  const [filtre, setFiltre] = useState<CleFiltreDossiers>('tous');

  const dossiersAffiches = useMemo(() => filtrerDossiers(demandes, filtre, recherche), [demandes, filtre, recherche]);
  const rechercheActive = recherche.trim().length > 0 || filtre !== 'tous';

  return (
    <FlatList
      style={{ backgroundColor: theme.background }}
      data={dossiersAffiches}
      keyExtractor={(item) => item.id}
      keyboardShouldPersistTaps="handled"
      refreshControl={<RefreshControl refreshing={isRefetching} onRefresh={refetch} />}
      contentContainerStyle={[styles.liste, { paddingTop: insets.top + Spacing.four }]}
      ListHeaderComponent={
        <View style={styles.entete}>
          <Text style={[styles.titre, { color: theme.text }]}>Mes dossiers</Text>

          <BarreRecherche valeur={recherche} onChange={setRecherche} />

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.filtres}>
            {FILTRES_DOSSIERS_CLIENT.map((f) => {
              const actif = f.cle === filtre;
              return (
                <Pressable
                  key={f.cle}
                  accessibilityRole="button"
                  accessibilityState={{ selected: actif }}
                  onPress={() => setFiltre(f.cle)}
                  style={[
                    styles.puce,
                    {
                      backgroundColor: actif ? theme.primary : theme.backgroundElement,
                      borderColor: actif ? theme.primary : theme.border,
                    },
                  ]}
                >
                  <Text style={{ color: actif ? theme.primaryText : theme.text, fontWeight: '600' }}>{f.libelle}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      }
      renderItem={({ item }) => {
        const naissance = item.type_acte === 'naissance';
        return (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Dossier ${item.reference}${item.nomPersonne ? `, ${item.nomPersonne}` : ''}`}
            onPress={() => router.push(`/dossier/${item.id}`)}
            style={({ pressed }) => [
              styles.carte,
              { backgroundColor: theme.backgroundElement, borderColor: theme.border, opacity: pressed ? 0.85 : 1 },
            ]}
          >
            <View style={[styles.pastille, { backgroundColor: naissance ? '#E3EDFB' : '#EEE8F8' }]}>
              <MaterialCommunityIcons
                name={naissance ? 'baby-carriage' : 'flower-tulip-outline'}
                size={26}
                color={naissance ? '#1E56A0' : '#6B4FA3'}
              />
            </View>
            <View style={{ flex: 1, gap: 4 }}>
              <Text numberOfLines={1} style={{ color: theme.text, fontWeight: '700', fontSize: 16 }}>
                {item.nomPersonne || (naissance ? 'Acte de naissance' : 'Acte de décès')}
              </Text>
              <Text style={{ color: theme.textSecondary, fontSize: 13 }}>
                {naissance ? 'Naissance' : 'Décès'} · {item.reference} ·{' '}
                {format(new Date(item.created_at), 'd MMM yyyy', { locale: fr })}
              </Text>
              <BadgeStatut statut={item.statut as StatutDemande} />
            </View>
            <MaterialCommunityIcons name="chevron-right" size={26} color={theme.textSecondary} />
          </Pressable>
        );
      }}
      ListEmptyComponent={
        isLoading ? (
          <SqueletteListe texte="Chargement de vos dossiers…" />
        ) : demandes.length > 0 && rechercheActive ? (
          <View style={styles.vide}>
            <MaterialCommunityIcons name="file-search-outline" size={48} color={theme.textSecondary} />
            <Text style={{ color: theme.textSecondary, textAlign: 'center' }}>Aucun dossier ne correspond.</Text>
            <Bouton
              titre="Effacer la recherche"
              variante="secondaire"
              onPress={() => {
                setRecherche('');
                setFiltre('tous');
              }}
            />
          </View>
        ) : (
          <View style={styles.vide}>
            <MaterialCommunityIcons name="folder-open-outline" size={56} color={theme.textSecondary} />
            <Text style={{ color: theme.textSecondary, textAlign: 'center' }}>
              {"Vous n'avez pas encore de dossier."}
            </Text>
            <Bouton titre="Faire une demande" icone="plus" onPress={() => router.push('/accueil')} />
          </View>
        )
      }
    />
  );
}

const styles = StyleSheet.create({
  liste: { paddingHorizontal: Spacing.three, paddingBottom: Spacing.five, gap: Spacing.two },
  entete: { gap: Spacing.three, marginBottom: Spacing.one },
  titre: { fontSize: 26, fontWeight: '800' },
  filtres: { gap: Spacing.two },
  puce: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    minHeight: 40,
    borderRadius: 20,
    borderWidth: 1,
    paddingHorizontal: Spacing.three,
  },
  carte: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    padding: Spacing.three,
    borderRadius: 16,
    borderWidth: 1,
  },
  pastille: { width: 52, height: 52, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  vide: { alignItems: 'center', gap: Spacing.three, paddingVertical: Spacing.five },
});
