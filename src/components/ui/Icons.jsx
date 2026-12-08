// Shared SVG line-art icons — Lucide-compatible style
// Usage: <IconSearch size={20} /> — all use currentColor

const BASE = { fill: 'none', stroke: 'currentColor', strokeLinecap: 'round', strokeLinejoin: 'round' }

export function IconX({ size = 16 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth="2" aria-hidden="true">
    <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
  </svg>
}

export function IconSearch({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth="1.75" aria-hidden="true">
    <circle cx="11" cy="11" r="8" /><path d="m21 21-4.35-4.35" />
  </svg>
}

export function IconCamera({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth="1.75" aria-hidden="true">
    <path d="M14.5 4h-5L7 7H4a2 2 0 0 0-2 2v9a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2h-3l-2.5-3z" />
    <circle cx="12" cy="13" r="3" />
  </svg>
}

export function IconChartBar({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth="1.75" aria-hidden="true">
    <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" />
    <line x1="6" y1="20" x2="6" y2="14" /><line x1="2" y1="20" x2="22" y2="20" />
  </svg>
}

export function IconTrendingUp({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth="1.75" aria-hidden="true">
    <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" /><polyline points="16 7 22 7 22 13" />
  </svg>
}

export function IconMessageSquare({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth="1.75" aria-hidden="true">
    <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
  </svg>
}

export function IconEdit({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth="1.75" aria-hidden="true">
    <path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7" />
    <path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z" />
  </svg>
}

export function IconMicroscope({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth="1.75" aria-hidden="true">
    <path d="M6 18h8" /><path d="M3 22h18" />
    <path d="M14 22a7 7 0 1 0 0-14h-1" />
    <path d="M9 14h2" /><path d="M9 12a2 2 0 0 1-2-2V6h6v4a2 2 0 0 1-2 2Z" />
    <path d="M12 6V3a1 1 0 0 0-1-1H9a1 1 0 0 0-1 1v3" />
  </svg>
}

export function IconLock({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth="1.75" aria-hidden="true">
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
}

export function IconShieldLock({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth="1.75" aria-hidden="true">
    <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
    <rect x="9" y="11" width="6" height="6" rx="1" />
    <path d="M12 11V9a1 1 0 0 1 1-1h0a1 1 0 0 1 1 1v2" />
  </svg>
}

export function IconCheckCircle({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth="1.75" aria-hidden="true">
    <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
    <polyline points="22 4 12 14.01 9 11.01" />
  </svg>
}

export function IconCheck({ size = 16 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth="2.5" aria-hidden="true">
    <polyline points="20 6 9 17 4 12" />
  </svg>
}

export function IconSparkles({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth="1.75" aria-hidden="true">
    <path d="m12 3-1.912 5.813a2 2 0 0 1-1.275 1.275L3 12l5.813 1.912a2 2 0 0 1 1.275 1.275L12 21l1.912-5.813a2 2 0 0 1 1.275-1.275L21 12l-5.813-1.912a2 2 0 0 1-1.275-1.275L12 3Z" />
    <path d="M5 3v4" /><path d="M19 17v4" /><path d="M3 5h4" /><path d="M17 19h4" />
  </svg>
}

export function IconStore({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth="1.75" aria-hidden="true">
    <path d="M3 7h18" /><path d="M5 7 7 3h10l2 4" />
    <rect x="3" y="7" width="18" height="14" rx="1" />
    <path d="M12 7v14" /><path d="M3 14h18" />
  </svg>
}

export function IconMapPin({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth="1.75" aria-hidden="true">
    <path d="M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0Z" />
    <circle cx="12" cy="10" r="3" />
  </svg>
}

export function IconMail({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth="1.75" aria-hidden="true">
    <rect width="20" height="16" x="2" y="4" rx="2" />
    <path d="m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7" />
  </svg>
}

export function IconUtensils({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth="1.75" aria-hidden="true">
    <path d="M3 2v7c0 1.1.9 2 2 2h4a2 2 0 0 0 2-2V2" />
    <path d="M7 2v20" />
    <path d="M21 15V2a5 5 0 0 0-5 5v6c0 1.1.9 2 2 2h3z" />
    <path d="M21 15v7" />
  </svg>
}

export function IconWarning({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth="1.75" aria-hidden="true">
    <path d="m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3Z" />
    <line x1="12" y1="9" x2="12" y2="13" /><line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
}

export function IconFlame({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth="1.75" aria-hidden="true">
    <path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 3z" />
  </svg>
}

export function IconTrash({ size = 20 }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth="1.75" aria-hidden="true">
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
    <path d="M10 11v6" /><path d="M14 11v6" />
    <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
  </svg>
}
