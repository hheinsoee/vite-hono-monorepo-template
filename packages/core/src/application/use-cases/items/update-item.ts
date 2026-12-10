import { ForbiddenError, NotFoundError } from '../../../domain/index.js';
import type { ItemDTO } from '../../dto.js';
import { toItemDTO } from '../../dto.js';
import type { ItemRepository } from '../../ports/repositories.js';
import type { Clock } from '../../ports/services.js';
import type { Caller, UseCase } from '../use-case.js';

export interface UpdateItemInput {
  id: string;
  name?: string;
  note?: string;
  archived?: boolean;
}

export class UpdateItem implements UseCase<UpdateItemInput, ItemDTO> {
  constructor(
    private readonly items: ItemRepository,
    private readonly clock: Clock,
  ) {}

  async execute(input: UpdateItemInput, caller: Caller): Promise<ItemDTO> {
    const item = await this.items.findById(input.id);
    if (!item) throw new NotFoundError('Item', input.id);
    if (item.ownerId !== caller.userId) throw new ForbiddenError('This item belongs to another user');

    const now = this.clock.now();
    if (input.name !== undefined) item.rename(input.name, now);
    if (input.note !== undefined) item.annotate(input.note, now);
    if (input.archived === true) item.archive(now);
    if (input.archived === false) item.restoreFromArchive(now);

    await this.items.save(item);
    return toItemDTO(item);
  }
}
