import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Pressable, RefreshControl, ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import type { DemandeAPlanifier, InfosAdresseTournee, VisitePlanifieeAvecDemande } from '@/api/visites.api';
import { ETAPES_NOTAIRE } from '@/components/notaire/etapes';
import type { NomIcone } from '@/components/ui/Bouton';
import { SqueletteListe } from '@/components/ui/Squelette';
import { Spacing } from '@/constants/theme';
import { grouperParJour, jourLocal } from '@/domain/groupesParJour';
import { estEnRetard, heureCourte, libelleAttente, libelleRetard } from '@/domain/suiviRendezVous';
import { useVisiteNonEffectuee } from '@/hooks/mutations/useVisitesMutations';
import { useDemandesAPlanifier, useVisitesPlanifiees } from '@/hooks/queries/useVisites';
import { useTheme } from '@/hooks/use-theme';
import { confirmer, notifier } from '@/lib/retours';
import { appelerNumero } from '@/lib/telephone';

type Theme = ReturnType<typeof useTheme>;

type Vue = 'appeler' | 'prevues';

const ORANGE = '#B45309';
const FOND_ORANGE = '#FEF3C7';

/** Heure courante, rafraîchie chaque minute : une visite peut passer « en retard » écran ouvert. */
function useMaintenant(): Date {
  const [maintenant, setMaintenant] = useState(() => new Date());
  useEffect(() => {
    const minuterie = setInterval(() => setMaintenant(new Date()), 60_000);
    return () => clearInterval(minuterie);
  }, []);
  return maintenant;
}

/**
 * Onglet « Rendez-vous » : les rendez-vous à fixer (clients à appeler) et
 * ceux déjà fixés (visites prévues), dans deux sous-onglets. La vue vit dans
 * l'URL pour que l'accueil puisse ouvrir directement l'une ou l'autre.
 */
