import { CircleAlert } from 'lucide-react'
import { Alert } from '../../../src/lib/ui/Alert'
import { Button } from '../../../src/lib/ui/Button'
import styles from './TranslationNotice.module.css'

export const TRANSLATION_TITLE = {
  ru: 'Перевод устарел',
  en: 'Translation out of date',
}
export const TRANSLATION_SUMMARY = {
  ru: 'Английская версия страницы обновилась. Перевод ещё не учитывает последние изменения.',
  en: 'The English page has been updated. The translation does not yet include the latest changes.',
}
export const TRANSLATION_LINK = {
  ru: 'Открыть английскую версию',
  en: 'Open the English version',
}

export function TranslationNotice({
  title = TRANSLATION_TITLE.ru,
  description = TRANSLATION_SUMMARY.ru,
  englishHref,
  linkLabel = TRANSLATION_LINK.ru,
}: {
  title?: string
  description?: string
  englishHref: string
  linkLabel?: string
}) {
  return (
    <Alert
      className={styles.notice}
      layout="stacked"
      role="note"
      shown
      icon={<CircleAlert width={16} height={16} />}
      title={title}
      description={description}
      action={
        <form action={englishHref} method="get">
          <Button type="submit">{linkLabel}</Button>
        </form>
      }
    />
  )
}
