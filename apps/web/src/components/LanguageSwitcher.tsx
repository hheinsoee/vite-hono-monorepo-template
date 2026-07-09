import { useTranslation } from 'react-i18next'
import { Button } from '@template/ui'

export function LanguageSwitcher() {
  const { i18n } = useTranslation()

  return (
    <Button
      variant="outline"
      size="sm"
      onClick={() => i18n.changeLanguage(i18n.language === 'en' ? 'es' : 'en')}
    >
      {i18n.language === 'en' ? 'EN' : 'ES'}
    </Button>
  )
}
