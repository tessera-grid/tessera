import { createSearchMatch } from '../../util/searchMatch'
import styles from './SearchMatch.module.css'

/** Keep the original label and mark only the characters matched by the search. */
export const SearchMatch = ({
  text,
  query,
}: {
  text: string
  query?: string
}) => {
  const match = query && createSearchMatch(query)
  return match && match.test(text)
    ? text.split(match).map((part, i) =>
        i % 2 ? (
          <mark className={styles.match} key={i}>
            {part}
          </mark>
        ) : (
          part
        ),
      )
    : text
}
