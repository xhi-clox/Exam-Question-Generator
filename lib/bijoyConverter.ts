/**
 * Unicode to Bijoy (ANSI) converter using @codesigntheory/bnunicode2ansi library.
 */
// @ts-ignore
import { bnUnicode2ANSI } from '@codesigntheory/bnunicode2ansi';

export function unicodeToBijoy(unicodeText: string): string {
  if (!unicodeText) return '';
  try {
    return bnUnicode2ANSI(unicodeText);
  } catch (error) {
    console.error('Bijoy conversion error:', error);
    return unicodeText;
  }
}

// Keep a synchronous version for quick fallbacks
export function unicodeToBijoySync(unicodeText: string): string {
  return unicodeToBijoy(unicodeText);
}
