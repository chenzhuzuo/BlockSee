// Hash utility functions extracted from guide pages

/**
 * Calculate SHA-256 hash of a message
 * @param message - The input string to hash
 * @returns Hex-encoded hash string
 */
export async function sha256(message: string): Promise<string> {
  const msgBuffer = new TextEncoder().encode(message);
  const hashBuffer = await crypto.subtle.digest('SHA-256', msgBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  return hashHex;
}

/**
 * Calculate double SHA-256 hash (SHA-256 of SHA-256)
 * Used in Bitcoin for transaction hashing and block hashing
 * @param message - The input string to hash
 * @returns Double-hex-encoded hash string
 */
export async function doubleSha256(message: string): Promise<string> {
  const firstHash = await sha256(message);
  return sha256(firstHash);
}

/**
 * Calculate Merkle root from a list of transaction hashes
 * @param transactions - Array of transaction hash strings
 * @returns Merkle root hash
 */
export async function calculateMerkleRoot(transactions: string[]): Promise<string> {
  if (transactions.length === 0) {
    return '';
  }

  if (transactions.length === 1) {
    return transactions[0];
  }

  const hashPairs: string[] = [];

  // Pair up hashes and hash them together
  for (let i = 0; i < transactions.length; i += 2) {
    const left = transactions[i];
    const right = i + 1 < transactions.length ? transactions[i + 1] : left; // Duplicate last if odd
    hashPairs.push(await sha256(left + right));
  }

  // Recursively calculate merkle root
  return calculateMerkleRoot(hashPairs);
}

/**
 * Calculate hash differences between two hash strings
 * @param hash1 - First hash string
 * @param hash2 - Second hash string
 * @returns Array of indices where characters differ
 */
export function compareHashes(hash1: string, hash2: string): number[] {
  const indices: number[] = [];
  const len = Math.max(hash1.length, hash2.length);

  for (let i = 0; i < len; i++) {
    if (hash1[i] !== hash2[i]) {
      indices.push(i);
    }
  }

  return indices;
}

/**
 * Generate a random nonce for mining simulation
 * @param max - Maximum nonce value (default: Number.MAX_SAFE_INTEGER)
 * @returns Random nonce number
 */
export function generateNonce(max: number = Number.MAX_SAFE_INTEGER): number {
  return Math.floor(Math.random() * max);
}
