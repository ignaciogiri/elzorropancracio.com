const OPENING = /^([¿¡"“‘«(])/u

/**
 * Hanging punctuation: an opening mark (¿ ¡ “ « …) sits in the margin so the
 * first letter lines up with the lines below. CSS `hanging-punctuation` only
 * works in Safari, so the mark is laid out absolutely, ending exactly where
 * the first letter starts. No measuring: it is right for any typeface, before
 * and after fonts load, and survives the text being split for animation.
 */
export function HangingText({ children }: { children: string }) {
  const match = OPENING.exec(children)
  if (!match?.[1]) return children
  const mark = match[1]
  return (
    <>
      {/* Phones have no margin to hang into: there the mark stays in the line. */}
      <span className="relative">
        <span className="whitespace-nowrap sm:absolute sm:top-0 sm:right-0">{mark}</span>
      </span>
      {children.slice(mark.length)}
    </>
  )
}
