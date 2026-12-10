import { normalisePage } from '../../../domain/index.js';
import type { Page } from '../../../domain/index.js';
import type { ItemDTO } from '../../dto.js';
import { toItemDTO } from '../../dto.js';
import type { ItemQuery, ItemRepository } from '../../ports/repositories.js';
import type { Caller, UseCase } from '../use-case.js';

export type ListItemsInput = Partial<Omit<ItemQuery, 'ownerId'>>;

export class ListItems implements UseCase<ListItemsInput, Page<ItemDTO>> {
  constructor(private readonly items: ItemRepository) {}

  async execute(input: ListItemsInput, caller: Caller): Promise<Page<ItemDTO>> {
    const page = await this.items.search({
      ...normalisePage(input),
      ownerId: caller.userId,
      search: input.search?.trim() || undefined,
      archived: input.archived,
    });
    return { ...page, items: page.items.map(toItemDTO) };
  }
}
