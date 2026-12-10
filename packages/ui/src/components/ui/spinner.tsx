import type { HTMLAttributes } from 'react'
import { Loader2 } from 'lucide-react'
import { cn } from '../../lib/utils.js'

export interface SpinnerProps extends HTMLAttributes<HTMLSpanElement> {
  size?: number
}

export function Spinner({ className, size = 16, ...props }: SpinnerProps) {
  return (
    <span role="status" aria-label="Loading" {...props}>
      <Loader2 aria-hidden="true" className={cn('animate-spin text-muted-foreground', className)} size={size} />
    </span>
  )
}
