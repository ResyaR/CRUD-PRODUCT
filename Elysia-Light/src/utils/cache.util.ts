// =============================>
// ## Cache: In-memory cache (fallback when Redis is not available)
// =============================>
const memoryCache: Map<string, { value: any; expires: number }> = new Map();

export const cache = {
  // =============================>
  // ## Cache: Make key of cache database
  // =============================>
  makeKey(type: string, prefix: string, query: any): string {
    const keyParts = typeof query === "object" ? JSON.stringify(query) : String(query);
    return `${type}:${prefix}:${Buffer.from(keyParts).toString("base64")}`;
  },

  // =============================>
  // ## Cache: Get cache with key
  // =============================>
  async get<T>(key: string): Promise<T | null> {
    const cached = memoryCache.get(key);
    if (!cached) return null;
    
    // Check if expired
    if (cached.expires && Date.now() > cached.expires) {
      memoryCache.delete(key);
      return null;
    }
    
    try {
      return cached.value as T;
    } catch {
      return null;
    }
  },

  // =============================>
  // ## Cache: Set cache record
  // =============================>
  async set(key: string, value: any, expired: number): Promise<void> {
    const ttl = expired ?? 60;
    const expires = Date.now() + (ttl * 1000);
    memoryCache.set(key, { value, expires });
  },

  // =============================>
  // ## Cache: Clear cache
  // =============================>
  async clear(type: string, prefix: string) {
    const keyPrefix = `${type}:${prefix}:`;
    const keysToDelete: string[] = [];
    
    memoryCache.forEach((_, key) => {
      if (key.startsWith(keyPrefix)) {
        keysToDelete.push(key);
      }
    });
    
    keysToDelete.forEach(key => memoryCache.delete(key));
  }
} 