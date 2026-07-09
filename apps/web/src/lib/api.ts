const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8787'

export interface ItemDetail {
  id: string
  name: string
  category: string
  specs: Record<string, unknown>
  status: string
}

export async function fetchItem(id: string): Promise<ItemDetail | null> {
  const res = await fetch(`${API_URL}/items/${id}`)
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`Failed to load item: ${res.status}`)
  return (await res.json()) as ItemDetail
}
