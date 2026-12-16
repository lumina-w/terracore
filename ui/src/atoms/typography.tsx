import type { HTMLAttributes, Ref } from 'react'
import { Slot } from '@radix-ui/react-slot'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '#ui/lib/cn'

const headingVariants = cva('text-fg', {
  variants: {
    variant: {
      display: 'text-display',
      heading: 'text-heading',
      title: 'text-title',
    },
  },
  defaultVariants: { variant: 'heading' },
})

export interface HeadingProps
  extends HTMLAttributes<HTMLHeadingElement>, VariantProps<typeof headingVariants> {
  /** The outline level, independent of the look. Default 2. */
  level?: 1 | 2 | 3 | 4 | 5 | 6
  ref?: Ref<HTMLHeadingElement>
}

/** A title. `level` is its place in the page outline; `variant` is how big it looks. */
export function Heading({ level = 2, variant, className, ...rest }: HeadingProps) {
  const Tag = `h${level}` as const
  return <Tag {...rest} className={cn(headingVariants({ variant }), className)} />
}

const textVariants = cva('', {
  variants: {
    variant: {
      body: 'text-body',
      'body-sm': 'text-body-sm',
      label: 'text-label',
      caption: 'text-caption',
    },
    tone: {
      default: 'text-fg',
      muted: 'text-fg-muted',
      subtle: 'text-fg-subtle',
      danger: 'text-fg-danger',
      success: 'text-fg-success',
    },
  },
  defaultVariants: { variant: 'body', tone: 'default' },
})

export interface TextProps
  extends HTMLAttributes<HTMLParagraphElement>, VariantProps<typeof textVariants> {
  /** Renders its only child (a `span`, a `label`) with the text style instead of a `p`. */
  asChild?: boolean
  ref?: Ref<HTMLParagraphElement>
}

/** Running text, captions and help text. `tone="danger"` is a field's error message. */
export function Text({ variant, tone, asChild = false, className, ...rest }: TextProps) {
  const Comp = asChild ? Slot : 'p'
  return <Comp {...rest} className={cn(textVariants({ variant, tone }), className)} />
}

export interface EyebrowProps extends HTMLAttributes<HTMLParagraphElement> {
  ref?: Ref<HTMLParagraphElement>
}

/** The short uppercase line above a page or section title ("Inventario"). */
export function Eyebrow({ className, ...rest }: EyebrowProps) {
  return <p {...rest} className={cn('text-overline uppercase text-fg-subtle', className)} />
}
