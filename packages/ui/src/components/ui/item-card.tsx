import * as React from 'react'
import { BadgeCheck, ImageIcon } from 'lucide-react'
import { cn } from '../../lib/utils.js'
import { Avatar } from './avatar.js'
import { Badge } from './badge.js'
import { Button } from './button.js'
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from './card.js'

// Presentation-only — no i18n, formatting, or domain-package imports (see
// layered-architecture skill). Callers own locale strings, price formatting,
// and routing; this component only lays out a catalog/listing-style tile.
// Generic on purpose (title/subtitle/tags/actor) so it fits products,
// articles, job postings, etc. — narrow it with your own typed wrapper for a
// specific domain rather than adding domain fields here.

export interface ItemCardActor {
  displayName: string
  isVerified?: boolean
}

export interface ItemCardProps extends React.HTMLAttributes<HTMLDivElement> {
  title: string
  subtitle?: string
  price: string
  /** Small badge pills below the price — condition, tags, whatever your domain needs. */
  tags?: string[]
  location?: string
  actor: ItemCardActor
  featured?: boolean
  featuredLabel?: string
  verifiedLabel?: string
  actionLabel?: string
  onAction?: () => void
  image?: React.ReactNode
}

function initials(name: string) {
  return name
    .split(' ')
    .map((part) => part[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase()
}

export function ItemCard({
  title,
  subtitle,
  price,
  tags,
  location,
  actor,
  featured,
  featuredLabel = 'Featured',
  verifiedLabel = 'Verified',
  actionLabel = 'Contact',
  onAction,
  image,
  className,
  ...props
}: ItemCardProps) {
  return (
    <Card className={cn('flex flex-col overflow-hidden', className)} {...props}>
      <div className="flex aspect-[4/3] items-center justify-center bg-muted text-muted-foreground">
        {image ?? <ImageIcon className="h-8 w-8" strokeWidth={1.5} />}
      </div>
      <CardHeader className="gap-1">
        <div className="flex items-start justify-between gap-2">
          <CardTitle className="text-base">{title}</CardTitle>
          {featured && <Badge>{featuredLabel}</Badge>}
        </div>
        {subtitle && <p className="text-sm text-muted-foreground">{subtitle}</p>}
      </CardHeader>
      <CardContent className="flex flex-1 flex-col gap-3">
        <p className="text-xl font-semibold tracking-tight">{price}</p>
        {tags && tags.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <Badge key={tag} variant="outline">
                {tag}
              </Badge>
            ))}
          </div>
        )}
        {location && <p className="text-sm text-muted-foreground">{location}</p>}
      </CardContent>
      <CardFooter className="flex items-center justify-between gap-2 border-t border-border pt-4">
        <div className="flex items-center gap-2 text-sm">
          <Avatar fallback={initials(actor.displayName)} className="h-7 w-7 text-xs" />
          <span className="font-medium">{actor.displayName}</span>
          {actor.isVerified && (
            <Badge variant="outline" className="border-0 p-1" aria-label={verifiedLabel}>
              <BadgeCheck className="h-3 w-3" />
            </Badge>
          )}
        </div>
        <Button size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      </CardFooter>
    </Card>
  )
}
