import { useEffect } from 'react'

const BANNER_HEIGHT = '34px'

export default function PreviewBanner() {
  useEffect(() => {
    document.documentElement.style.setProperty('--preview-banner-height', BANNER_HEIGHT)
    return () => {
      document.documentElement.style.setProperty('--preview-banner-height', '0px')
    }
  }, [])

  return (
    <div style={{
      position:       'fixed',
      top:            0,
      left:           0,
      right:          0,
      height:         BANNER_HEIGHT,
      zIndex:         200,
      background:     'var(--color-bg-surface)',
      borderBottom:   '1px solid var(--color-border)',
      display:        'flex',
      alignItems:     'center',
      justifyContent: 'center',
      gap:            '10px',
      fontFamily:     'var(--font-mono)',
      fontSize:       '11px',
      color:          'var(--color-text-secondary)',
      letterSpacing:  '0.04em',
    }}>
      <span style={{
        background:    'rgba(249,115,22,0.12)',
        color:         'var(--color-accent)',
        fontWeight:    700,
        padding:       '2px 8px',
        borderRadius:  '4px',
        fontSize:      '10px',
        letterSpacing: '0.08em',
        textTransform: 'uppercase',
      }}>
        Beta
      </span>
      We're still cooking — noticed something off?{' '}
      <a
        href="mailto:hello@restau-rant.com?subject=Bug report"
        style={{ color: 'var(--color-text-primary)', textDecoration: 'underline' }}
      >
        Let us know
      </a>
    </div>
  )
}
