import { useState, type HTMLAttributes, type Ref } from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '#ui/lib/cn'
import { initialsOf } from '#ui/lib/initials'

const userPhotoVariants = cva(
  'relative inline-flex shrink-0 select-none items-center justify-center overflow-hidden rounded-round',
  {
    variants: {
      size: {
        xs: 'size-6 text-count',
        sm: 'size-8 text-caption',
        md: 'size-10 text-label',
        lg: 'size-14 text-title',
        xl: 'size-22 text-display',
      },
      tone: {
        brand: 'bg-action text-fg-on-action',
        light: 'bg-action-subtle text-action',
      },
    },
    defaultVariants: { size: 'md', tone: 'brand' },
  },
)

export interface UserPhotoProps
  extends
    Omit<HTMLAttributes<HTMLSpanElement>, 'children'>,
    VariantProps<typeof userPhotoVariants> {
  /** The person's full name: the accessible name, and the source of the initials. */
  name: string
  /** Photo url. Without one, or when it fails to load, the initials show. */
  src?: string | null
  ref?: Ref<HTMLSpanElement>
}

/** A person's photo, or their initials when there is none. */
export function UserPhoto({ name, src, size, tone, className, ...rest }: UserPhotoProps) {
  const [failed, setFailed] = useState<string | null>(null)
  const showPhoto = Boolean(src) && failed !== src
  return (
    <span
      role="img"
      aria-label={name}
      {...rest}
      className={cn(userPhotoVariants({ size, tone }), className)}
    >
      {showPhoto ? (
        <img
          src={src ?? undefined}
          alt=""
          className="size-full object-cover"
          onError={() => setFailed(src ?? null)}
        />
      ) : (
        <span aria-hidden>{initialsOf(name)}</span>
      )}
    </span>
  )
}
