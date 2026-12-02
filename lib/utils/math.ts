/** Argument order is `(min, input, max)`, after satus. */
export function clamp(min: number, input: number, max: number): number {
  return Math.max(min, Math.min(input, max))
}

export function lerp(start: number, end: number, amount: number): number {
  return (1 - amount) * start + amount * end
}

/** Always-positive remainder. */
export function modulo(n: number, d: number): number {
  if (d === 0) return n
  return ((n % d) + d) % d
}
