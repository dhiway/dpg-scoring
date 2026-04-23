export interface NonceStore {
  setIfAbsent(key: string, ttlSeconds: number): Promise<boolean>;
}

interface StoredNonce {
  expiresAt: number;
}

export class InMemoryNonceStore implements NonceStore {
  private readonly entries = new Map<string, StoredNonce>();

  async setIfAbsent(key: string, ttlSeconds: number) {
    const now = Date.now();
    const existing = this.entries.get(key);

    if (existing && existing.expiresAt > now) {
      return false;
    }

    this.entries.set(key, {
      expiresAt: now + ttlSeconds * 1000,
    });

    this.pruneExpired(now);

    return true;
  }

  private pruneExpired(now: number) {
    for (const [key, value] of this.entries) {
      if (value.expiresAt <= now) {
        this.entries.delete(key);
      }
    }
  }
}
