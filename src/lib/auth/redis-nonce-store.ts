import type Redis from "ioredis";
import type { NonceStore } from "./nonce-store";

export class RedisNonceStore implements NonceStore {
  constructor(private readonly redis: Redis) {}

  async setIfAbsent(key: string, ttlSeconds: number) {
    const result = await this.redis.set(key, "1", "EX", ttlSeconds, "NX");
    return result === "OK";
  }
}
