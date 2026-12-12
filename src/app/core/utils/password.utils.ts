import { PasswordHash } from '@core/models';

export const MIN_PASSWORD_LENGTH = 8;
const ITERATIONS = 100_000;

const toBase64 = (bytes: Uint8Array): string => btoa(String.fromCharCode(...bytes));
const fromBase64 = (text: string): Uint8Array<ArrayBuffer> => Uint8Array.from(atob(text), (char) => char.charCodeAt(0));

/** The browser only offers encryption on https or localhost. */
export const canHashPasswords = (): boolean => globalThis.crypto?.subtle !== undefined;

async function derive(password: string, salt: Uint8Array<ArrayBuffer>): Promise<string> {
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(password), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt, iterations: ITERATIONS }, key, 256);
  return toBase64(new Uint8Array(bits));
}

/** Salted hash, so two equal passwords are stored differently. */
export async function hashPassword(password: string): Promise<PasswordHash> {
  const salt = crypto.getRandomValues(new Uint8Array(16));
  return { salt: toBase64(salt), hash: await derive(password, salt) };
}

export async function matchesPassword(password: string, { salt, hash }: PasswordHash): Promise<boolean> {
  return (await derive(password, fromBase64(salt))) === hash;
}
