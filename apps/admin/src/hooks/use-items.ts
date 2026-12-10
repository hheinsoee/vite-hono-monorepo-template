import { keepPreviousData, useQuery } from '@tanstack/react-query'
import type { ItemsPage, ListItemsParams } from '../api/items.js'
import { listItems } from '../api/items.js'

export const itemsListKey = (params: ListItemsParams) => ['items', 'list', params] as const

/** Server-driven list: every param (page, sort, search, filter) round-trips
 * through the API — the table never sorts or slices locally. */
export function useItems(params: ListItemsParams) {
  return useQuery<ItemsPage>({
    queryKey: itemsListKey(params),
    queryFn: () => listItems(params),
    placeholderData: keepPreviousData,
  })
}
