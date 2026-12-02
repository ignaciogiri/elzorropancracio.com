import type { StateStorage } from 'zustand/middleware'

const noop: StateStorage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
}

/**
 * localStorage in the browser, a no-op on the server. Node 22+ exposes a
 * `localStorage` global that warns when touched without `--localstorage-file`,
 * so never reach for it during prerender.
 */
export function browserStorage(): StateStorage {
  return typeof window === 'undefined' ? noop : window.localStorage
}