export default function EcranRendezVous() {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const maintenant = useMaintenant();
  const aAppeler = useDemandesAPlanifier();
  const visites = useVisitesPlanifiees();
  const [etapeAppel, etapeVisite] = ETAPES_NOTAIRE;
  const { vue: vueParam } = useLocalSearchParams<{ vue?: string }>();
  const vue: Vue = vueParam === 'prevues' ? 'prevues' : 'appeler';

  // À appeler : groupé par jour d'entrée dans la liste, le plus ancien d'abord (ordre de l'API).
  // Dans chaque jour, les dossiers à rappeler (visite échouée) passent en tête.
  const appelsParJour = useMemo(
    () =>
      grouperParJour(aAppeler.data ?? [], (d) => jourLocal(d.depuis), maintenant).map((groupe) => ({
        ...groupe,
        elements: [
          ...groupe.elements.filter((d) => d.statut === 'VISITE_A_REPLANIFIER'),
          ...groupe.elements.filter((d) => d.statut !== 'VISITE_A_REPLANIFIER'),
        ],
      })),
    [aAppeler.data, maintenant],
  );

  // Prévues : les visites non clôturées dont l'heure est passée vont dans « En retard », en tête.
  const { enRetard, visitesParJour } = useMemo(() => {
    const toutes = visites.data ?? [];
    const retard = toutes.filter((v) => estEnRetard(v.date_planifiee, v.creneau, maintenant));
    const aVenir = toutes.filter((v) => !retard.includes(v));
    return { enRetard: retard, visitesParJour: grouperParJour(aVenir, (v) => v.date_planifiee, maintenant) };
  }, [visites.data, maintenant]);

  const actualiser = () => {
    void aAppeler.refetch();
    void visites.refetch();
  };

  const aucuneVisite = enRetard.length === 0 && visitesParJour.length === 0;

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={[styles.conteneur, { paddingTop: insets.top + Spacing.two }]}
      refreshControl={
        <RefreshControl refreshing={aAppeler.isRefetching || visites.isRefetching} onRefresh={actualiser} />
      }
    >
      <Text style={[styles.titre, { color: theme.text }]}>Rendez-vous</Text>

      <View style={[styles.segments, { backgroundColor: theme.backgroundSelected }]} accessibilityRole="tablist">
        <Segment
          libelle="À appeler"
          icone={etapeAppel.icone}
          couleur={etapeAppel.couleur}
          actif={vue === 'appeler'}
          onPress={() => router.setParams({ vue: 'appeler' })}
          theme={theme}
        />
        <Segment
          libelle="Prévues"
          icone={etapeVisite.icone}
          couleur={etapeVisite.couleur}
          alertes={enRetard.length}
          actif={vue === 'prevues'}
          onPress={() => router.setParams({ vue: 'prevues' })}
          theme={theme}
        />
      </View>

      {vue === 'appeler' ? (
        <>
          <Text style={{ color: theme.textSecondary }}>
            Appelez ces clients pour convenir du jour et de l&apos;heure de votre visite. Les plus anciens sont en haut.
          </Text>
          {aAppeler.isLoading ? <SqueletteListe nombre={3} texte="Chargement des clients à appeler…" /> : null}
          {!aAppeler.isLoading && appelsParJour.length === 0 ? (
            <Vide icone="phone-check-outline" texte="Personne à appeler pour le moment." theme={theme} />
          ) : null}
          {appelsParJour.map((groupe) => (
            <View key={groupe.titre} style={styles.groupe}>
              <EnteteJour titre={groupe.titre} nombre={groupe.elements.length} theme={theme} />
              {groupe.elements.map((d) => (
                <CarteAppel key={d.id} demande={d} maintenant={maintenant} theme={theme} />
              ))}
            </View>
          ))}
        </>
      ) : (
        <>
          {visites.isLoading ? <SqueletteListe nombre={3} texte="Chargement des visites…" /> : null}
          {!visites.isLoading && aucuneVisite ? (
            <Vide icone="calendar-blank-outline" texte="Aucune visite prévue." theme={theme} />
          ) : null}

          {enRetard.length > 0 ? (
            <View style={styles.groupe}>
              <EnteteJour titre="En retard" nombre={enRetard.length} couleur={theme.danger} theme={theme} />
              <Text style={{ color: theme.textSecondary, fontSize: 13 }}>
                L&apos;heure de ces visites est passée. Indiquez si elles ont eu lieu.
              </Text>
              {enRetard.map((v) => (
                <CarteVisite
                  key={v.id}
                  visite={v}
                  retard={libelleRetard(v.date_planifiee ?? '', v.creneau, maintenant)}
                  theme={theme}
                />
              ))}
            </View>
          ) : null}

          {visitesParJour.map((groupe) => (
            <View key={groupe.titre} style={styles.groupe}>
              <EnteteJour titre={groupe.titre} nombre={groupe.elements.length} theme={theme} />
              {groupe.elements.map((v) => (
                <CarteVisite key={v.id} visite={v} theme={theme} />
              ))}
            </View>
          ))}
        </>
      )}
    </ScrollView>
  );
}

/** En-tête de section : « AUJOURD'HUI ─────── 2 ». */
function EnteteJour({
  titre,
  nombre,
  couleur,
  theme,
}: {
  titre: string;
  nombre: number;
  couleur?: string;
  theme: Theme;
}) {
  const teinte = couleur ?? theme.textSecondary;
  return (
    <View style={styles.enteteJour} accessibilityRole="header">
      {couleur ? <MaterialCommunityIcons name="alert-circle" size={16} color={couleur} /> : null}
      <Text style={[styles.jour, { color: teinte }]}>{titre}</Text>
      <View style={[styles.traitJour, { backgroundColor: couleur ?? theme.border }]} />
      <Text style={{ color: teinte, fontSize: 12, fontWeight: '700' }}>{nombre}</Text>
    </View>
  );
}

