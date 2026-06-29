import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Header, EmptyState, Page } from '../components/ui'
import { CandidateCard } from '../components/CandidateCard'

type Filter =
  | 'الكل'
  | 'الأقرب لمحمد'
  | 'الأقرب لبكري'
  | 'تحتاج سؤال'
  | 'غير واضحة'

const filters: Filter[] = [
  'الكل',
  'الأقرب لمحمد',
  'الأقرب لبكري',
  'تحتاج سؤال',
  'غير واضحة'
]

export default function CandidatesList() {
  const navigate = useNavigate()
  const { candidates, reviewsFor, scoreFor } = useApp()
  const [filter, setFilter] = useState<Filter>('الكل')

  const sorted = useMemo(
    () => [...candidates].sort((a, b) => b.createdAt - a.createdAt),
    [candidates]
  )

  const visible = useMemo(() => {
    return sorted.filter((c) => {
      const score = scoreFor(c.id)
      const reviews = reviewsFor(c.id)
      const hasQuestions = reviews.some(
        (r) => r.missingQuestions.length > 0
      )
      switch (filter) {
        case 'الأقرب لمحمد':
          return score.closest === 'محمد'
        case 'الأقرب لبكري':
          return score.closest === 'بكري'
        case 'تحتاج سؤال':
          return hasQuestions
        case 'غير واضحة':
          return score.overallLevel === 'غير واضحة'
        default:
          return true
      }
    })
  }, [sorted, filter, scoreFor, reviewsFor])

  return (
    <>
      <Header title="المرشحات" />
      <Page>
        {candidates.length === 0 ? (
          <EmptyState
            title="لسه ما أضفتم مرشحات"
            subtitle="ابدأوا بإضافة أول مرشحة"
            action={
              <button
                onClick={() => navigate('/add')}
                className="btn-primary"
              >
                إضافة مرشحة
              </button>
            }
          />
        ) : (
          <>
            {/* فلترة أفقية */}
            <div className="-mx-4 mb-4 flex gap-2 overflow-x-auto px-4 pb-1">
              {filters.map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`shrink-0 rounded-full border-2 px-4 py-2 text-sm font-bold transition active:scale-95 ${
                    filter === f
                      ? 'border-brand-600 bg-brand-700 text-white'
                      : 'border-slate-200 bg-white text-slate-600'
                  }`}
                >
                  {f}
                </button>
              ))}
            </div>

            {visible.length === 0 ? (
              <p className="mt-8 text-center text-slate-400">
                لا توجد مرشحات في هذا التصنيف.
              </p>
            ) : (
              <div className="space-y-3">
                {visible.map((c) => (
                  <CandidateCard key={c.id} candidate={c} />
                ))}
              </div>
            )}
          </>
        )}
      </Page>
    </>
  )
}
