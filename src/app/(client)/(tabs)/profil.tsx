import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { NomIcone } from '@/components/ui/Bouton';
import { MinTouchTarget, Spacing } from '@/constants/theme';
import { useModelesNaissance } from '@/hooks/queries/useModelesNaissance';
import { useProfil } from '@/hooks/queries/useProfil';
import { useDeconnexion } from '@/hooks/useDeconnexion';
import { useTheme } from '@/hooks/use-theme';
import { confirmer } from '@/lib/retours';

type Theme = ReturnType<typeof useTheme>;

function initiales(nom?: string | null): string {
  const mots = (nom ?? '').trim().split(/\s+/).filter(Boolean);
  return (
    mots
      .slice(0, 2)
      .map((m) => m[0]?.toUpperCase())
      .join('') || '?'
  );
}

export default function EcranProfil() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { data: profil } = useProfil();
  const deconnexion = useDeconnexion();
  const { data: modeles = [], isLoading: chargementModeles } = useModelesNaissance();

  async function confirmerDeconnexion() {
    const ok = await confirmer({
      titre: 'Se déconnecter ?',
      message: 'Vous devrez saisir à nouveau votre numéro et votre mot de passe.',
      libelleConfirmer: 'Se déconnecter',
      destructif: true,
    });
    if (ok) await deconnexion();
  }

  return (
    <ScrollView style={{ backgroundColor: theme.background }} contentContainerStyle={styles.page}>
      <View style={[styles.bandeau, { backgroundColor: theme.primary, paddingTop: insets.top + Spacing.four }]}>
        <View style={[styles.avatar, { backgroundColor: theme.primaryText }]}>
          <Text style={[styles.avatarTexte, { color: theme.primary }]}>{initiales(profil?.nom)}</Text>
        </View>
        <View style={{ flex: 1, gap: 2 }}>
          <Text numberOfLines={1} style={[styles.nom, { color: theme.primaryText }]}>
            {profil?.nom || 'Mon profil'}
          </Text>
          {profil?.telephone ? (
            <View style={styles.ligneIcone}>
              <MaterialCommunityIcons
                name="phone-outline"
                size={16}
                color={theme.primaryText}
                style={{ opacity: 0.85 }}
              />
              <Text style={{ color: theme.primaryText, opacity: 0.85, fontSize: 15 }}>{profil.telephone}</Text>
            </View>
          ) : null}
        </View>
      </View>

      <View style={styles.contenu}>
        <Section titre="Mes demandes" theme={theme}>
          <Ligne
            icone="account-child-outline"
            titre="Infos de naissance enregistrées"
            sousTitre={
              chargementModeles
                ? 'Chargement…'
                : modeles.length === 0
                  ? 'Aucune pour le moment'
                  : `${modeles.length} enregistrée${modeles.length > 1 ? 's' : ''} pour pré-remplir vos demandes`
            }
            sansSeparateur
            onPress={() => router.push('/modele-naissance')}
            theme={theme}
          />
        </Section>

        <Section titre="Compte" theme={theme}>
          <Ligne
            icone="logout"
            titre="Se déconnecter"
            couleur={theme.danger}
            sansChevron
            sansSeparateur
            onPress={confirmerDeconnexion}
            theme={theme}
          />
        </Section>
      </View>
    </ScrollView>
  );
}

function Section({
  titre,
  description,
  theme,
  children,
}: {
  titre: string;
  description?: string;
  theme: Theme;
  children: ReactNode;
}) {
  return (
    <View style={styles.section}>
      <View style={styles.enteteSection}>
        <Text style={[styles.titreSection, { color: theme.textSecondary }]}>{titre.toUpperCase()}</Text>
        {description ? <Text style={{ color: theme.textSecondary, fontSize: 13 }}>{description}</Text> : null}
      </View>
      <View style={[styles.carte, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
        {children}
      </View>
    </View>
  );
}

function Ligne({
  icone,
  titre,
  sousTitre,
  couleur,
  sansChevron,
  sansSeparateur,
  onPress,
  theme,
}: {
  icone: NomIcone;
  titre: string;
  sousTitre?: string;
  couleur?: string;
  sansChevron?: boolean;
  sansSeparateur?: boolean;
  onPress: () => void;
  theme: Theme;
}) {
  const teinte = couleur ?? theme.primary;
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [
        styles.ligne,
        sansSeparateur ? null : { borderBottomWidth: 1, borderBottomColor: theme.border },
        { backgroundColor: pressed ? theme.backgroundSelected : 'transparent' },
      ]}
    >
      <View style={[styles.pastille, { backgroundColor: theme.backgroundSelected }]}>
        <MaterialCommunityIcons name={icone} size={20} color={teinte} />
      </View>
      <View style={{ flex: 1, gap: 2 }}>
        <Text numberOfLines={1} style={{ color: couleur ?? theme.text, fontWeight: '600', fontSize: 16 }}>
          {titre}
        </Text>
        {sousTitre ? (
          <Text numberOfLines={1} style={{ color: theme.textSecondary, fontSize: 13 }}>
            {sousTitre}
          </Text>
        ) : null}
      </View>
      {sansChevron ? null : <MaterialCommunityIcons name="chevron-right" size={22} color={theme.textSecondary} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  page: { flexGrow: 1, paddingBottom: Spacing.five },
  bandeau: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    paddingHorizontal: Spacing.four,
    paddingBottom: Spacing.four,
  },
  avatar: { width: 56, height: 56, borderRadius: 28, alignItems: 'center', justifyContent: 'center' },
  avatarTexte: { fontSize: 22, fontWeight: '800' },
  nom: { fontSize: 22, fontWeight: '800' },
  ligneIcone: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  contenu: { padding: Spacing.four, gap: Spacing.four },
  section: { gap: Spacing.two },
  enteteSection: { gap: 2, paddingHorizontal: Spacing.one },
  titreSection: { fontSize: 13, fontWeight: '700', letterSpacing: 0.6 },
  carte: { borderRadius: 16, borderWidth: 1, overflow: 'hidden' },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.three,
    minHeight: MinTouchTarget + 12,
    paddingHorizontal: Spacing.three,
    paddingVertical: Spacing.two,
  },
  pastille: { width: 36, height: 36, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
});
