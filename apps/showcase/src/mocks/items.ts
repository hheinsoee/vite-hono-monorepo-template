// Mock data for the UI showcase only — shapes mirror packages/db/src/schema
// (Item) but this file has no dependency on @template/db. Not real data.

export interface MockItem {
  id: string
  category: string
  title: string
  subtitle: string
  tags: string[]
  priceCents: number
  location: string
  actor: { displayName: string; isVerified: boolean }
  isFeatured: boolean
}

export const MOCK_ITEMS: MockItem[] = [
  {
    id: 'i1',
    category: 'type-a',
    title: 'Example Item One',
    subtitle: 'Variant · Blue',
    tags: ['New', 'In stock'],
    priceCents: 2_450_00,
    location: 'City A',
    actor: { displayName: 'Alex Doe', isVerified: true },
    isFeatured: true,
  },
  {
    id: 'i2',
    category: 'type-a',
    title: 'Example Item Two',
    subtitle: 'Variant · Red',
    tags: ['Used', 'Good condition'],
    priceCents: 980_00,
    location: 'City B',
    actor: { displayName: 'Sam Lee', isVerified: false },
    isFeatured: false,
  },
  {
    id: 'i3',
    category: 'type-b',
    title: 'Example Item Three',
    subtitle: 'Variant · Gray',
    tags: ['New'],
    priceCents: 1_120_00,
    location: 'City C',
    actor: { displayName: 'Store Co.', isVerified: true },
    isFeatured: true,
  },
]
