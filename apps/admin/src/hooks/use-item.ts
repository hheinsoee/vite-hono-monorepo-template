import type { ItemDTO } from '@template/core'
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import type { CreateItemInput, UpdateItemInput } from '../api/items.js'
import { createItem, deleteItem, getItem, updateItem } from '../api/items.js'

export const itemDetailKey = (id: string) => ['items', 'detail', id] as const

export function useItem(id: string) {
  return useQuery<ItemDTO>({ queryKey: itemDetailKey(id), queryFn: () => getItem(id) })
}

export function useCreateItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: CreateItemInput) => createItem(input),
    onSuccess: (item) => {
      queryClient.setQueryData(itemDetailKey(item.id), item)
      queryClient.invalidateQueries({ queryKey: ['items', 'list'] })
    },
  })
}

export function useUpdateItem(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: UpdateItemInput) => updateItem(id, input),
    onSuccess: (item) => {
      queryClient.setQueryData(itemDetailKey(id), item)
      queryClient.invalidateQueries({ queryKey: ['items', 'list'] })
    },
  })
}

export function useDeleteItem() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (id: string) => deleteItem(id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: itemDetailKey(id) })
      queryClient.invalidateQueries({ queryKey: ['items', 'list'] })
    },
  })
}
