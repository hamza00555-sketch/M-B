import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import type { ClosestPerson, MatchLevel } from '../types'

// ===== رأس الصفحة مع زر رجوع واضح =====
export function Header({
  title,
  back = true,
  onBack
}: {
  title: string
  back?: boolean
  onBack?: () => void
}) {
  const navigate = useNavigate()
  return (
    <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-slate-100 bg-[#f6f8f7]/95 px-4 py-3 backdrop-blur">
      {back && (
        <button
          aria-label="رجوع"
          onClick={() => (onBack ? onBack() : navigate(-1))}
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 active:scale-95"
        >
          {/* السهم يشير لليمين في RTL = رجوع */}
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none">
            <path
              d="M9 6l6 6-6 6"
              stroke="currentColor"
              strokeWidth="2.2"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
        </button>
      )}
      <h1 className="text-lg font-bold text-slate-800">{title}</h1>
    </header>
  )
}

// ===== حاوية الصفحة =====
export function Page({ children }: { children: ReactNode }) {
  return (
    <div className="mx-auto min-h-screen w-full max-w-md px-4 pb-28 pt-4">
      {children}
    </div>
  )
}

// شريط أزرار ثابت في الأسفل (للحفظ / التالي)
export function StickyBar({ children }: { children: ReactNode }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-slate-100 bg-white/95 backdrop-blur">
      <div className="mx-auto w-full max-w-md p-4">{children}</div>
    </div>
  )
}

// ===== حالة فارغة لطيفة =====
export function EmptyState({
  title,
  subtitle,
  action
}: {
  title: string
  subtitle?: string
  action?: ReactNode
}) {
  return (
    <div className="mt-10 flex flex-col items-center px-6 text-center">
      <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-brand-50 text-brand-600">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 5v14M5 12h14"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      <p className="text-lg font-bold text-slate-700">{title}</p>
      {subtitle && <p className="mt-1 text-slate-500">{subtitle}</p>}
      {action && <div className="mt-5 w-full">{action}</div>}
    </div>
  )
}

// ===== شارة مستوى الترشيح (لون + نص دائمًا) =====
const levelStyles: Record<MatchLevel, string> = {
  قوية: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  مناسبة: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  محتملة: 'bg-amber-100 text-amber-800 border-amber-200',
  'غير واضحة': 'bg-slate-100 text-slate-600 border-slate-200',
  ضعيفة: 'bg-rose-100 text-rose-700 border-rose-200'
}

const levelDot: Record<MatchLevel, string> = {
  قوية: 'bg-emerald-500',
  مناسبة: 'bg-emerald-400',
  محتملة: 'bg-amber-400',
  'غير واضحة': 'bg-slate-400',
  ضعيفة: 'bg-rose-400'
}

export function LevelBadge({ level }: { level: MatchLevel }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-sm font-bold ${levelStyles[level]}`}
    >
      <span className={`h-2 w-2 rounded-full ${levelDot[level]}`} />
      {level}
    </span>
  )
}

// ===== شارة أقرب ترشيح =====
export function ClosestBadge({ closest }: { closest: ClosestPerson }) {
  const isUnclear = closest === 'غير واضح'
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-sm font-bold ${
        isUnclear
          ? 'bg-slate-100 text-slate-600'
          : 'bg-brand-50 text-brand-800'
      }`}
    >
      {isUnclear ? 'أقرب ترشيح غير واضح' : `أقرب لـ ${closest}`}
    </span>
  )
}

// ===== تاق صغير للعرض (غير قابل للنقر) =====
export function TagChip({
  tag,
  count
}: {
  tag: string
  count?: number
}) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-3 py-1 text-sm text-slate-700">
      {tag}
      {count !== undefined && count > 1 && (
        <span className="font-bold text-brand-700">×{count}</span>
      )}
    </span>
  )
}
