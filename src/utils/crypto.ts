/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Helper to convert array buffer to hex string
function bufToHex(buffer: ArrayBuffer): string {
  return Array.prototype.map.call(new Uint8Array(buffer), (x: number) => ('00' + x.toString(16)).slice(-2)).join('');
}

// Helper to convert hex string to array buffer
function hexToBuf(hexString: string): ArrayBuffer {
  const bytes = new Uint8Array(hexString.length / 2);
  for (let i = 0; i < bytes.length; i++) {
    bytes[i] = parseInt(hexString.substr(i * 2, 2), 16);
  }
  return bytes.buffer;
}

// Derive a AES-GCM key from password and salt
async function getKey(password: string, salt: Uint8Array): Promise<CryptoKey> {
  const encoder = new TextEncoder();
  const passwordBuffer = encoder.encode(password);

  // Import safe base raw key material
  const baseKey = await window.crypto.subtle.importKey(
    'raw',
    passwordBuffer,
    { name: 'PBKDF2' },
    false,
    ['deriveKey']
  );

  // PBKDF2 derivation with safety parameters
  return await window.crypto.subtle.deriveKey(
    {
      name: 'PBKDF2',
      salt: salt,
      iterations: 100000,
      hash: 'SHA-256'
    },
    baseKey,
    { name: 'AES-GCM', length: 256 },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * Encrypts a plaintext string using a master password
 */
export async function encryptData(plaintext: string, password: string): Promise<string> {
  try {
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(plaintext);

    // Generate random 16-byte salt and 12-byte IV
    const salt = window.crypto.getRandomValues(new Uint8Array(16));
    const iv = window.crypto.getRandomValues(new Uint8Array(12));

    const key = await getKey(password, salt);

    // Encrypt
    const ciphertext = await window.crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: iv
      },
      key,
      dataBuffer
    );

    // Formulate final store format: SaltHex:IvHex:CiphertextHex
    const saltHex = bufToHex(salt.buffer);
    const ivHex = bufToHex(iv.buffer);
    const ciphertextHex = bufToHex(ciphertext);

    return `${saltHex}:${ivHex}:${ciphertextHex}`;
  } catch (error) {
    console.error('Encryption failed:', error);
    throw new Error('Falha ao criptografar dados locais.');
  }
}

/**
 * Decrypts an encrypted hex string format (Salt:Iv:Ciphertext) using a master password
 */
export async function decryptData(encryptedString: string, password: string): Promise<string> {
  try {
    const parts = encryptedString.split(':');
    if (parts.length !== 3) {
      throw new Error('Formato de dados criptografados inválido.');
    }

    const salt = new Uint8Array(hexToBuf(parts[0]));
    const iv = new Uint8Array(hexToBuf(parts[1]));
    const ciphertext = hexToBuf(parts[2]);

    const key = await getKey(password, salt);

    // Decrypt
    const decryptedBuffer = await window.crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: iv
      },
      key,
      ciphertext
    );

    const decoder = new TextDecoder();
    return decoder.decode(decryptedBuffer);
  } catch (error) {
    console.error('Decryption failed:', error);
    throw new Error('Senha mestre incorreta ou dados corrompidos.');
  }
}
