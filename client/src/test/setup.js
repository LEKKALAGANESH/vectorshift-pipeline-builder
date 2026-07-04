import '@testing-library/jest-dom/vitest';
import { cleanup } from '@testing-library/react';
import { afterEach } from 'vitest';

// jsdom's localStorage is unreliable across environments; install a simple,
// spec-shaped in-memory implementation so persistence (zustand persist) works
// deterministically in tests.
class MemoryStorage {
  #store = new Map();

  getItem(key) {
    return this.#store.has(key) ? this.#store.get(key) : null;
  }

  setItem(key, value) {
    this.#store.set(key, String(value));
  }

  removeItem(key) {
    this.#store.delete(key);
  }

  clear() {
    this.#store.clear();
  }

  key(index) {
    return [...this.#store.keys()][index] ?? null;
  }

  get length() {
    return this.#store.size;
  }
}

Object.defineProperty(globalThis, 'localStorage', {
  value: new MemoryStorage(),
  writable: true,
  configurable: true,
});

// Unmount React trees between tests so they don't leak into one another.
afterEach(() => {
  cleanup();
});
