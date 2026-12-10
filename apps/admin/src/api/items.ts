import type { ItemDTO } from '@template/core'
import { apiFetch } from '../lib/api.js'

/** `type` aliases (not `interface`) so these stay assignable to `QueryParams`'s
 * index signature without a cast — see `lib/api.ts`. */
export type ListItemsParams = {
  page?: number
  pageSize?: number
  sortBy?: 'name' | 'createdAt' | 'updatedAt'
  sortDir?: 'asc' | 'desc'
  search?: string
  archived?: boolean
}

export interface ItemsPage {
  items: ItemDTO[]
  total: number
  page: number
  pageSize: number
}

export interface CreateItemInput {
  name: string
  note?: string
}

export interface UpdateItemInput {
  name?: string
  note?: string
  archived?: boolean
}

/** Copy this file's shape for each new resource: one function per endpoint,
 * no business logic, types imported straight from `@template/core`. */
export function listItems(params: ListItemsParams): Promise<ItemsPage> {
  return apiFetch<ItemsPage>('/v1/items', { query: params })
}

export function getItem(id: string): Promise<ItemDTO> {
  return apiFetch<ItemDTO>(`/v1/items/${id}`)
}

export function createItem(input: CreateItemInput): Promise<ItemDTO> {
  return apiFetch<ItemDTO>('/v1/items', { method: 'POST', body: input })
}

export function updateItem(id: string, input: UpdateItemInput): Promise<ItemDTO> {
  return apiFetch<ItemDTO>(`/v1/items/${id}`, { method: 'PATCH', body: input })
}

export function deleteItem(id: string): Promise<void> {
  return apiFetch<void>(`/v1/items/${id}`, { method: 'DELETE' })
}
