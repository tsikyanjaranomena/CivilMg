import DateTimePicker from '@react-native-community/datetimepicker';
import { useState } from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';

import { ChampTexte } from '@/components/ui/ChampTexte';
import { MinTouchTarget, Spacing } from '@/constants/theme';
import { normaliserHeure } from '@/domain/validation/visiteSchema';
import { useTheme } from '@/hooks/use-theme';

interface ChampHeureProps {
  etiquette: string;
  /** Format « 9h00 » / « 14h30 » (vide tant que rien n'est choisi). */
  valeur: string;
  onChangement: (valeur: string) => void;
  /** Ouvre le sélecteur (ou place le curseur, sur web) dès l'affichage du champ. */
  ouvrirAuMontage?: boolean;
}

/** Date du jour à l'heure « 9h30 » donnée, pour pré-positionner le sélecteur natif. */
function versDate(valeur: string): Date {
  const date = new Date();
  const heure = normaliserHeure(valeur);
  if (heure) {
    const [h, m] = heure.split('h').map(Number);
    date.setHours(h, m, 0, 0);
  }
  return date;
}

export function ChampHeure({ etiquette, valeur, onChangement, ouvrirAuMontage }: ChampHeureProps) {
  const theme = useTheme();
  const [ouvert, setOuvert] = useState(!!ouvrirAuMontage);

  // Pas de sélecteur natif sur web : saisie libre, normalisée en « 9h00 » en quittant le champ.
  if (Platform.OS === 'web') {
    const erreur = valeur.trim() && !normaliserHeure(valeur) ? 'Format attendu : 9h00 ou 14h30.' : undefined;
    return (
      <ChampTexte
        etiquette={etiquette}
        placeholder="Ex : 9h30"
        value={valeur}
        onChangeText={onChangement}
        onBlur={() => onChangement(normaliserHeure(valeur) ?? valeur)}
        autoFocus={ouvrirAuMontage}
        erreur={erreur}
      />
    );
  }

  return (
    <View style={styles.conteneur}>
      <Text style={[styles.etiquette, { color: theme.text }]}>{etiquette}</Text>
      <Pressable
        accessibilityRole="button"
        onPress={() => setOuvert(true)}
        style={[styles.champ, { borderColor: theme.border, backgroundColor: theme.backgroundElement }]}
      >
        <Text style={{ color: valeur ? theme.text : theme.textSecondary, fontSize: 16 }}>
          {valeur || 'Sélectionner une heure'}
        </Text>
      </Pressable>

      {ouvert ? (
        <DateTimePicker
          value={versDate(valeur)}
          mode="time"
          is24Hour
          onChange={(evenement, heureSelectionnee) => {
            setOuvert(Platform.OS === 'ios');
            if (evenement.type === 'set' && heureSelectionnee) {
              const minutes = String(heureSelectionnee.getMinutes()).padStart(2, '0');
              onChangement(`${heureSelectionnee.getHours()}h${minutes}`);
            }
          }}
        />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  conteneur: { gap: Spacing.one },
  etiquette: { fontSize: 15, fontWeight: '600' },
  champ: {
    minHeight: MinTouchTarget,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: Spacing.three,
    justifyContent: 'center',
  },
});
