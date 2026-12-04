import { MaterialCommunityIcons } from '@expo/vector-icons';
import * as ImagePicker from 'expo-image-picker';
import { Image, Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';
import { notifier } from '@/lib/retours';
import { useNouvelleDemandeStore, type DocumentBrouillon } from '@/stores/nouvelleDemandeStore';

export const CODE_PIECE_CIN = 'cin_demandeur';

export const FACES_CIN = [
  { cle: 'recto', libelle: 'CIN – recto' },
  { cle: 'verso', libelle: 'CIN – verso' },
] as const;
type FaceCIN = (typeof FACES_CIN)[number];

const OPTIONS: ImagePicker.ImagePickerOptions = { mediaTypes: ['images'], quality: 0.6 };

/**
 * Photo de la CIN du demandeur, recto et verso, facultative. Rien n'est envoyé
 * avant « Envoyer ma demande » : les images restent dans le brouillon local.
 * Le notaire pourra les imprimer avec la procuration avant sa visite.
 */
export function SectionCIN() {
  const theme = useTheme();
  const documents = useNouvelleDemandeStore((s) => s.etape4);

  return (
    <View style={[styles.section, { backgroundColor: theme.backgroundElement }]}>
      <View style={styles.entete}>
        <Text style={[styles.titre, { color: theme.text }]}>Votre CIN</Text>
        <Text style={[styles.facultatif, { color: theme.textSecondary, backgroundColor: theme.backgroundSelected }]}>
          Facultatif
        </Text>
      </View>
      <Text style={{ color: theme.textSecondary, fontSize: 13 }}>
        Une photo de votre carte d&apos;identité permet au notaire de préparer la procuration avant sa visite.
      </Text>
      <View style={styles.faces}>
        {FACES_CIN.map((face) => (
          <Face key={face.cle} face={face} document={documents.find((d) => d.typePieceLibelle === face.libelle)} />
        ))}
      </View>
    </View>
  );
}

function Face({ face, document }: { face: FaceCIN; document?: DocumentBrouillon }) {
  const theme = useTheme();
  const ajouterDocument = useNouvelleDemandeStore((s) => s.ajouterDocument);
  const retirerDocument = useNouvelleDemandeStore((s) => s.retirerDocument);

  async function choisir(source: 'camera' | 'galerie') {
    const permission =
      source === 'camera'
        ? await ImagePicker.requestCameraPermissionsAsync()
        : await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (!permission.granted) {
      notifier.erreur('Autorisez l’accès dans les réglages du téléphone pour joindre une photo.');
      return;
    }
    const resultat =
      source === 'camera'
        ? await ImagePicker.launchCameraAsync(OPTIONS)
        : await ImagePicker.launchImageLibraryAsync(OPTIONS);
    const image = resultat.canceled ? undefined : resultat.assets[0];
    if (!image) return;

    const extension = image.mimeType === 'image/png' ? 'png' : 'jpg';
    ajouterDocument({
      typePieceCode: CODE_PIECE_CIN,
      typePieceLibelle: face.libelle,
      uri: image.uri,
      nomFichier: `cin-${face.cle}.${extension}`,
      mimeType: image.mimeType ?? 'image/jpeg',
    });
  }

  if (document) {
    return (
      <View style={styles.face}>
        <Image
          source={{ uri: document.uri }}
          style={[styles.apercu, { borderColor: theme.border }]}
          resizeMode="cover"
        />
        <View style={styles.legende}>
          <Text style={{ color: theme.text, fontWeight: '600', flex: 1 }}>
            {face.cle === 'recto' ? 'Recto' : 'Verso'}
          </Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`Retirer le ${face.cle}`}
            onPress={() => retirerDocument(document.id)}
            hitSlop={10}
          >
            <Text style={{ color: theme.danger, fontWeight: '600' }}>Retirer</Text>
          </Pressable>
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.face, styles.vide, { borderColor: theme.border }]}>
      <MaterialCommunityIcons name="card-account-details-outline" size={28} color={theme.textSecondary} />
      <Text style={{ color: theme.text, fontWeight: '600' }}>{face.cle === 'recto' ? 'Recto' : 'Verso'}</Text>
      {Platform.OS !== 'web' ? (
        <BoutonAjout icone="camera-outline" libelle="Photo" onPress={() => void choisir('camera')} />
      ) : null}
      <BoutonAjout
        icone="image-outline"
        libelle={Platform.OS === 'web' ? 'Choisir une image' : 'Galerie'}
        onPress={() => void choisir('galerie')}
      />
    </View>
  );
}

function BoutonAjout({
  icone,
  libelle,
  onPress,
}: {
  icone: 'camera-outline' | 'image-outline';
  libelle: string;
  onPress: () => void;
}) {
  const theme = useTheme();
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.boutonAjout, { borderColor: theme.primary, opacity: pressed ? 0.7 : 1 }]}
    >
      <MaterialCommunityIcons name={icone} size={18} color={theme.primary} />
      <Text style={{ color: theme.primary, fontWeight: '600', fontSize: 13 }}>{libelle}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  section: { borderRadius: 12, padding: Spacing.three, gap: Spacing.two },
  entete: { flexDirection: 'row', alignItems: 'center', gap: Spacing.two },
  titre: { fontWeight: '700', flex: 1 },
  facultatif: {
    fontSize: 12,
    fontWeight: '600',
    paddingHorizontal: Spacing.two,
    paddingVertical: 2,
    borderRadius: 8,
    overflow: 'hidden',
  },
  faces: { flexDirection: 'row', gap: Spacing.two, marginTop: Spacing.one },
  face: { flex: 1, gap: Spacing.one },
  vide: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderRadius: 12,
    padding: Spacing.two,
    minHeight: 150,
  },
  apercu: { width: '100%', aspectRatio: 1.58, borderRadius: 10, borderWidth: 1 },
  legende: { flexDirection: 'row', alignItems: 'center' },
  boutonAjout: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 4,
    alignSelf: 'stretch',
    minHeight: 36,
    borderWidth: 1,
    borderRadius: 8,
  },
});