/** Un sous-onglet du sélecteur « À appeler | Prévues ». Badge rouge seulement s'il y a des retards. */
function Segment({
  libelle,
  icone,
  couleur,
  alertes = 0,
  actif,
  onPress,
  theme,
}: {
  libelle: string;
  icone: NomIcone;
  couleur: string;
  alertes?: number;
  actif: boolean;
  onPress: () => void;
  theme: Theme;
}) {
  return (
    <Pressable
      accessibilityRole="tab"
      accessibilityState={{ selected: actif }}
      accessibilityLabel={`${libelle}${alertes > 0 ? `, ${alertes} en retard` : ''}`}
      onPress={onPress}
      style={[
        styles.segment,
        actif
          ? {
              backgroundColor: theme.backgroundElement,
              shadowColor: '#000',
              shadowOpacity: 0.08,
              shadowRadius: 4,
              shadowOffset: { width: 0, height: 1 },
              elevation: 2,
            }
          : null,
      ]}
    >
      <MaterialCommunityIcons name={icone} size={18} color={actif ? couleur : theme.textSecondary} />
      <Text style={{ color: actif ? theme.text : theme.textSecondary, fontWeight: actif ? '800' : '600' }}>
        {libelle}
      </Text>
      {alertes > 0 ? (
        <View style={[styles.compteur, { backgroundColor: theme.danger }]}>
          <Text style={{ color: '#FFFFFF', fontWeight: '800', fontSize: 12 }}>{alertes}</Text>
        </View>
      ) : null}
    </Pressable>
  );
}

const TYPES_ACTE: Record<string, { libelle: string; icone: NomIcone; couleur: string; fond: string }> = {
  naissance: { libelle: 'Naissance', icone: 'baby-carriage', couleur: '#1E56A0', fond: '#E3EDFB' },
  deces: { libelle: 'Décès', icone: 'flower-tulip-outline', couleur: '#6B4FA3', fond: '#EEE8F8' },
};

function typeActe(type: string) {
  return TYPES_ACTE[type] ?? TYPES_ACTE.naissance;
}

/** Lieu seul (« Ambohimangakely ») ; le point de repère reste visible dans le dossier. */
function lieu(adresse: InfosAdresseTournee | null): string {
  return adresse?.fokontany || 'Adresse non renseignée';
}

/** Nom + type d'acte, en tête de carte : ce que le notaire reconnaît d'un coup d'œil. */
function Identite({ nom, type, theme }: { nom: string; type: string; theme: Theme }) {
  const acte = typeActe(type);
  return (
    <View style={styles.identite}>
      <Text numberOfLines={1} style={[styles.nom, { color: nom ? theme.text : theme.textSecondary }]}>
        {nom || 'Nom non renseigné'}
      </Text>
      <View style={[styles.etiquetteActe, { backgroundColor: acte.fond }]}>
        <MaterialCommunityIcons name={acte.icone} size={13} color={acte.couleur} />
        <Text style={{ color: acte.couleur, fontSize: 12, fontWeight: '700' }}>{acte.libelle}</Text>
      </View>
    </View>
  );
}

function BoutonAppel({ telephone, theme }: { telephone: string | undefined; theme: Theme }) {
  if (!telephone) return null;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`Appeler le ${telephone}`}
      onPress={() => appelerNumero(telephone)}
      style={({ pressed }) => [styles.boutonAppel, { backgroundColor: theme.primary, opacity: pressed ? 0.8 : 1 }]}
    >
      <MaterialCommunityIcons name="phone" size={22} color={theme.primaryText} />
    </Pressable>
  );
}

