import { ValidationError } from '../shared/errors.js';

export interface ItemProps {
  id: string;
  ownerId: string;
  name: string;
  note: string;
  archived: boolean;
  createdAt: Date;
  updatedAt: Date;
}

/** Example aggregate. Replace it with your own: the shape of this file — private
 * props, a `create` factory that enforces invariants, a `restore` for
 * persistence, and behaviour methods instead of setters — is the template. */
export class Item {
  private constructor(private props: ItemProps) {}

  static create(input: { id: string; ownerId: string; name: string; note?: string; now: Date }): Item {
    const name = input.name.trim();
    if (name.length < 2) throw new ValidationError('Name must be at least 2 characters', 'name');
    if (name.length > 120) throw new ValidationError('Name must be at most 120 characters', 'name');
    return new Item({
      id: input.id,
      ownerId: input.ownerId,
      name,
      note: (input.note ?? '').trim(),
      archived: false,
      createdAt: input.now,
      updatedAt: input.now,
    });
  }

  /** Rehydration from a row: invariants held when it was written. */
  static restore(props: ItemProps): Item {
    return new Item(props);
  }

  get id(): string {
    return this.props.id;
  }
  get ownerId(): string {
    return this.props.ownerId;
  }
  get snapshot(): Readonly<ItemProps> {
    return this.props;
  }

  rename(name: string, now: Date): void {
    const next = name.trim();
    if (next.length < 2) throw new ValidationError('Name must be at least 2 characters', 'name');
    this.props = { ...this.props, name: next, updatedAt: now };
  }

  annotate(note: string, now: Date): void {
    this.props = { ...this.props, note: note.trim(), updatedAt: now };
  }

  archive(now: Date): void {
    this.props = { ...this.props, archived: true, updatedAt: now };
  }

  restoreFromArchive(now: Date): void {
    this.props = { ...this.props, archived: false, updatedAt: now };
  }
}
