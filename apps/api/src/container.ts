import { CreateItem, DeleteItem, GetItem, ListItems, UpdateItem } from '@template/core';
import type { Clock, IdGenerator, Repositories } from '@template/core';
import { buildRepositories, createDatabase, DrizzleUnitOfWork } from '@template/db';
import type { Database } from '@template/db';
import { S3FileStorage } from '@template/storage';
import { randomUUID } from 'node:crypto';
import { createAuth } from './auth.js';
import type { Auth } from './auth.js';
import type { ApiConfig } from './config.js';

const clock: Clock = { now: () => new Date() };
const ids: IdGenerator = { next: () => randomUUID() };

export interface Container {
  db: Database;
  close: () => Promise<void>;
  storage: S3FileStorage;
  repos: Repositories;
  uow: DrizzleUnitOfWork;
  auth: Auth;
  useCases: {
    listItems: ListItems;
    getItem: GetItem;
    createItem: CreateItem;
    updateItem: UpdateItem;
    deleteItem: DeleteItem;
  };
}

/** Composition root: the only module allowed to know every concrete class.
 * Adding a use case here never requires editing an existing one. */
export function createContainer(config: ApiConfig): Container {
  const { db, close } = createDatabase(config.databaseUrl);
  const repos = buildRepositories(db);
  const uow = new DrizzleUnitOfWork(db);
  const storage = new S3FileStorage({
    endpoint: config.storage.endpoint,
    publicEndpoint: config.storage.publicEndpoint,
    bucket: config.storage.bucket,
    accessKeyId: config.storage.accessKeyId,
    secretAccessKey: config.storage.secretAccessKey,
    region: config.storage.region,
  });

  return {
    db,
    close,
    storage,
    repos,
    uow,
    auth: createAuth(db, config),
    useCases: {
      listItems: new ListItems(repos.items),
      getItem: new GetItem(repos.items),
      createItem: new CreateItem(repos.items, ids, clock),
      updateItem: new UpdateItem(repos.items, clock),
      deleteItem: new DeleteItem(repos.items),
    },
  };
}
