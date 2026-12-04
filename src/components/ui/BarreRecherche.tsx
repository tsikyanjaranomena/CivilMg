import { MaterialCommunityIcons } from '@expo/vector-icons';
import { useState } from 'react';
import { Platform, StyleSheet, TextInput, View, type TextStyle } from 'react-native';

import { MinTouchTarget, Spacing } from '@/constants/theme';
import { useTheme } from '@/hooks/use-theme';

// Web : le navigateur dessine un contour en « outline-style: auto », qui ignore
// outline-width: 0 ; il faut « outline: none ». On masque aussi les boutons
// d'effacement natifs (« x ») de Chrome/Safari et d'Edge.
if (Platform.OS === 'web' && typeof document !== 'undefined' && !document.getElementById('css-barre-recherche')) {
  const css = document.createElement('style');
  css.id = 'css-barre-recherche';
  css.textContent = [
    'input[data-barre-recherche], input[data-barre-recherche]:focus, input[data-barre-recherche]:focus-visible { outline: none !important; box-shadow: none !important; }',
    'input[data-barre-recherche]::-webkit-search-cancel-button, input[data-barre-recherche]::-webkit-search-decoration { -webkit-appearance: none; display: none; }',
    'input[data-barre-recherche]::-ms-clear, input[data-barre-recherche]::-ms-reveal { display: none; width: 0; height: 0; }',
  ].join('\n');
  document.head.appendChild(css);
}

/** `outlineStyle: 'none'` est accepté par react-native-web mais absent des types RN. */
const SANS_CONTOUR = (Platform.OS === 'web' ? { outlineStyle: 'none', outlineWidth: 0 } : {}) as TextStyle;

interface BarreRechercheProps {
  valeur: string;
  onChange: (valeur: string) => void;
  placeholder?: string;
  accessibilityLabel?: string;
}

/**
 * Champ de recherche des listes de dossiers (client et notaire).
 * Pas de contour noir du navigateur au focus : la bordure prend la couleur
 * principale à la place. Pas de bouton « x » pour effacer.
 */
export function BarreRecherche({
  valeur,
  onChange,
  placeholder = 'Référence du dossier ou nom',
  accessibilityLabel = 'Rechercher un dossier',
}: BarreRechercheProps) {
  const theme = useTheme();
  const [focus, setFocus] = useState(false);

  return (
    <View
      style={[
        styles.barre,
        { borderColor: focus ? theme.primary : theme.border, backgroundColor: theme.backgroundElement },
      ]}
    >
      <MaterialCommunityIcons name="magnify" size={22} color={focus ? theme.primary : theme.textSecondary} />
      <TextInput
        placeholder={placeholder}
        placeholderTextColor={theme.textSecondary}
        value={valeur}
        onChangeText={onChange}
        onFocus={() => setFocus(true)}
        onBlur={() => setFocus(false)}
        autoCorrect={false}
        autoCapitalize="none"
        returnKeyType="search"
        clearButtonMode="never"
        accessibilityLabel={accessibilityLabel}
        // Rendu en attribut data-barre-recherche sur web, ciblé par le CSS ci-dessus.
        // @ts-expect-error dataSet est une prop react-native-web, absente des types RN.
        dataSet={{ barreRecherche: 'oui' }}
        style={[styles.champ, SANS_CONTOUR, { color: theme.text }]}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  barre: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: Spacing.two,
    minHeight: MinTouchTarget + 4,
    borderWidth: 1,
    borderRadius: 14,
    paddingHorizontal: Spacing.three,
  },
  champ: { flex: 1, minWidth: 0, fontSize: 16, paddingVertical: Spacing.two },
});
