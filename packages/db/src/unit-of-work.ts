import type { Repositories, UnitOfWork } from '@template/core';
import type { Database } from './client.js';
import { DrizzleItemRepository } from './repositories/item-repository.js';

/** Builds the repository set over any connection — pool or open transaction. */
export const buildRepositories = (db: Database): Repositories => ({
  items: new DrizzleItemRepository(db),
});

/** Postgres transaction per use-case call; repositories inside see the tx. */
export class DrizzleUnitOfWork implements UnitOfWork {
  constructor(private readonly db: Database) {}

  run<T>(work: (repos: Repositories) => Promise<T>): Promise<T> {
    return this.db.transaction((tx) => work(buildRepositories(tx as unknown as Database)));
  }
}
