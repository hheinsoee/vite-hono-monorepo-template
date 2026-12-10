import { ForbiddenError, NotFoundError } from '../../../domain/index.js';
import type { ItemRepository } from '../../ports/repositories.js';
import type { Caller, UseCase } from '../use-case.js';

export class DeleteItem implements UseCase<{ id: string }, void> {
  constructor(private readonly items: ItemRepository) {}

  async execute(input: { id: string }, caller: Caller): Promise<void> {
    const item = await this.items.findById(input.id);
    if (!item) throw new NotFoundError('Item', input.id);
    if (item.ownerId !== caller.userId) throw new ForbiddenError('This item belongs to another user');
    await this.items.delete(item.id);
  }
}
