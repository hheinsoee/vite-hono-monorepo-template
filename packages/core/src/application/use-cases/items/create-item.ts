import { Item } from '../../../domain/index.js';
import type { ItemDTO } from '../../dto.js';
import { toItemDTO } from '../../dto.js';
import type { ItemRepository } from '../../ports/repositories.js';
import type { Clock, IdGenerator } from '../../ports/services.js';
import type { Caller, UseCase } from '../use-case.js';

export interface CreateItemInput {
  name: string;
  note?: string;
}

export class CreateItem implements UseCase<CreateItemInput, ItemDTO> {
  constructor(
    private readonly items: ItemRepository,
    private readonly ids: IdGenerator,
    private readonly clock: Clock,
  ) {}

  async execute(input: CreateItemInput, caller: Caller): Promise<ItemDTO> {
    const item = Item.create({
      id: this.ids.next(),
      ownerId: caller.userId,
      name: input.name,
      note: input.note,
      now: this.clock.now(),
    });
    await this.items.save(item);
    return toItemDTO(item);
  }
}
