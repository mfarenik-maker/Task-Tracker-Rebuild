/**
 * Industrial Data Security & Cryptography Engine
 * Provides AES-GCM 256-bit encryption with PBKDF2 key derivation (SHA-256, 100,000 iterations)
 * for customer baseload, proprietary industrial process notes, and M&V datasets.
 */

export interface EncryptedPackage {
  version: '1.0';
  algorithm: 'AES-GCM-256';
  salt: string; // Base64
  iv: string;   // Base64
  ciphertext: string; // Base64
  checksum: string; // SHA-256 hash of payload
  createdAt: string;
}

function bufferToBase64(buffer: ArrayBuffer | Uint8Array): string {
  const bytes = buffer instanceof Uint8Array ? buffer : new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function base64ToBuffer(base64: string): Uint8Array {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes;
}

export async function deriveKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  return crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt as BufferSource,
      iterations: 100000,
      hash: 'SHA-256',
    },
    keyMaterial,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

export async function encryptData(plainText: string, masterKey: string): Promise<EncryptedPackage> {
  const enc = new TextEncoder();
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const iv = crypto.getRandomValues(new Uint8Array(12));

  // Compute checksum for integrity
  const dataBytes = enc.encode(plainText);
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBytes);
  const checksum = bufferToBase64(hashBuffer);

  const key = await deriveKey(masterKey, salt);
  const ciphertextBuffer = await crypto.subtle.encrypt(
    {
      name: 'AES-GCM',
      iv: iv,
    },
    key,
    dataBytes
  );

  return {
    version: '1.0',
    algorithm: 'AES-GCM-256',
    salt: bufferToBase64(salt),
    iv: bufferToBase64(iv),
    ciphertext: bufferToBase64(ciphertextBuffer),
    checksum,
    createdAt: new Date().toISOString(),
  };
}

export async function decryptData(pkg: EncryptedPackage, masterKey: string): Promise<string> {
  const salt = base64ToBuffer(pkg.salt);
  const iv = base64ToBuffer(pkg.iv);
  const ciphertext = base64ToBuffer(pkg.ciphertext);

  const key = await deriveKey(masterKey, salt);

  const decryptedBuffer = await crypto.subtle.decrypt(
    {
      name: 'AES-GCM',
      iv: iv as BufferSource,
    },
    key,
    ciphertext as BufferSource
  );

  const dec = new TextDecoder();
  const plainText = dec.decode(decryptedBuffer);

  // Validate integrity checksum
  const enc = new TextEncoder();
  const hashBuffer = await crypto.subtle.digest('SHA-256', enc.encode(plainText));
  const currentChecksum = bufferToBase64(hashBuffer);

  if (currentChecksum !== pkg.checksum) {
    throw new Error('Integrity verification failed! Encrypted payload may be corrupted or tampered with.');
  }

  return plainText;
}
