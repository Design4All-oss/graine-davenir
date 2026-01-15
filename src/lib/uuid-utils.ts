/**
 * Utilitaires pour la gestion des UUIDs
 */

/**
 * Génère un UUID v4 valide
 * @returns {string} UUID v4 au format standard
 */
export function generateUUID(): string {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, function(c) {
    const r = Math.random() * 16 | 0;
    const v = c === 'x' ? r : (r & 0x3 | 0x8);
    return v.toString(16);
  });
}

/**
 * Valide le format d'un UUID
 * @param {string} uuid - L'UUID à valider
 * @returns {boolean} True si l'UUID est valide
 */
export function isValidUUID(uuid: string): boolean {
  const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
  return uuidRegex.test(uuid);
}

/**
 * Génère un UUID de test sécurisé pour les environnements de développement
 * @returns {string} UUID de test avec préfixe identifiable
 */
export function generateTestUUID(): string {
  const baseUUID = generateUUID();
  // Remplacer les premiers caractères pour identifier comme UUID de test
  return 'test-' + baseUUID.substring(5);
}

/**
 * Vérifie si un UUID est un UUID de test
 * @param {string} uuid - L'UUID à vérifier
 * @returns {boolean} True si c'est un UUID de test
 */
export function isTestUUID(uuid: string): boolean {
  return uuid.startsWith('test-') && isValidUUID('00000' + uuid.substring(5));
}
