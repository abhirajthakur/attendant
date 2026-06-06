import { Redis } from "ioredis";
import env from "../config/env.js";

import type { Redis as RedisType } from "ioredis";

export interface Cache {
  get(key: string): Promise<string | null>;
  set(key: string, value: string, ttlSeconds?: number): Promise<void>;
  del(...keys: string[]): Promise<void>;
}

class RedisCache implements Cache {
  private readonly client: RedisType;

  constructor(url: string) {
    this.client = new Redis(url);

    this.client.on("error", (error) => {
      console.error("Redis error:", error);
    });
  }

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async set(key: string, value: string, ttlSeconds?: number): Promise<void> {
    if (ttlSeconds) {
      await this.client.set(key, value, "EX", ttlSeconds);
    } else {
      await this.client.set(key, value);
    }
  }

  async del(...keys: string[]): Promise<void> {
    if (keys.length > 0) {
      await this.client.del(...keys);
    }
  }
}

class NoopCache implements Cache {
  async get(): Promise<null> {
    return null;
  }

  async set(): Promise<void> {
    // no-op
  }

  async del(): Promise<void> {
    // no-op
  }
}

export const cache: Cache = env.REDIS_URL ? new RedisCache(env.REDIS_URL) : new NoopCache();

if (!env.REDIS_URL) {
  console.warn("REDIS_URL not configured. Cache disabled.");
}
