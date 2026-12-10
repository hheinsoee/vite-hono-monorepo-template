import { Badge, Button, Card, CardContent, CardHeader, CardTitle, Input, Label, Skeleton, Textarea, useToast } from '@template/ui'
import { ArrowLeft, UploadCloud } from 'lucide-react'
import type { ChangeEvent, FormEvent } from 'react'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { createUploadTicket } from '../api/session.js'
import { ConfirmDialog } from '../components/confirm-dialog.js'
import { useDeleteItem, useItem, useUpdateItem } from '../hooks/use-item.js'

/** Detail route for a single resource: edit its fields, toggle its lifecycle
 * flag, delete it, and demonstrate the two-step upload flow
 * (`POST /v1/uploads` for a ticket, then `PUT` the bytes straight to
 * storage). Copy this shape for any other resource's detail screen. */
export function ItemDetailPage() {
  const { id } = useParams<{ id: string }>()
  const itemId = id ?? ''
  const navigate = useNavigate()
  const { toast } = useToast()

  const itemQuery = useItem(itemId)
  const updateItem = useUpdateItem(itemId)
  const deleteItem = useDeleteItem()

  const [name, setName] = useState('')
  const [note, setNote] = useState('')
  const [deleteOpen, setDeleteOpen] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [publicUrl, setPublicUrl] = useState<string | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (itemQuery.data) {
      setName(itemQuery.data.name)
      setNote(itemQuery.data.note)
    }
  }, [itemQuery.data])

  async function handleSave(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    try {
      await updateItem.mutateAsync({ name, note })
      toast({ title: 'Item saved', variant: 'success' })
    } catch (error) {
      toast({
        title: 'Could not save item',
        description: error instanceof Error ? error.message : undefined,
        variant: 'danger',
      })
    }
  }

  async function handleToggleArchive() {
    if (!itemQuery.data) return
    try {
      await updateItem.mutateAsync({ archived: !itemQuery.data.archived })
      toast({ title: itemQuery.data.archived ? 'Item restored' : 'Item archived', variant: 'success' })
    } catch (error) {
      toast({
        title: 'Could not update item',
        description: error instanceof Error ? error.message : undefined,
        variant: 'danger',
      })
    }
  }

  async function handleDelete() {
    try {
      await deleteItem.mutateAsync(itemId)
      toast({ title: 'Item deleted', variant: 'success' })
      navigate('/', { replace: true })
    } catch (error) {
      toast({
        title: 'Could not delete item',
        description: error instanceof Error ? error.message : undefined,
        variant: 'danger',
      })
      setDeleteOpen(false)
    }
  }

  async function handleUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return

    setUploading(true)
    try {
      const extension = file.name.includes('.') ? file.name.split('.').pop() : undefined
      const ticket = await createUploadTicket({ contentType: file.type, extension })
      await fetch(ticket.uploadUrl, { method: 'PUT', headers: { 'Content-Type': file.type }, body: file })
      setPublicUrl(ticket.publicUrl)
      toast({ title: 'File uploaded', variant: 'success' })
    } catch (error) {
      toast({
        title: 'Upload failed',
        description: error instanceof Error ? error.message : undefined,
        variant: 'danger',
      })
    } finally {
      setUploading(false)
    }
  }

  return (
    <div className="flex flex-col gap-4">
      <Link to="/" className="flex w-fit items-center gap-1 text-sm text-muted-foreground hover:text-foreground">
        <ArrowLeft aria-hidden="true" className="size-4" />
        Back to items
      </Link>

      {itemQuery.isPending ? (
        <Skeleton className="h-64 w-full" />
      ) : itemQuery.isError ? (
        <Card>
          <CardContent className="flex flex-col items-center gap-3 p-10 text-center">
            <p className="text-sm text-muted-foreground">
              {itemQuery.error instanceof Error ? itemQuery.error.message : 'Could not load this item.'}
            </p>
            <Button onClick={() => itemQuery.refetch()}>Retry</Button>
          </CardContent>
        </Card>
      ) : (
        <>
          <Card>
            <CardHeader className="flex-row items-center justify-between">
              <CardTitle>{itemQuery.data.name}</CardTitle>
              <Badge variant={itemQuery.data.archived ? 'secondary' : 'default'}>
                {itemQuery.data.archived ? 'Archived' : 'Active'}
              </Badge>
            </CardHeader>
            <CardContent>
              <form className="flex flex-col gap-4" onSubmit={handleSave}>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="item-name">Name</Label>
                  <Input
                    id="item-name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                    minLength={2}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="item-note">Note</Label>
                  <Textarea id="item-note" value={note} onChange={(event) => setNote(event.target.value)} />
                </div>
                <div className="flex justify-between gap-2">
                  <div className="flex gap-2">
                    <Button type="button" variant="outline" onClick={handleToggleArchive} disabled={updateItem.isPending}>
                      {itemQuery.data.archived ? 'Restore' : 'Archive'}
                    </Button>
                    <Button
                      type="button"
                      variant="destructive"
                      onClick={() => setDeleteOpen(true)}
                      disabled={deleteItem.isPending}
                    >
                      Delete
                    </Button>
                  </div>
                  <Button type="submit" disabled={updateItem.isPending}>
                    {updateItem.isPending ? 'Saving…' : 'Save changes'}
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Attachment</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-col gap-3">
              <Button
                type="button"
                variant="outline"
                className="w-fit"
                disabled={uploading}
                onClick={() => fileInputRef.current?.click()}
              >
                <UploadCloud aria-hidden="true" className="size-4" />
                {uploading ? 'Uploading…' : 'Upload a file'}
              </Button>
              <input
                ref={fileInputRef}
                type="file"
                className="hidden"
                disabled={uploading}
                onChange={handleUpload}
              />
              {publicUrl ? (
                <p className="truncate text-sm text-muted-foreground">
                  Uploaded:{' '}
                  <a href={publicUrl} target="_blank" rel="noreferrer" className="text-foreground hover:underline">
                    {publicUrl}
                  </a>
                </p>
              ) : null}
            </CardContent>
          </Card>
        </>
      )}

      <ConfirmDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        title={`Delete "${itemQuery.data?.name ?? 'this item'}"?`}
        description="This cannot be undone."
        confirmLabel="Delete"
        destructive
        pending={deleteItem.isPending}
        onConfirm={handleDelete}
      />
    </div>
  )
}
