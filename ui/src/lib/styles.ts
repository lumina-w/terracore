// Class fragments every interactive atom shares, so focus, motion and the disabled
// state look the same everywhere.

/** Focus indicator: an offset outline in the focus colour, kept under forced colours. */
export const focusRing =
  'outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus'

/** Colour and press feedback at the fast motion token (0 ms under reduced motion). */
export const interactiveMotion =
  'transition duration-(--terracore-motion-duration-fast) ease-standard'

export const disabledState = 'disabled:cursor-not-allowed disabled:opacity-45'