function CarteAppel({ demande, maintenant, theme }: { demande: DemandeAPlanifier; maintenant: Date; theme: Theme }) {
  const aRappeler = demande.statut === 'VISITE_A_REPLANIFIER';
  // Deux boutons frères dans un simple conteneur : imbriquer le bouton « Appeler »
  // dans la carte cliquable produisait un <button> dans un <button> sur web (HTML invalide).
  return (
    <View
      style={[
        styles.carte,
        {
          backgroundColor: theme.backgroundElement,
          borderColor: theme.border,
          borderLeftColor: aRappeler ? ORANGE : theme.border,
        },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${demande.nomPersonne || 'Dossier'} ${demande.reference}, ${lieu(demande.adresse)}`}
        onPress={() => router.push(`/traitement/${demande.id}`)}
        style={({ pressed }) => [styles.contenuCarte, { opacity: pressed ? 0.6 : 1 }]}
      >
        <Identite nom={demande.nomPersonne} type={demande.type_acte} theme={theme} />
        <Text numberOfLines={1} style={{ color: theme.text }}>
          {lieu(demande.adresse)}
        </Text>
        <View style={styles.ligneBas}>
          {aRappeler ? (
            <View style={[styles.etiquette, { backgroundColor: FOND_ORANGE }]}>
              <MaterialCommunityIcons name="phone-return" size={13} color={ORANGE} />
              <Text style={{ color: ORANGE, fontSize: 12, fontWeight: '700' }}>À rappeler · visite échouée</Text>
            </View>
          ) : (
            <Text style={{ color: theme.textSecondary, fontSize: 13 }}>
              {libelleAttente(demande.depuis, maintenant)}
            </Text>
          )}
          <Text style={[styles.reference, { color: theme.textSecondary }]}>{demande.reference}</Text>
        </View>
      </Pressable>
      <BoutonAppel telephone={demande.adresse?.telephone_sur_place} theme={theme} />
    </View>
  );
}

function CarteVisite({ visite, retard, theme }: { visite: VisitePlanifieeAvecDemande; retard?: string; theme: Theme }) {
  const nonEffectuee = useVisiteNonEffectuee();
  const enRetard = retard !== undefined;
  const ouvrir = () => router.push(`/traitement/${visite.demande_id}`);

  async function pasEuLieu() {
    const ok = await confirmer({
      titre: "La visite n'a pas eu lieu ?",
      message: 'Le dossier repassera dans « À appeler » pour fixer un nouveau rendez-vous avec le client.',
      libelleConfirmer: "Oui, elle n'a pas eu lieu",
    });
    if (!ok) return;
    try {
      await nonEffectuee.mutateAsync({ demandeId: visite.demande_id, visiteId: visite.id });
      notifier.succes('Dossier remis dans « À appeler »');
    } catch {
      notifier.erreur("Impossible d'enregistrer. Vérifiez votre connexion et réessayez.");
    }
  }

  return (
    <View
      style={[
        styles.carte,
        styles.carteVisite,
        {
          backgroundColor: enRetard ? theme.danger + '0D' : theme.backgroundElement,
          borderColor: enRetard ? theme.danger + '55' : theme.border,
          borderLeftColor: enRetard ? theme.danger : theme.primary,
        },
      ]}
    >
      <View style={styles.ligneVisite}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={`${visite.nomPersonne || 'Dossier'} ${visite.demande_reference}, ${heureCourte(visite.creneau)}, ${lieu(visite.adresse)}`}
          onPress={ouvrir}
          style={({ pressed }) => [styles.ligneVisite, { flex: 1, opacity: pressed ? 0.6 : 1 }]}
        >
          <View style={[styles.colonneHeure, { borderRightColor: theme.border }]}>
            <Text style={[styles.heure, { color: enRetard ? theme.danger : theme.text }]}>
              {heureCourte(visite.creneau)}
            </Text>
          </View>
          <View style={styles.contenuCarte}>
            <Identite nom={visite.nomPersonne} type={visite.type_acte} theme={theme} />
            <Text numberOfLines={1} style={{ color: theme.text }}>
              {lieu(visite.adresse)}
            </Text>
            {enRetard ? (
              <Text style={{ color: theme.danger, fontSize: 13, fontWeight: '700' }}>{retard}</Text>
            ) : (
              <Text style={[styles.reference, { color: theme.textSecondary }]}>{visite.demande_reference}</Text>
            )}
          </View>
        </Pressable>
        <BoutonAppel telephone={visite.adresse?.telephone_sur_place} theme={theme} />
      </View>

      {enRetard ? (
        <View style={styles.actionsRetard}>
          <Pressable
            accessibilityRole="button"
            onPress={ouvrir}
            style={({ pressed }) => [styles.action, { backgroundColor: theme.primary, opacity: pressed ? 0.8 : 1 }]}
          >
            <MaterialCommunityIcons name="check" size={18} color={theme.primaryText} />
            <Text style={{ color: theme.primaryText, fontWeight: '700' }}>Faite</Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            disabled={nonEffectuee.isPending}
            onPress={pasEuLieu}
            style={({ pressed }) => [
              styles.action,
              { borderWidth: 1, borderColor: theme.danger, opacity: pressed || nonEffectuee.isPending ? 0.6 : 1 },
            ]}
          >
            {nonEffectuee.isPending ? (
              <ActivityIndicator size="small" color={theme.danger} />
            ) : (
              <MaterialCommunityIcons name="close" size={18} color={theme.danger} />
            )}
            <Text style={{ color: theme.danger, fontWeight: '700' }}>N&apos;a pas eu lieu</Text>
          </Pressable>
        </View>
      ) : null}
    </View>
  );
}

function Vide({ icone, texte, theme }: { icone: NomIcone; texte: string; theme: Theme }) {
  return (
    <View style={styles.vide}>
      <MaterialCommunityIcons name={icone} size={48} color={theme.textSecondary} />
      <Text style={{ color: theme.textSecondary, textAlign: 'center' }}>{texte}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { flexGrow: 1, padding: Spacing.three, gap: Spacing.two, paddingBottom: Spacing.six },
  titre: { fontSize: 26, fontWeight: '800', marginBottom: Spacing.one },
  segments: { flexDirection: 'row', borderRadius: 14, padding: 4, gap: 4, marginBottom: Spacing.one },
  segment: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    borderRadius: 11,
    paddingHorizontal: Spacing.two,
  },
  compteur: {
    minWidth: 22,
    height: 22,
    borderRadius: 11,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 6,
  },
  vide: { alignItems: 'center', gap: Spacing.two, paddingVertical: Spacing.five },
  groupe: { gap: Spacing.two },
  enteteJour: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two, marginTop: Spacing.two },
  jour: { fontSize: 13, fontWeight: '800', textTransform: 'uppercase' },
  traitJour: { flex: 1, height: StyleSheet.hairlineWidth * 2 },
  carte: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: 16,
    borderWidth: 1,
    borderLeftWidth: 5,
    padding: Spacing.three,
  },
  carteVisite: { flexDirection: 'column', alignItems: 'stretch' },
  ligneVisite: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  colonneHeure: {
    width: 74,
    alignSelf: 'stretch',
    justifyContent: 'center',
    borderRightWidth: 1,
    paddingRight: Spacing.two,
  },
  heure: { fontSize: 15, fontWeight: '800' },
  contenuCarte: { flex: 1, minWidth: 0, gap: 3 },
  identite: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  nom: { flexShrink: 1, fontSize: 16, fontWeight: '800' },
  etiquetteActe: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 3,
    borderRadius: 999,
    paddingHorizontal: 7,
    paddingVertical: 2,
  },
  ligneBas: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: Spacing.two,
    marginTop: 2,
  },
  etiquette: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    borderRadius: 999,
    paddingHorizontal: 8,
    paddingVertical: 2,
  },
  reference: { fontSize: 12, fontWeight: '600' },
  boutonAppel: { width: 48, height: 48, borderRadius: 24, alignItems: 'center', justifyContent: 'center' },
  actionsRetard: { flexDirection: 'row', gap: Spacing.two },
  action: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    minHeight: 44,
    borderRadius: 12,
  },
});
