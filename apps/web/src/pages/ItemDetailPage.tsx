import { useQuery } from '@tanstack/react-query'
import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Badge, Button, Card, CardContent, CardHeader, CardTitle } from '@template/ui'
import { itemRoute } from '../router.js'
import { fetchItem } from '../lib/api.js'
import { LanguageSwitcher } from '../components/LanguageSwitcher.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

export function ItemDetailPage() {
  const { id } = itemRoute.useParams()
  const { t } = useTranslation()

  const { data: item, isLoading } = useQuery({
    queryKey: ['item', id],
    queryFn: () => fetchItem(id),
  })

  const title = item ? `${item.name} | Template App` : isLoading ? 'Template App' : `${t('item.notFound')} | Template App`
  useDocumentTitle(title)

  return (
    <main className="mx-auto flex min-h-screen max-w-2xl flex-col gap-6 p-8">
      <div className="flex items-center justify-between">
        <Link to="/">
          <Button variant="ghost" size="sm">
            ← {t('item.backHome')}
          </Button>
        </Link>
        <LanguageSwitcher />
      </div>

      {isLoading && <p className="text-muted-foreground">…</p>}

      {!isLoading && !item && (
        <Card>
          <CardContent className="p-6 text-muted-foreground">{t('item.notFound')}</CardContent>
        </Card>
      )}

      {item && (
        <Card>
          <CardHeader>
            <CardTitle className="text-xl">{item.name}</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <div className="flex flex-wrap gap-1.5">
              <Badge variant="secondary">{item.category}</Badge>
              <Badge variant="outline">{item.status}</Badge>
            </div>
            <pre className="rounded-md bg-muted p-3 text-xs text-muted-foreground">{JSON.stringify(item.specs, null, 2)}</pre>
          </CardContent>
        </Card>
      )}
    </main>
  )
}
