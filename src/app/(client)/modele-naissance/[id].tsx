import { zodResolver } from '@hookform/resolvers/zod';
import { Redirect, router, useLocalSearchParams } from 'expo-router';
import { Controller, useForm } from 'react-hook-form';
import { ScrollView, StyleSheet, Text } from 'react-native';

import { estTitreEnDouble } from '@/api/modelesNaissance.api';
import { Bouton } from '@/components/ui/Bouton';
import { ChampTexte } from '@/components/ui/ChampTexte';
import { ChargementPleinEcran } from '@/components/ui/ChargementPleinEcran';
import { PageAvecRetour } from '@/components/ui/PageAvecRetour';
import { Spacing } from '@/constants/theme';
import {
  INFOS_VIDES,
  TITRE_MODELE_MAX,
  modeleNaissanceSchema,
  titreDejaPris,
  type ModeleNaissance,
  type ModeleNaissanceFormValues,
} from '@/domain/modelesNaissance';
import { useModelesNaissance, useModelesNaissanceMutations } from '@/hooks/queries/useModelesNaissance';
import { useTheme } from '@/hooks/use-theme';
import { messageErreurGenerique } from '@/lib/erreurs';
import { confirmer, notifier } from '@/lib/retours';

const MESSAGE_TITRE_PRIS = 'Ce nom est déjà utilisé. Choisissez-en un autre.';

/** Création (`/modele-naissance/nouveau`) ou modification d'infos de naissance enregistrées. */
export default function EcranModeleNaissance() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data: modeles, isLoading } = useModelesNaissance();

  if (isLoading || !modeles) return <ChargementPleinEcran />;

  const creation = id === 'nouveau';
  const modele = creation ? undefined : modeles.find((m) => m.id === id);
  // Modèle supprimé entre-temps (ou lien invalide).
  if (!creation && !modele) return <Redirect href="/profil" />;

  return <FormulaireModele key={modele?.id ?? 'nouveau'} modele={modele} modeles={modeles} />;
}

function FormulaireModele({ modele, modeles }: { modele?: ModeleNaissance; modeles: ModeleNaissance[] }) {
  const theme = useTheme();
  const { creer, modifier, supprimer } = useModelesNaissanceMutations();
  const enCours = creer.isPending || modifier.isPending || supprimer.isPending;

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<ModeleNaissanceFormValues>({
    resolver: zodResolver(modeleNaissanceSchema),
    defaultValues: modele ? { titre: modele.titre, ...modele.infos } : { titre: '', ...INFOS_VIDES },
  });

  async function onSubmit({ titre, ...infos }: ModeleNaissanceFormValues) {
    if (titreDejaPris(titre, modeles, modele?.id)) {
      setError('titre', { message: MESSAGE_TITRE_PRIS });
      return;
    }
    try {
      if (modele) await modifier.mutateAsync({ id: modele.id, titre, infos });
      else await creer.mutateAsync({ titre, infos });
      router.back();
      notifier.succes(modele ? 'Modifications enregistrées' : `Infos « ${titre.trim()} » enregistrées`);
    } catch (e) {
      if (estTitreEnDouble(e)) setError('titre', { message: MESSAGE_TITRE_PRIS });
      else notifier.erreur(messageErreurGenerique(e));
    }
  }

  async function onSupprimer() {
    if (!modele) return;
    const ok = await confirmer({
      titre: 'Supprimer ces infos ?',
      message: `« ${modele.titre} » ne sera plus proposé pour pré-remplir vos demandes.`,
      libelleConfirmer: 'Supprimer',
      destructif: true,
    });
    if (!ok) return;
    try {
      await supprimer.mutateAsync(modele.id);
      router.back();
      notifier.succes(`« ${modele.titre} » supprimé`);
    } catch (e) {
      notifier.erreur(messageErreurGenerique(e));
    }
  }

  return (
    <PageAvecRetour titre={modele ? modele.titre : 'Nouvelles infos de naissance'}>
      <ScrollView
        contentContainerStyle={[styles.conteneur, { backgroundColor: theme.background }]}
        keyboardShouldPersistTaps="handled"
      >
        <Controller
          control={control}
          name="titre"
          render={({ field }) => (
            <ChampTexte
              etiquette="Nom de ces informations"
              placeholder="Ex : Moi, Grande sœur Lily"
              maxLength={TITRE_MODELE_MAX}
              value={field.value}
              onChangeText={field.onChange}
              erreur={errors.titre?.message}
            />
          )}
        />

        <Text style={[styles.intertitre, { color: theme.text }]}>Enfant</Text>
        <Text style={{ color: theme.textSecondary, fontSize: 13, marginTop: -Spacing.two }}>
          Prénoms et date de naissance se saisissent à chaque demande. Les champs ci-dessous sont facultatifs.
        </Text>
        <Controller
          control={control}
          name="nom"
          render={({ field }) => (
            <ChampTexte
              etiquette="Nom de famille"
              value={field.value}
              onChangeText={field.onChange}
              erreur={errors.nom?.message}
            />
          )}
        />
        <Controller
          control={control}
          name="lieuEvenement"
          render={({ field }) => (
            <ChampTexte etiquette="Lieu de naissance" value={field.value} onChangeText={field.onChange} />
          )}
        />

        <Text style={[styles.intertitre, { color: theme.text }]}>Parents</Text>
        <Controller
          control={control}
          name="nomPere"
          render={({ field }) => <ChampTexte etiquette="Nom du père" value={field.value} onChangeText={field.onChange} />}
        />
        <Controller
          control={control}
          name="nomMere"
          render={({ field }) => (
            <ChampTexte etiquette="Nom de la mère" value={field.value} onChangeText={field.onChange} />
          )}
        />

        <Bouton
          titre="Enregistrer"
          icone="content-save-outline"
          onPress={handleSubmit(onSubmit)}
          enChargement={creer.isPending || modifier.isPending}
          desactive={enCours}
        />
        {modele ? (
          <Bouton
            titre="Supprimer"
            icone="trash-can-outline"
            variante="danger"
            onPress={onSupprimer}
            enChargement={supprimer.isPending}
            desactive={enCours}
          />
        ) : null}
      </ScrollView>
    </PageAvecRetour>
  );
}

const styles = StyleSheet.create({
  conteneur: { flexGrow: 1, padding: Spacing.four, gap: Spacing.three },
  intertitre: { fontSize: 17, fontWeight: '700', marginTop: Spacing.two },
});
