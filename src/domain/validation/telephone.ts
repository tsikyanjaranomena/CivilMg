/**
 * Numéros de téléphone malgaches.
 * Formats acceptés : 03X XX XXX XX (10 chiffres, commence par 03) ou
 * +261 3X XX XXX XX. On normalise avant de stocker/comparer.
 */

/**
 * Garde uniquement les chiffres (et un « + » initial) : espaces, y compris
 * insécables, points, tirets et parenthèses sont ignorés. Les préfixes
 * « 00261 » et « 261 » sont ramenés à « +261 ».
 */
export function normaliserTelephone(valeur: string): string {
  const plus = valeur.trim().startsWith('+');
  const chiffres = valeur.replace(/\D/g, '');
  if (plus) return `+${chiffres}`;
  if (chiffres.startsWith('00261')) return `+${chiffres.slice(2)}`;
  if (chiffres.startsWith('261') && chiffres.length === 12) return `+${chiffres}`;
  return chiffres;
}

export function estTelephoneMalgacheValide(valeur: string): boolean {
  const normalise = normaliserTelephone(valeur);
  return /^(0|\+261)3[2-9]\d{7}$/.test(normalise);
}

/** Format international exigé par Supabase Auth : « 034 12 345 67 » -> « +261341234567 ». */
export function versFormatInternational(valeur: string): string {
  const normalise = normaliserTelephone(valeur);
  return normalise.startsWith('0') ? `+261${normalise.slice(1)}` : normalise;
}

/** Format local affiché à l'utilisateur : « +261341234567 » ou « 261341234567 » -> « 0341234567 ». */
export function versFormatLocal(valeur: string): string {
  return normaliserTelephone(valeur).replace(/^\+261/, '0');
}
