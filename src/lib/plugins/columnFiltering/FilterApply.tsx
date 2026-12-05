/** «Применить» панели фильтра в серверном режиме (ADR 0154): отправляет условие черновика. */
import { useUiComponent } from '../../ui/components'
import { useLocalization } from '../../core/localization'
import { Button as BuiltinButton } from '../../ui/Button'
import { columnFilteringLabels } from './labels'

export const FilterApply = ({
  dirty,
  commit,
}: {
  dirty: boolean
  commit: () => void
}) => {
  const Button = useUiComponent('Button', BuiltinButton)
  const labels = useLocalization()
  return (
    // eslint-disable-next-line react-hooks/static-components -- ADR 0243: тип контрола берётся из карты экземпляра.
    <Button disabled={!dirty} onClick={commit} data-testid="filter-apply">
      {columnFilteringLabels(labels).filterApply}
    </Button>
  )
}
