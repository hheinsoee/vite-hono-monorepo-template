import * as React from 'react'
import { cva, type VariantProps } from 'class-variance-authority'
import { cn } from '../../lib/utils.js'

// Confident, tight-tracked hero display sizes down to a quiet subtitle.
// Pair `size="hero"` with `as="h1"` on landing sections; everything else
// defaults to a plain h2.
const headingVariants = cva('text-balance font-semibold text-foreground', {
  variants: {
    size: {
      hero: 'text-5xl tracking-tighter sm:text-6xl lg:text-7xl',
      title: 'text-3xl tracking-tight sm:text-4xl',
      section: 'text-2xl tracking-tight',
      subtitle: 'text-lg font-normal text-muted-foreground',
    },
  },
  defaultVariants: {
    size: 'title',
  },
})

export interface HeadingProps
  extends React.HTMLAttributes<HTMLHeadingElement>,
    VariantProps<typeof headingVariants> {
  as?: 'h1' | 'h2' | 'h3' | 'h4' | 'p'
}

export function Heading({ className, size, as: Tag = 'h2', ...props }: HeadingProps) {
  return <Tag className={cn(headingVariants({ size, className }))} {...props} />
}
