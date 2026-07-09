import type { Database } from '@template/db'
import { itemRepo } from '../repositories/itemRepo.js'

export interface CreateItemInput {
  category: string
  name: string
  specs: Record<string, unknown>
}

/**
 * Example use case stub — orchestrates repos only, never touches Drizzle
 * directly, never imports HTTP concepts (see layered-architecture skill,
 * rule #2). Replace the body with real logic for your domain.
 */
export async function createItemUseCase(_db: Database, _input: CreateItemInput): Promise<never> {
  void itemRepo
  throw new Error('Not implemented — createItemUseCase is a template stub.')
}
