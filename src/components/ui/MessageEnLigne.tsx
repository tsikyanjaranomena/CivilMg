import { MaterialCommunityIcons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

/** Message affiché dans la page, juste au-dessus de l'action concernée (erreur d'envoi, champ manquant…). */
export function MessageEnLigne({ type = 'erreur', texte }: { type?: 'erreur' | 'info'; texte: string }) {
  const theme = useTheme();
  const couleur = type === 'erreur' ? theme.danger : theme.primary;
  return (
    <View
      accessibilityRole="alert"
      accessibilityLiveRegion="polite"
      style={[styles.message, { borderColor: couleur, backgroundColor: theme.backgroundElement }]}
    >
      <MaterialCommunityIcons name={type === 'erreur' ? 'alert-circle-outline' : 'information-outline'} size={20} color={couleur} />
      <Text style={{ color: theme.text, flex: 1, fontSize: 14 }}>{texte}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  message: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    borderWidth: 1,
    borderLeftWidth: 4,
    borderRadius: 10,
    padding: Spacing.three,
  },
});
