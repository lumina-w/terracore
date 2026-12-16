// Class fragments every interactive atom shares, so focus, motion and the disabled
// state look the same everywhere.

/**
 * Focus indicator: an offset outline in the focus colour, kept under forced colours.
 * `outline-solid` is required: `outline-none` sets Tailwind's outline style variable
 * to none, and `outline-2` alone reads that variable, so no ring would be drawn.
 */
export const focusRing =
  'outline-none focus-visible:outline-solid focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'

/**
 * For a control that draws its focus with something other than an outline (the field's
 * glow is a box-shadow, which forced colours remove): an outline in forced colours only.
 */
export const forcedColorsFocus =
  'forced-colors:focus-visible:outline-solid forced-colors:focus-visible:outline-2 forced-colors:focus-visible:outline-offset-2'

/**
 * A border drawn only in forced colours, where the system paints every fill and drops
 * every shadow: an element whose edge was a fill or a shadow keeps its shape. Its colour
 * is the system's, so it needs no colour class.
 */
export const forcedColorsBorder = 'forced-colors:border'

/** The focus colour for a control drawn on the inverse surface; goes after `focusRing`. */
export const focusRingInverse = 'focus-visible:outline-focus-inverse'

/** Colour and press feedback at the fast motion token (0 ms under reduced motion). */
export const interactiveMotion = 'transition duration-fast ease-standard'

/**
 * The inactive look, from the disabled colour roles rather than opacity: text and
 * outline. Hover styles go under `not-disabled:` so they never paint over it (`enabled:`
 * would also drop them from a link rendered with `asChild`).
 */
export const disabledState =
  'disabled:cursor-not-allowed disabled:text-fg-disabled disabled:border-border-disabled'

/** For a control with a fill: the fill turns to the disabled surface. */
export const disabledFill = 'disabled:bg-surface-disabled disabled:shadow-none'
