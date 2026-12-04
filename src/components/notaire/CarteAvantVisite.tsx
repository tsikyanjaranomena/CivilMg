import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useQuery } from '@tanstack/react-query';
import { useState } from 'react';
import { ActivityIndicator, Image, StyleSheet, Text, View } from 'react-native';

import type { DossierComplet } from '@/api/demandes.api';
import { obtenirUrlSigneeDocument } from '@/api/documents.api';
import { recupererProfil } from '@/api/profiles.api';
import { Bouton } from '@/components/ui/Bouton';
import { ETUDE } from '@/constants/etude';
import { Spacing } from '@/constants/theme';
import { genererFicheVisite, nomFichierFicheVisite } from '@/domain/ficheVisite';
import { useTheme } from '@/hooks/use-theme';
import { notifier } from '@/lib/retours';
import { messageErreurGenerique } from '@/lib/erreurs';
import { imageEnDataUri, imprimerDocument } from '@/lib/impression';

/** Photos de CIN jointes par le client, repérées par leur nom de fichier (cin-recto / cin-verso). */
function photosCIN(documents: DossierComplet['documents']) {
  return documents
    .map((doc) => ({
      doc,
      face: /cin-(recto|verso)/.exec(doc.fichier_path)?.[1],
    }))
    .filter((x): x is { doc: (typeof documents)[number]; face: string } => !!x.face)
    .sort((a, b) => (a.face === 'recto' ? 0 : 1) - (b.face === 'recto' ? 0 : 1));
}

/**
 * Carte « Avant la visite » du notaire : photos de la CIN si le client les a
 * jointes, et impression de la fiche du dossier avec la procuration pré-remplie.
 */
