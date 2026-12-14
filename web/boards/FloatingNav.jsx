import { useEffect, useState } from 'react'
import { ArrowUp, LayoutGrid, RefreshCw } from 'lucide-react'
import { RuiSelect } from '../vendor/richuff-ui/react/index.js'
import { uiText } from '../i18n'
import './floating-nav.css'

/**
 * Floating quick-switcher shown on the right only when the top toolbar is scrolled out of view.
 */
export default function FloatingNav({ anchorRef, value, options, onChange, ariaLabel, onRefresh }) {
  const [outOfView, setOutOfView] = useState(false)

  useEffect(() => {
    const el = anchorRef?.current
    if (!el || typeof IntersectionObserver === 'undefined') return
    const obs = new IntersectionObserver(
      ([entry]) => {
        setOutOfView(!entry.isIntersecting && entry.boundingClientRect.top < 80)
      },
      { threshold: 0, rootMargin: '-56px 0px 0px 0px' },
    )
    obs.observe(el)
    return () => obs.disconnect()
  }, [anchorRef])

  if (!outOfView || !options?.length) return null

  return (
    <div className="hanami-float-nav" role="region" aria-label={ariaLabel || uiText('快捷切换菜单')}>
      <div className="hanami-float-nav__select">
        <LayoutGrid size={15} aria-hidden />
        <RuiSelect
          ariaLabel={ariaLabel}
          searchable
          value={value}
          options={options}
          onChange={(v) => {
            onChange?.(v)
            window.scrollTo({ top: 0, behavior: 'smooth' })
          }}
        />
      </div>
      {onRefresh ? (
        <button
          type="button"
          className="hanami-float-nav__btn"
          title={uiText('刷新')}
          aria-label={uiText('刷新')}
          onClick={onRefresh}
        >
          <RefreshCw size={15} aria-hidden />
        </button>
      ) : null}
      <button
        type="button"
        className="hanami-float-nav__btn"
        title={uiText('回到顶部')}
        aria-label={uiText('回到顶部')}
        onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
      >
        <ArrowUp size={15} aria-hidden />
      </button>
    </div>
  )
}
