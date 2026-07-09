import { ItemCard as UiItemCard } from '@template/ui'
import type { MockItem } from '../mocks/items.js'

function formatPrice(cents: number) {
  return `$${(cents / 100).toLocaleString('en-US')}`
}

export function ItemCard({ item }: { item: MockItem }) {
  return (
    <UiItemCard
      title={item.title}
      subtitle={item.subtitle}
      price={formatPrice(item.priceCents)}
      tags={item.tags}
      location={item.location}
      featured={item.isFeatured}
      actor={item.actor}
    />
  )
}
