import { ForbiddenError, NotFoundError } from '../../../domain/index.js';
import type { ItemDTO } from '../../dto.js';
import { toItemDTO } from '../../dto.js';
import type { ItemRepository } from '../../ports/repositories.js';
import type { Caller, UseCase } from '../use-case.js';

export class GetItem implements UseCase<{ id: string }, ItemDTO> {
  constructor(private readonly items: ItemRepository) {}

  async execute(input: { id: string }, caller: Caller): Promise<ItemDTO> {
    const item = await this.items.findById(input.id);
    if (!item) throw new NotFoundError('Item', input.id);
    if (item.ownerId !== caller.userId) throw new ForbiddenError('This item belongs to another user');
    return toItemDTO(item);
  }
}
