import { MaterialCommunityIcons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { estTitreEnDouble } from '@/api/modelesNaissance.api';
import { Bouton, type NomIcone } from '@/components/ui/Bouton';
import { ChampTexte } from '@/components/ui/ChampTexte';
import { ETUDE } from '@/constants/etude';
import { Spacing } from '@/constants/theme';
import {
  TITRE_MODELE_MAX,
  resumerModele,
  suggererTitre,
  titreDejaPris,
  titreModeleSchema,
  type InfosNaissance,
} from '@/domain/modelesNaissance';
import { FRAIS, formaterAriary } from '@/domain/paiement';
import { useModelesNaissance, useModelesNaissanceMutations } from '@/hooks/queries/useModelesNaissance';
import { useTheme } from '@/hooks/use-theme';
import { messageErreurGenerique } from '@/lib/erreurs';

type Theme = ReturnType<typeof useTheme>;

const MESSAGE_TITRE_PRIS = 'Ce nom est déjà utilisé. Choisissez-en un autre.';

interface Props {
  demandeId: string;
  reference: string;
  /** Infos de naissance encore jamais enregistrées : on propose de les sauvegarder. */
  aEnregistrer?: { infos: InfosNaissance; prenoms?: string } | null;
}

/**
 * Écran affiché juste après l'envoi d'une demande : confirmation, prochaines
 * étapes, et — pour une naissance aux infos nouvelles — proposition de les
 * enregistrer pour pré-remplir les prochaines demandes.
 */
export function EcranDemandeEnvoyee({ demandeId, reference, aEnregistrer }: Props) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();

  return (
    <ScrollView
      style={{ backgroundColor: theme.background }}
      contentContainerStyle={[
        styles.conteneur,
        { paddingTop: insets.top + Spacing.five, paddingBottom: insets.bottom + Spacing.four },
      ]}
      keyboardShouldPersistTaps="handled"
    >
      <View style={styles.succes}>
        <View style={[styles.pastilleSucces, { backgroundColor: theme.backgroundSelected }]}>
          <MaterialCommunityIcons name="check-circle" size={52} color={theme.success} />
        </View>
        <Text style={[styles.titre, { color: theme.text }]}>Demande envoyée</Text>
        <View style={[styles.reference, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
          <Text style={{ color: theme.textSecondary, fontSize: 13 }}>N° de dossier</Text>
          <Text selectable style={{ color: theme.text, fontSize: 18, fontWeight: '800', letterSpacing: 0.5 }}>
            {reference}
          </Text>
        </View>
      </View>

      <View style={[styles.carte, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
        <Text style={[styles.sousTitre, { color: theme.text }]}>Et maintenant ?</Text>
        <Etape
          icone="phone-in-talk"
          titre="Le notaire vous appelle"
          detail={`${ETUDE.durees.appel}, pour fixer le jour de sa visite.`}
          theme={theme}
        />
        <Etape
          icone="home-account"
          titre="Il vient chez vous"
          detail={`Vous signez la procuration et réglez ${formaterAriary(FRAIS.visite)}.`}
          theme={theme}
        />
        <Etape
          icone="file-certificate-outline"
          titre="Il vous remet votre acte"
          detail={`Contre ${formaterAriary(FRAIS.remise)}. Vous suivez chaque étape dans l'app.`}
          theme={theme}
          derniere
        />
      </View>

      {aEnregistrer ? <CarteEnregistrement infos={aEnregistrer.infos} prenoms={aEnregistrer.prenoms} /> : null}

      <View style={styles.boutons}>
        <Bouton
          titre="Suivre mon dossier"
          icone="folder-eye-outline"
          onPress={() => router.replace(`/dossier/${demandeId}`)}
        />
        <Bouton titre="Retour à l'accueil" variante="secondaire" onPress={() => router.replace('/accueil')} />
      </View>
    </ScrollView>
  );
}

function Etape({
  icone,
  titre,
  detail,
  derniere,
  theme,
}: {
  icone: NomIcone;
  titre: string;
  detail: string;
  derniere?: boolean;
  theme: Theme;
}) {
  return (
    <View style={styles.etape}>
      <View style={{ alignItems: 'center' }}>
        <View style={[styles.pastille, { backgroundColor: theme.backgroundSelected }]}>
          <MaterialCommunityIcons name={icone} size={20} color={theme.primary} />
        </View>
        {derniere ? null : <View style={[styles.trait, { backgroundColor: theme.border }]} />}
      </View>
      <View style={{ flex: 1, gap: 2, paddingBottom: derniere ? 0 : Spacing.three }}>
        <Text style={{ color: theme.text, fontWeight: '700' }}>{titre}</Text>
        <Text style={{ color: theme.textSecondary, fontSize: 13 }}>{detail}</Text>
      </View>
    </View>
  );
}

function CarteEnregistrement({ infos, prenoms }: { infos: InfosNaissance; prenoms?: string }) {
  const theme = useTheme();
  const { data: modeles = [] } = useModelesNaissance();
  const { creer } = useModelesNaissanceMutations();
  const [titre, setTitre] = useState(() => suggererTitre(infos, prenoms));
  const [erreur, setErreur] = useState<string | undefined>();
  const [enregistreSous, setEnregistreSous] = useState<string | null>(null);
  const [masquee, setMasquee] = useState(false);

  if (masquee) return null;

  async function enregistrer() {
    const verification = titreModeleSchema.safeParse(titre);
    if (!verification.success) {
      setErreur(verification.error.issues[0]?.message);
      return;
    }
    if (titreDejaPris(verification.data, modeles)) {
      setErreur(MESSAGE_TITRE_PRIS);
      return;
    }
    try {
      await creer.mutateAsync({ titre: verification.data, infos });
      setEnregistreSous(verification.data);
    } catch (e) {
      setErreur(estTitreEnDouble(e) ? MESSAGE_TITRE_PRIS : messageErreurGenerique(e));
    }
  }

  const carte = [styles.carte, { backgroundColor: theme.backgroundElement, borderColor: theme.border }];

  // Une fois enregistrée, la carte se transforme en confirmation, sur place.
  if (enregistreSous) {
    return (
      <View style={[carte, styles.carteOk, { borderColor: theme.success }]}>
        <MaterialCommunityIcons name="check-decagram" size={24} color={theme.success} />
        <View style={{ flex: 1, gap: 2 }}>
          <Text style={{ color: theme.text, fontWeight: '700' }}>Infos enregistrées sous « {enregistreSous} »</Text>
          <Text style={{ color: theme.textSecondary, fontSize: 13 }}>
            Elles vous seront proposées à votre prochaine demande. Modifiables depuis votre profil.
          </Text>
        </View>
      </View>
    );
  }

  return (
    <View style={carte}>
      <View style={styles.enteteCarte}>
        <MaterialCommunityIcons name="lightning-bolt-outline" size={20} color={theme.primary} />
        <Text style={[styles.sousTitre, { color: theme.text, flex: 1 }]}>Gagnez du temps la prochaine fois</Text>
      </View>
      <Text style={{ color: theme.textSecondary }}>
        Enregistrez ces infos pour pré-remplir vos prochaines demandes (un frère, une sœur, des jumeaux…).
      </Text>
      <View style={[styles.resume, { backgroundColor: theme.backgroundSelected }]}>
        <Text style={{ color: theme.text }}>{resumerModele(infos)}</Text>
      </View>
      <ChampTexte
        etiquette="Nom de ces informations"
        placeholder="Ex : Moi, Grande sœur Lily"
        value={titre}
        onChangeText={(texte) => {
          setTitre(texte);
          setErreur(undefined);
        }}
        maxLength={TITRE_MODELE_MAX}
        erreur={erreur}
      />
      <Bouton
        titre="Enregistrer"
        icone="content-save-outline"
        variante="secondaire"
        onPress={enregistrer}
        enChargement={creer.isPending}
      />
      <Text
        accessibilityRole="button"
        onPress={() => setMasquee(true)}
        style={{ color: theme.textSecondary, textAlign: 'center', fontWeight: '600', paddingVertical: Spacing.one }}
      >
        Pas maintenant
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { flexGrow: 1, paddingHorizontal: Spacing.four, gap: Spacing.four },
  succes: { alignItems: 'center', gap: Spacing.two },
  pastilleSucces: { width: 88, height: 88, borderRadius: 44, alignItems: 'center', justifyContent: 'center' },
  titre: { fontSize: 24, fontWeight: '800' },
  reference: {
    alignItems: 'center',
    borderRadius: 12,
    borderWidth: 1,
    paddingVertical: Spacing.two,
    paddingHorizontal: Spacing.four,
  },
  carte: { borderRadius: 16, borderWidth: 1, padding: Spacing.three, gap: Spacing.three },
  carteOk: { flexDirection: 'row', alignItems: 'center', borderWidth: 1.5 },
  enteteCarte: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  sousTitre: { fontSize: 17, fontWeight: '700' },
  etape: { flexDirection: 'row', gap: Spacing.three },
  pastille: { width: 36, height: 36, borderRadius: 18, alignItems: 'center', justifyContent: 'center' },
  trait: { width: 2, flex: 1, marginTop: 4 },
  resume: { borderRadius: 10, padding: Spacing.two },
  boutons: { gap: Spacing.two },
});
