import { useState } from 'react'
import { t } from '../i18n'

// The full text always stays in the DOM; on narrow screens CSS hides the rest
// until the toggle is pressed. The toggle itself is hidden on wide screens.
export default function Disclaimer() {
  const [expanded, setExpanded] = useState(false)
  const text = t('disclaimer')
  const cut = text.indexOf('. ') + 1
  const first = text.slice(0, cut)
  const rest = text.slice(cut)
  return (
    <div className={`disclaimer${expanded ? ' expanded' : ''}`}>
      <p>
        <span>{first}</span>
        <span className="disclaimer-rest">{rest}</span>
      </p>
      <button type="button" className="link-button disclaimer-toggle" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}>
        {expanded ? t('disclaimerShowLess') : t('disclaimerReadMore')}
      </button>
    </div>
  )
}
