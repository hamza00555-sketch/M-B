import { useMemo } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Header, EmptyState, Page } from '../components/ui'

export default function MissingQuestions() {
  const navigate = useNavigate()
  const { candidates, reviewsFor } = useApp()

  // تجميع الأسئلة المفتوحة لكل مرشحة
  const grouped = useMemo(() => {
    return candidates
      .map((c) => {
        const questions = new Set<string>()
        reviewsFor(c.id).forEach((r) =>
          r.missingQuestions.forEach((q) => questions.add(q))
        )
        return { candidate: c, questions: [...questions] }
      })
      .filter((g) => g.questions.length > 0)
  }, [candidates, reviewsFor])

  return (
    <>
      <Header title="الأسئلة الناقصة" />
      <Page>
        {grouped.length === 0 ? (
          <EmptyState
            title="لا توجد أسئلة مفتوحة"
            subtitle="أضيفي أسئلة من صفحة المرشحة لتظهر هنا"
          />
        ) : (
          <div className="space-y-4">
            {grouped.map(({ candidate, questions }) => (
              <section key={candidate.id} className="card">
                <button
                  onClick={() => navigate(`/candidate/${candidate.id}`)}
                  className="mb-2 text-lg font-bold text-brand-800"
                >
                  {candidate.firstName} {candidate.familyName}
                </button>
                <ul className="space-y-2">
                  {questions.map((q) => (
                    <li
                      key={q}
                      className="flex items-start gap-2 text-slate-700"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                      <span>{q}</span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        )}
      </Page>
    </>
  )
}
