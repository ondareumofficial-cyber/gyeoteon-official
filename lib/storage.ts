export type KeyValueStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

export function createMemoryStorage(): KeyValueStorage & {
  dump(): Record<string, string>;
} {
  const values = new Map<string, string>();
  return {
    getItem(key) {
      return values.has(key) ? (values.get(key) ?? null) : null;
    },
    setItem(key, value) {
      values.set(key, value);
    },
    removeItem(key) {
      values.delete(key);
    },
    dump() {
      return Object.fromEntries(values);
    },
  };
}
