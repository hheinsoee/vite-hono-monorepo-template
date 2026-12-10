import { createDatabase } from './client.js';
import { item, user } from './schema/index.js';

/** Idempotent example data: two items for every existing user, so a fresh
 * sign-up sees a non-empty list. Replace with your own fixtures. */
const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL is required to seed');

const { db, close } = createDatabase(url, { max: 1 });
const now = new Date();
const EXAMPLES = [
  { suffix: 'first', name: 'First item', note: 'Created by the seed script.' },
  { suffix: 'second', name: 'Second item', note: 'Edit or delete me.' },
];

const users = await db.select({ id: user.id }).from(user);
for (const u of users) {
  for (const example of EXAMPLES) {
    await db
      .insert(item)
      .values({
        id: `${u.id}_${example.suffix}`,
        ownerId: u.id,
        name: example.name,
        note: example.note,
        createdAt: now,
        updatedAt: now,
      })
      .onConflictDoNothing();
  }
}

console.log(`seeded ${users.length * EXAMPLES.length} example items for ${users.length} users`);
await close();