export function CarteAvantVisite({ dossier }: { dossier: DossierComplet }) {
  const theme = useTheme();
  const [enImpression, setEnImpression] = useState(false);
  const photos = photosCIN(dossier.documents);

  const urls = useQuery({
    queryKey: ['urls-cin', dossier.demande.id, photos.map((p) => p.doc.id).join(',')],
    queryFn: () => Promise.all(photos.map((p) => obtenirUrlSigneeDocument(p.doc.fichier_path))),
    enabled: photos.length > 0,
    staleTime: 4 * 60_000, // les URL signées expirent au bout de 5 min
  });

  // Aucun `await` avant imprimerDocument : sur web, la fenêtre d'impression
  // doit s'ouvrir pendant le clic pour ne pas être bloquée.
  async function imprimer() {
    setEnImpression(true);
    const { demande, personne, adresse, visite } = dossier;
    try {
      await imprimerDocument(nomFichierFicheVisite(demande.reference), async () => {
        const [demandeur, images] = await Promise.all([
          recupererProfil(demande.demandeur_id),
          Promise.all(
            photos.map(async (p) => ({
              libelle: p.face === 'recto' ? 'CIN – recto' : 'CIN – verso',
              dataUri: await imageEnDataUri(await obtenirUrlSigneeDocument(p.doc.fichier_path)),
            })),
          ),
        ]);
        return genererFicheVisite({
          reference: demande.reference,
          typeActe: demande.type_acte,
          nombreCopies: demande.nombre_copies,
          motif: demande.motif,
          personne: personne && {
            nom: personne.nom,
            prenoms: personne.prenoms,
            dateEvenement: personne.date_evenement,
            lieuEvenement: personne.lieu_evenement,
            nomPere: personne.nom_pere,
            nomMere: personne.nom_mere,
            pourSoiMeme: demande.pour_soi_meme,
          },
          demandeur: demandeur && {
            nom: demandeur.nom,
            telephone: demandeur.telephone,
            cin: demandeur.cin,
          },
          adresse: adresse && {
            fokontany: adresse.fokontany,
            district: adresse.district,
            pointsDeRepere: adresse.points_de_repere,
            telephone: adresse.telephone_sur_place,
          },
          visite: visite && {
            date: visite.date_planifiee,
            creneau: visite.creneau,
          },
          imagesCIN: images,
          etude: {
            nom: ETUDE.nom,
            siege: ETUDE.siege,
            telephone: ETUDE.telephone,
          },
          dateImpression: new Date(),
        });
      });
    } catch (erreur) {
      notifier.erreur(`Impression impossible. ${messageErreurGenerique(erreur)}`);
    } finally {
      setEnImpression(false);
    }
  }

  return (
    <View style={[styles.carte, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
      <View style={styles.titre}>
        <MaterialCommunityIcons name="printer-outline" size={20} color={theme.primary} />
        <Text style={{ color: theme.text, fontWeight: '700', fontSize: 16 }}>Avant la visite</Text>
      </View>
      <Text style={{ color: theme.textSecondary, fontSize: 13 }}>
        Imprimez la fiche du dossier, la CIN du client et la procuration pré-remplie à faire signer.
      </Text>

      {photos.length > 0 ? (
        <View style={styles.photos}>
          {photos.map((p, index) => (
            <View key={p.doc.id} style={{ flex: 1, gap: 2 }}>
              <PhotoCIN uri={urls.data?.[index]} echec={urls.isError} />
              <Text
                style={{
                  color: theme.textSecondary,
                  fontSize: 12,
                  textAlign: 'center',
                }}
              >
                {p.face === 'recto' ? 'Recto' : 'Verso'}
              </Text>
            </View>
          ))}
        </View>
      ) : (
        <View style={[styles.note, { backgroundColor: theme.backgroundSelected }]}>
          <MaterialCommunityIcons name="card-account-details-outline" size={18} color={theme.textSecondary} />
          <Text style={{ color: theme.textSecondary, fontSize: 13, flex: 1 }}>
            Le client n&apos;a pas joint sa CIN : pensez à en faire une copie sur place.
          </Text>
        </View>
      )}

      <Bouton
        titre="Imprimer CIN et procuration"
        icone="printer-outline"
        variante="secondaire"
        onPress={() => void imprimer()}
        enChargement={enImpression}
      />
    </View>
  );
}

/**
 * Une face de la CIN : indicateur de chargement tant que l'URL signée n'est pas
 * obtenue puis tant que l'image elle-même n'est pas téléchargée.
 */
function PhotoCIN({ uri, echec }: { uri?: string; echec: boolean }) {
  const theme = useTheme();
  const [chargee, setChargee] = useState(false);
  const [erreur, setErreur] = useState(false);
  const enEchec = echec || erreur;

  return (
    <View
      style={[
        styles.photo,
        {
          borderColor: theme.border,
          backgroundColor: theme.backgroundSelected,
        },
      ]}
    >
      {uri && !erreur ? (
        <Image
          source={{ uri }}
          style={StyleSheet.absoluteFill}
          resizeMode="cover"
          onLoad={() => setChargee(true)}
          onError={() => setErreur(true)}
        />
      ) : null}
      {!chargee ? (
        <View style={styles.surcouche}>
          {enEchec ? (
            <>
              <MaterialCommunityIcons name="image-broken-variant" size={22} color={theme.textSecondary} />
              <Text style={{ color: theme.textSecondary, fontSize: 11 }}>Image indisponible</Text>
            </>
          ) : (
            <>
              <ActivityIndicator color={theme.primary} />
              <Text style={{ color: theme.textSecondary, fontSize: 11 }}>Chargement…</Text>
            </>
          )}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  surcouche: {
    position: 'absolute',
    top: 0,
    right: 0,
    bottom: 0,
    left: 0,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
  },
  carte: {
    borderRadius: 16,
    borderWidth: 1,
    padding: Spacing.three,
    gap: Spacing.two,
  },
  titre: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  photos: { flexDirection: 'row', gap: Spacing.two },
  photo: {
    width: '100%',
    aspectRatio: 1.58,
    borderRadius: 8,
    borderWidth: 1,
    overflow: 'hidden',
  },
  note: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderRadius: 10,
    padding: Spacing.two,
  },
});
