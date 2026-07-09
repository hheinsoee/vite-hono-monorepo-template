import * as React from 'react'
import { cn } from '../../lib/utils.js'

export interface AvatarProps extends React.HTMLAttributes<HTMLSpanElement> {
  src?: string
  alt?: string
  fallback?: string
}

export function Avatar({ src, alt, fallback, className, ...props }: AvatarProps) {
  const [errored, setErrored] = React.useState(false)
  const showFallback = !src || errored

  return (
    <span
      className={cn(
        'relative flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-sm font-medium text-muted-foreground',
        className,
      )}
      {...props}
    >
      {!showFallback && (
        <img
          src={src}
          alt={alt ?? ''}
          className="aspect-square h-full w-full object-cover"
          onError={() => setErrored(true)}
        />
      )}
      {showFallback && fallback}
    </span>
  )
}
