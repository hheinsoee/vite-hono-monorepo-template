import type { ItemDTO } from '@template/core'
import {
  Badge,
  Button,
  Dialog,
  DropdownMenu,
  EmptyState,
  Input,
  Label,
  Pagination,
  Select,
  Skeleton,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
  Textarea,
  useToast,
} from '@template/ui'
import { ArrowDown, ArrowUp, MoreHorizontal, PackageOpen, Plus } from 'lucide-react'
import type { FormEvent } from 'react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import type { ListItemsParams } from '../api/items.js'
import { ConfirmDialog } from '../components/confirm-dialog.js'
import { useCreateItem, useDeleteItem, useUpdateItem } from '../hooks/use-item.js'
import { useItems } from '../hooks/use-items.js'

const PAGE_SIZE = 20

type ArchivedFilter = 'all' | 'active' | 'archived'
type SortColumn = NonNullable<ListItemsParams['sortBy']>
type PendingAction = { item: ItemDTO; kind: 'archive' | 'restore' | 'delete' }

const SORT_COLUMNS: { key: SortColumn; label: string }[] = [
  { key: 'name', label: 'Name' },
  { key: 'createdAt', label: 'Created' },
  { key: 'updatedAt', label: 'Updated' },
]

/** The list route every resource slice needs: search, a status filter, a
 * sortable/paginated table driven entirely by query params (the table never
 * sorts or slices locally), and row actions behind a confirmation. Copy this
 * shape when adding a new resource. */
