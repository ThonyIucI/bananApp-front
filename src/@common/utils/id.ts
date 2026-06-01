/**
 * Genera un identificador único de forma resiliente.
 *
 * `crypto.randomUUID()` solo existe en contextos seguros (HTTPS o localhost).
 * En móviles accediendo por IP/HTTP de red local no está disponible y lanza
 * "crypto.randomUUID is not a function". Esta función cae a `getRandomValues`
 * y, en último caso, a un id basado en tiempo + aleatorio.
 */
export const generateId = (): string => {
  const cryptoObj = typeof globalThis !== 'undefined' ? globalThis.crypto : undefined;

  if (cryptoObj?.randomUUID) {
    return cryptoObj.randomUUID();
  }

  if (cryptoObj?.getRandomValues) {
    const bytes = new Uint8Array(16);
    cryptoObj.getRandomValues(bytes);
    // Formato UUID v4
    bytes[6] = (bytes[6] & 0x0f) | 0x40;
    bytes[8] = (bytes[8] & 0x3f) | 0x80;
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0'));
    return `${hex.slice(0, 4).join('')}-${hex.slice(4, 6).join('')}-${hex
      .slice(6, 8)
      .join('')}-${hex.slice(8, 10).join('')}-${hex.slice(10, 16).join('')}`;
  }

  return `${Date.now().toString(16)}-${Math.random().toString(16).slice(2, 10)}`;
};
