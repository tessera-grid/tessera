import { expectTypeOf, it } from 'vitest'
import type {
  FeatureController,
  usePaginationController,
  useQuickSearchController,
} from '../../plugins'

it('DCMP24: публичные контроллеры имеют четыре обязательных поля и типизированные команды', () => {
  type Shape = FeatureController<unknown, unknown, unknown, unknown>
  type Pager = ReturnType<typeof usePaginationController>
  type Search = ReturnType<typeof useQuickSearchController>
  expectTypeOf<Pager>().toExtend<Shape>()
  expectTypeOf<Search>().toExtend<Shape>()
  expectTypeOf<Omit<Pager, 'status'>>().not.toExtend<Shape>()
  expectTypeOf<Pager['commands']['goTo']>().parameters.toEqualTypeOf<
    [index: number]
  >()
  expectTypeOf<Search['commands']['input']>().parameters.toEqualTypeOf<
    [value: string]
  >()
})