export function ItemsPage() {
  const { toast } = useToast()
  const [page, setPage] = useState(1)
  const [search, setSearch] = useState('')
  const [archivedFilter, setArchivedFilter] = useState<ArchivedFilter>('all')
  const [sortBy, setSortBy] = useState<SortColumn>('createdAt')
  const [sortDir, setSortDir] = useState<'asc' | 'desc'>('desc')
  const [createOpen, setCreateOpen] = useState(false)
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [pendingAction, setPendingAction] = useState<PendingAction | null>(null)

  const params: ListItemsParams = {
    page,
    pageSize: PAGE_SIZE,
    sortBy,
    sortDir,
    search: search || undefined,
    archived: archivedFilter === 'all' ? undefined : archivedFilter === 'archived',
  }

  const itemsQuery = useItems(params)
  const updateItem = useUpdateItem(pendingAction?.item.id ?? '')
  const deleteItem = useDeleteItem()

  function toggleSort(column: SortColumn) {
    if (sortBy === column) {
      setSortDir((current) => (current === 'asc' ? 'desc' : 'asc'))
    } else {
      setSortBy(column)
      setSortDir('asc')
    }
    setPage(1)
  }

  async function confirmPendingAction() {
    if (!pendingAction) return
    try {
      if (pendingAction.kind === 'delete') {
        await deleteItem.mutateAsync(pendingAction.item.id)
        toast({ title: 'Item deleted', variant: 'success' })
      } else {
        await updateItem.mutateAsync({ archived: pendingAction.kind === 'archive' })
        toast({ title: pendingAction.kind === 'archive' ? 'Item archived' : 'Item restored', variant: 'success' })
      }
      setPendingAction(null)
    } catch (error) {
      toast({
        title: 'Action failed',
        description: error instanceof Error ? error.message : undefined,
        variant: 'danger',
      })
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-lg font-semibold text-foreground">Items</h1>
        <Button onClick={() => setCreateOpen(true)}>
          <Plus aria-hidden="true" className="size-4" />
          New item
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <Input
          placeholder="Search items…"
          value={search}
          onChange={(event) => {
            setSearch(event.target.value)
            setPage(1)
          }}
          className="max-w-xs"
        />
        <Select
          value={archivedFilter}
          onChange={(event) => {
            setArchivedFilter(event.target.value as ArchivedFilter)
            setPage(1)
          }}
          className="max-w-40"
        >
          <option value="all">All items</option>
          <option value="active">Active only</option>
          <option value="archived">Archived only</option>
        </Select>
      </div>

      {itemsQuery.isPending ? (
        <div className="flex flex-col gap-2">
          {Array.from({ length: 5 }).map((_, index) => (
            <Skeleton key={index} className="h-12 w-full" />
          ))}
        </div>
      ) : itemsQuery.isError ? (
        <EmptyState
          title="Could not load items"
          description={itemsQuery.error instanceof Error ? itemsQuery.error.message : undefined}
          action={<Button onClick={() => itemsQuery.refetch()}>Retry</Button>}
        />
      ) : itemsQuery.data.items.length === 0 ? (
        <EmptyState
          icon={<PackageOpen aria-hidden="true" className="size-6" />}
          title="No items yet"
          description="Create your first item to see it here."
          action={<Button onClick={() => setCreateOpen(true)}>New item</Button>}
        />
      ) : (
        <>
          <Table>
            <TableHeader>
              <TableRow>
                {SORT_COLUMNS.map(({ key, label }) => (
                  <TableHead key={key}>
                    <button
                      type="button"
                      className="flex items-center gap-1 font-medium"
                      onClick={() => toggleSort(key)}
                    >
                      {label}
                      {sortBy === key ? (
                        sortDir === 'asc' ? (
                          <ArrowUp aria-hidden="true" className="size-3" />
                        ) : (
                          <ArrowDown aria-hidden="true" className="size-3" />
                        )
                      ) : null}
                    </button>
                  </TableHead>
                ))}
                <TableHead>Status</TableHead>
                <TableHead className="w-10" />
              </TableRow>
            </TableHeader>
            <TableBody>
              {itemsQuery.data.items.map((item) => (
                <TableRow key={item.id}>
                  <TableCell>
                    <Link to={`/items/${item.id}`} className="font-medium text-foreground hover:underline">
                      {item.name}
                    </Link>
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(item.createdAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell className="text-muted-foreground">
                    {new Date(item.updatedAt).toLocaleDateString()}
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.archived ? 'secondary' : 'default'}>
                      {item.archived ? 'Archived' : 'Active'}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <DropdownMenu
                      open={openMenuId === item.id}
                      onOpenChange={(open) => setOpenMenuId(open ? item.id : null)}
                      trigger={
                        <Button variant="ghost" size="icon" aria-label="Row actions">
                          <MoreHorizontal aria-hidden="true" className="size-4" />
                        </Button>
                      }
                      items={[
                        {
                          key: 'toggle-archive',
                          label: item.archived ? 'Restore' : 'Archive',
                          onSelect: () => setPendingAction({ item, kind: item.archived ? 'restore' : 'archive' }),
                        },
                        {
                          key: 'delete',
                          label: 'Delete',
                          destructive: true,
                          onSelect: () => setPendingAction({ item, kind: 'delete' }),
                        },
                      ]}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <Pagination
            page={itemsQuery.data.page}
            pageSize={itemsQuery.data.pageSize}
            total={itemsQuery.data.total}
            onPageChange={setPage}
          />
        </>
      )}

      <Dialog open={createOpen} onOpenChange={setCreateOpen} title="New item" description="Add an item to your list.">
        <CreateItemForm onDone={() => setCreateOpen(false)} />
      </Dialog>

      <ConfirmDialog
        open={pendingAction !== null}
        onOpenChange={(open) => !open && setPendingAction(null)}
        title={
          pendingAction?.kind === 'delete'
            ? `Delete "${pendingAction.item.name}"?`
            : pendingAction?.kind === 'archive'
              ? `Archive "${pendingAction.item.name}"?`
              : `Restore "${pendingAction?.item.name}"?`
        }
        description={pendingAction?.kind === 'delete' ? 'This cannot be undone.' : undefined}
        confirmLabel={
          pendingAction?.kind === 'delete' ? 'Delete' : pendingAction?.kind === 'archive' ? 'Archive' : 'Restore'
        }
        destructive={pendingAction?.kind === 'delete'}
        pending={updateItem.isPending || deleteItem.isPending}
        onConfirm={confirmPendingAction}
      />
    </div>
  )
}

function CreateItemForm({ onDone }: { onDone: () => void }) {
  const { toast } = useToast()
  const createItem = useCreateItem()
  const [name, setName] = useState('')
  const [note, setNote] = useState('')

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      await createItem.mutateAsync({ name, note: note || undefined })
      toast({ title: 'Item created', variant: 'success' })
      setName('')
      setNote('')
      onDone()
    } catch (error) {
      toast({
        title: 'Could not create item',
        description: error instanceof Error ? error.message : undefined,
        variant: 'danger',
      })
    }
  }

  return (
    <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="new-item-name">Name</Label>
        <Input
          id="new-item-name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
          minLength={2}
        />
      </div>
      <div className="flex flex-col gap-1.5">
        <Label htmlFor="new-item-note">Note</Label>
        <Textarea id="new-item-note" value={note} onChange={(event) => setNote(event.target.value)} />
      </div>
      <div className="flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onDone} disabled={createItem.isPending}>
          Cancel
        </Button>
        <Button type="submit" disabled={createItem.isPending}>
          {createItem.isPending ? 'Creating…' : 'Create item'}
        </Button>
      </div>
    </form>
  )
}
