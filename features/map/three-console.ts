import { setConsoleFunction } from 'three'

/**
 * React Three Fiber 9 (latest stable) still creates a `THREE.Clock` in its
 * store, which three r183+ flags as deprecated on every mount. The clock is
 * unused here (Tempus drives every frame), so drop exactly that message and
 * pass everything else through untouched. Remove once R3F 10 ships.
 */
const KNOWN_NOISE = 'THREE.Clock: This module has been deprecated'

setConsoleFunction((level: 'log' | 'warn' | 'error', message: string, ...params: unknown[]) => {
  if (level === 'warn' && typeof message === 'string' && message.startsWith(KNOWN_NOISE)) return
  console[level](message, ...params)
})
