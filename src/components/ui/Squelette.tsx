import { useEffect, useState } from 'react';
import { ActivityIndicator, Animated, StyleSheet, Text, View, type DimensionValue } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Pulsation partagée : les blocs gris « respirent » pour montrer que ça charge. */
function usePulsation() {
  const [opacite] = useState(() => new Animated.Value(0.45));
  useEffect(() => {
    const boucle = Animated.loop(
      Animated.sequence([
        Animated.timing(opacite, { toValue: 1, duration: 700, useNativeDriver: true }),
        Animated.timing(opacite, { toValue: 0.45, duration: 700, useNativeDriver: true }),
      ]),
    );
    boucle.start();
    return () => boucle.stop();
  }, [opacite]);
  return opacite;
}

export function Bloc({
  largeur = '100%',
  hauteur = 14,
  rayon = 6,
  opacite,
}: {
  largeur?: DimensionValue;
  hauteur?: number;
  rayon?: number;
  opacite: Animated.Value;
}) {
  const theme = useTheme();
  return (
    <Animated.View
      style={{ width: largeur, height: hauteur, borderRadius: rayon, backgroundColor: theme.backgroundSelected, opacity: opacite }}
    />
  );
}

function Libelle({ texte }: { texte: string }) {
  const theme = useTheme();
  return (
    <View style={styles.libelle} accessibilityRole="progressbar" accessibilityLabel={texte}>
      <ActivityIndicator size="small" color={theme.primary} />
      <Text style={{ color: theme.textSecondary, fontSize: 14 }}>{texte}</Text>
    </View>
  );
}

/** Cartes fantômes à la place d'une liste qui charge (dossiers, visites…). */
export function SqueletteListe({ nombre = 4, texte = 'Chargement…' }: { nombre?: number; texte?: string }) {
  const theme = useTheme();
  const opacite = usePulsation();
  return (
    <View style={styles.liste}>
      <Libelle texte={texte} />
      {Array.from({ length: nombre }, (_, i) => (
        <View key={i} style={[styles.carte, { backgroundColor: theme.backgroundElement, borderColor: theme.border }]}>
          <Bloc opacite={opacite} largeur={44} hauteur={44} rayon={12} />
          <View style={{ flex: 1, gap: Spacing.two }}>
            <Bloc opacite={opacite} largeur="60%" hauteur={16} />
            <Bloc opacite={opacite} largeur="40%" hauteur={12} />
          </View>
        </View>
      ))}
    </View>
  );
}

/** Contenu fantôme d'une page de dossier (en-tête, étapes, blocs d'infos). */
export function SqueletteDossier() {
  const theme = useTheme();
  const opacite = usePulsation();
  const carte = [styles.carteDossier, { backgroundColor: theme.backgroundElement, borderColor: theme.border }];
  return (
    <View style={styles.dossier}>
      <View style={[carte, { flexDirection: 'row', alignItems: 'center', gap: Spacing.three }]}>
        <Bloc opacite={opacite} largeur={56} hauteur={56} rayon={14} />
        <View style={{ flex: 1, gap: Spacing.two }}>
          <Bloc opacite={opacite} largeur="70%" hauteur={18} />
          <Bloc opacite={opacite} largeur="50%" hauteur={12} />
          <Bloc opacite={opacite} largeur={90} hauteur={22} rayon={11} />
        </View>
      </View>
      <Libelle texte="Chargement du dossier…" />
      {[0, 1].map((i) => (
        <View key={i} style={[carte, { gap: Spacing.two }]}>
          <Bloc opacite={opacite} largeur="40%" hauteur={16} />
          <Bloc opacite={opacite} />
          <Bloc opacite={opacite} largeur="80%" />
          <Bloc opacite={opacite} largeur="65%" />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  liste: { gap: Spacing.two },
  libelle: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: Spacing.two, paddingVertical: Spacing.two },
  carte: { flexDirection: 'row', alignItems: 'center', gap: Spacing.three, borderRadius: 16, borderWidth: 1, padding: Spacing.three },
  dossier: { padding: Spacing.three, gap: Spacing.three },
  carteDossier: { borderRadius: 16, borderWidth: 1, padding: Spacing.three },
});
