import { Link } from '@tanstack/react-router'
import { useTranslation } from 'react-i18next'
import { Button } from '@template/ui'
import { LanguageSwitcher } from '../components/LanguageSwitcher.js'
import { useDocumentTitle } from '../hooks/useDocumentTitle.js'

export function HomePage() {
  const { t } = useTranslation()
  useDocumentTitle('Template App')

  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-4 p-8">
      <div className="absolute right-6 top-6">
        <LanguageSwitcher />
      </div>
      <h1 className="text-2xl font-semibold text-foreground">{t('home.title')}</h1>
      <p className="text-muted-foreground">{t('home.subtitle')}</p>
      <Link to="/item/$id" params={{ id: 'replace-with-a-real-item-id' }}>
        <Button>Sample item page →</Button>
      </Link>
    </main>
  )
}
