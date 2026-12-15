import { clsx, type ClassValue } from 'clsx'
import { extendTailwindMerge } from 'tailwind-merge'
import {
  colorNames,
  durationNames,
  radiusNames,
  shadowNames,
  spacingNames,
  textNames,
  zNames,
} from '#ui/tokens/theme-names'

// tailwind-merge only knows Tailwind's default scale: it is told the token names, so
// `text-action-sm` (a text style) and `text-action` (a colour) are not merged away.
const twMerge = extendTailwindMerge({
  extend: {
    theme: {
      color: [...colorNames],
      text: [...textNames],
      radius: [...radiusNames],
      shadow: [...shadowNames],
      spacing: [...spacingNames],
    },
    // Durations and layers are utilities of their own (theme.css), outside the theme.
    classGroups: {
      duration: [{ duration: [...durationNames] }],
      z: [{ z: [...zNames] }],
    },
  },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
