import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { FlatList, Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { MinTouchTarget, Spacing } from '@/constants/theme';
import { resumerModele, type ModeleNaissance } from '@/domain/modelesNaissance';
import { useTheme } from '@/hooks/use-theme';

interface ChoixModeleNaissanceProps {
  modeles: ModeleNaissance[];
  modeleChoisiId: string | null;
  /** `null` = « Nouvelles infos » : le formulaire est vidé. */
  onChoix: (modele: ModeleNaissance | null) => void;
}

/**
 * En tête de l'étape 2 : un champ unique qui ouvre la liste des infos
 * enregistrées (titre + résumé). Tient quel que soit le nombre de fiches ou
 * la longueur de leur nom. Masqué tant qu'aucune info n'a été enregistrée.
 */
export function ChoixModeleNaissance({ modeles, modeleChoisiId, onChoix }: ChoixModeleNaissanceProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const [ouvert, setOuvert] = useState(false);
  if (modeles.length === 0) return null;

  const choisi = modeles.find((m) => m.id === modeleChoisiId);

  function choisir(modele: ModeleNaissance | null) {
    setOuvert(false);
    onChoix(modele);
  }

  return (
    <View style={[styles.carte, { backgroundColor: theme.backgroundSelected }]}>
      <View style={styles.entete}>
        <MaterialCommunityIcons name="account-box-multiple-outline" size={20} color={theme.primary} />
        <Text style={[styles.titre, { color: theme.text }]}>Pré-remplir avec vos infos enregistrées</Text>
      </View>

      <Pressable
        accessibilityRole="button"
        accessibilityLabel={choisi ? `Infos choisies : ${choisi.titre}. Changer` : 'Choisir des infos enregistrées'}
        onPress={() => setOuvert(true)}
        style={({ pressed }) => [
          styles.champ,
          {
            backgroundColor: theme.backgroundElement,
            borderColor: choisi ? theme.primary : theme.border,
            opacity: pressed ? 0.7 : 1,
          },
        ]}
      >
        <View style={{ flex: 1, minWidth: 0 }}>
          <Text
            numberOfLines={1}
            style={{ color: choisi ? theme.text : theme.textSecondary, fontSize: 16, fontWeight: '600' }}
          >
            {choisi ? choisi.titre : `Choisir parmi ${modeles.length} enregistrée${modeles.length > 1 ? 's' : ''}`}
          </Text>
          {choisi ? (
            <Text numberOfLines={1} style={{ color: theme.textSecondary, fontSize: 13 }}>
              {resumerModele(choisi.infos)}
            </Text>
          ) : null}
        </View>
        <MaterialCommunityIcons name="chevron-down" size={22} color={theme.textSecondary} />
      </Pressable>

      {choisi ? (
        <Pressable accessibilityRole="button" onPress={() => choisir(null)} hitSlop={8} style={styles.lienVider}>
          <MaterialCommunityIcons name="eraser" size={16} color={theme.primary} />
          <Text style={{ color: theme.primary, fontWeight: '600' }}>Saisir de nouvelles infos</Text>
        </Pressable>
      ) : null}

      <Modal visible={ouvert} transparent animationType="slide" onRequestClose={() => setOuvert(false)}>
        <Pressable style={styles.voile} onPress={() => setOuvert(false)} accessibilityLabel="Fermer" />
        <View
          style={[styles.feuille, { backgroundColor: theme.background, paddingBottom: insets.bottom + Spacing.three }]}
        >
          <View style={[styles.poignee, { backgroundColor: theme.border }]} />
          <Text style={[styles.titreFeuille, { color: theme.text }]}>Infos enregistrées</Text>
          <FlatList
            data={modeles}
            keyExtractor={(m) => m.id}
            style={styles.liste}
            ItemSeparatorComponent={() => <View style={{ height: 1, backgroundColor: theme.border }} />}
            renderItem={({ item }) => {
              const actif = item.id === modeleChoisiId;
              return (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: actif }}
                  onPress={() => choisir(item)}
                  style={({ pressed }) => [
                    styles.option,
                    { backgroundColor: pressed || actif ? theme.backgroundSelected : 'transparent' },
                  ]}
                >
                  <View style={{ flex: 1, minWidth: 0, gap: 2 }}>
                    <Text numberOfLines={1} style={{ color: theme.text, fontSize: 16, fontWeight: '700' }}>
                      {item.titre}
                    </Text>
                    <Text numberOfLines={1} style={{ color: theme.textSecondary, fontSize: 13 }}>
                      {resumerModele(item.infos)}
                    </Text>
                  </View>
                  {actif ? <MaterialCommunityIcons name="check-circle" size={22} color={theme.primary} /> : null}
                </Pressable>
              );
            }}
          />
          <Pressable
            accessibilityRole="button"
            onPress={() => choisir(null)}
            style={({ pressed }) => [
              styles.option,
              styles.optionNouvelle,
              { borderTopColor: theme.border, opacity: pressed ? 0.7 : 1 },
            ]}
          >
            <MaterialCommunityIcons name="plus" size={22} color={theme.primary} />
            <Text style={{ color: theme.primary, fontSize: 16, fontWeight: '700' }}>Nouvelles infos</Text>
          </Pressable>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  carte: { borderRadius: 12, padding: Spacing.three, gap: Spacing.two },
  entete: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  titre: { fontWeight: '700', flex: 1 },
  champ: {
    minHeight: MinTouchTarget + 8,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  lienVider: { flexDirection: 'row', alignItems: 'center', gap: 6, alignSelf: 'flex-start' },
  voile: { flex: 1, backgroundColor: 'rgba(0,0,0,0.35)' },
  feuille: {
    maxHeight: '75%',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    paddingTop: Spacing.two,
    paddingHorizontal: Spacing.three,
    gap: Spacing.two,
  },
  poignee: { alignSelf: 'center', width: 40, height: 4, borderRadius: 2 },
  titreFeuille: { fontSize: 18, fontWeight: '800', paddingHorizontal: Spacing.one },
  liste: { flexGrow: 0 },
  option: {
    minHeight: MinTouchTarget + 12,
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    paddingHorizontal: Spacing.two,
    paddingVertical: Spacing.two,
    borderRadius: 10,
  },
  optionNouvelle: { borderTopWidth: 1, borderRadius: 0 },
});
