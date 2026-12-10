import type { Item, Page, PageRequest } from '../../domain/index.js';

export interface ItemQuery extends PageRequest {
  ownerId: string;
  search?: string;
  archived?: boolean;
}

/** Ports are owned by the application layer; adapters in `@template/db` implement
 * them. Nothing here may mention SQL, HTTP or Drizzle. */
export interface ItemRepository {
  findById(id: string): Promise<Item | null>;
  search(query: ItemQuery): Promise<Page<Item>>;
  save(item: Item): Promise<void>;
  delete(id: string): Promise<void>;
}

export interface Repositories {
  items: ItemRepository;
}

/** One transactional scope for use cases that touch more than one aggregate. */
export interface UnitOfWork {
  run<T>(work: (repos: Repositories) => Promise<T>): Promise<T>;
}
