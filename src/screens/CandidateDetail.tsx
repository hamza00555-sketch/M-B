import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Header, LevelBadge, Page } from '../components/ui'
import { aggregateTags } from '../lib/scoring'
import { recommendationText } from '../lib/scoring'
import { presetQuestions } from '../data/questions'
import type { UserName } from '../types'

const ALL_USERS: UserName[] = ['أسماء', 'ليلى', 'هدى']

export default function CandidateDetail() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { user, candidates, reviewsFor, myReview, scoreFor, saveReview } =
    useApp()

  const candidate = candidates.find((c) => c.id === id)
  const reviews = reviewsFor(id)
  const mine = myReview(id)
  const score = scoreFor(id)
  const aggregated = useMemo(() => aggregateTags(reviews), [reviews])

  // اتحاد كل الأسئلة الناقصة من جميع الآراء
  const allQuestions = useMemo(() => {
    const set = new Set<string>()
    reviews.forEach((r) => r.missingQuestions.forEach((q) => set.add(q)))
    return [...set]
  }, [reviews])

  const [showQuestionPicker, setShowQuestionPicker] = useState(false)
  const [manualQ, setManualQ] = useState('')

  if (!candidate) {
    return (
      <>
        <Header title="المرشحة" />
        <Page>
          <p className="text-slate-500">المرشحة غير موجودة.</p>
        </Page>
      </>
    )
  }

  // حفظ أسئلة المستخدم الحالي (مع الحفاظ على بقية بياناته)
  async function saveMyQuestions(questions: string[]) {
    await saveReview(id, {
      selectedTags: mine?.selectedTags ?? [],
      impressionText: mine?.impressionText ?? '',
      missingQuestions: questions
    })
  }

  function toggleQuestion(q: string) {
    const current = mine?.missingQuestions ?? []
    const next = current.includes(q)
      ? current.filter((x) => x !== q)
      : [...current, q]
    void saveMyQuestions(next)
  }

  function addManual() {
    const q = manualQ.trim()
    if (!q) return
    const current = mine?.missingQuestions ?? []
    if (!current.includes(q)) void saveMyQuestions([...current, q])
    setManualQ('')
  }

  const myQuestions = mine?.missingQuestions ?? []

  return (
    <>
      <Header title={candidate.firstName} />
      <Page>
        {/* البطاقة الرئيسية */}
        <section className="card mb-4">
          <div className="flex items-start justify-between gap-2">
            <div>
              <h2 className="text-2xl font-bold text-slate-800">
                {candidate.firstName} {candidate.familyName}
              </h2>
              {candidate.motherName && (
                <p className="mt-1 text-slate-500">
                  والدتها: {candidate.motherName}
                </p>
              )}
            </div>
            <LevelBadge level={score.overallLevel} />
          </div>

          <div className="mt-4 rounded-2xl bg-slate-50 p-3">
            <p className="text-center text-lg font-bold text-slate-800">
              {recommendationText(score.overallLevel)}
            </p>
            <div className="mt-3 grid grid-cols-2 gap-2 text-center">
              <PersonResult
                name="محمد"
                level={score.محمد.level}
                active={score.closest === 'محمد'}
              />
              <PersonResult
                name="بكري"
                level={score.بكري.level}
                active={score.closest === 'بكري'}
              />
            </div>
            <p className="mt-3 text-center font-bold text-brand-700">
              {score.closest === 'غير واضح'
                ? 'أقرب ترشيح: غير واضح'
                : `أقرب ترشيح: ${score.closest}`}
            </p>
          </div>
        </section>

        {/* زر التقييم الخاص بالمستخدم */}
        <button
          onClick={() => navigate(`/candidate/${id}/tags1`)}
          className="btn-secondary mb-4"
        >
          {mine ? `تعديل رأيك يا ${user}` : `أضيفي رأيك يا ${user}`}
        </button>

        {/* التاقات المجمعة */}
        <section className="card mb-4">
          <h3 className="mb-3 font-bold text-slate-600">الصفات المجمّعة</h3>
          {aggregated.length === 0 ? (
            <p className="text-slate-400">لا توجد صفات بعد.</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {aggregated.map((t) => (
                <span
                  key={t.tag}
                  className="inline-flex items-center gap-1 rounded-full bg-brand-50 px-3 py-1.5 text-sm font-bold text-brand-800"
                >
                  {t.tag}
                  <span className="text-brand-500">×{t.count}</span>
                </span>
              ))}
            </div>
          )}
        </section>

        {/* آراء الأخوات كل واحدة على حدة */}
        <section className="mb-4">
          <h3 className="mb-3 font-bold text-slate-600">آراء الأخوات</h3>
          <div className="space-y-3">
            {ALL_USERS.map((u) => {
              const r = reviews.find((rev) => rev.userName === u)
              return (
                <div key={u} className="card">
                  <p className="font-bold text-slate-700">{u}</p>
                  {!r || r.selectedTags.length === 0 ? (
                    <p className="mt-1 text-sm text-slate-400">
                      لم تضف رأيها بعد
                    </p>
                  ) : (
                    <>
                      <div className="mt-2 flex flex-wrap gap-1.5">
                        {r.selectedTags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-slate-100 px-2.5 py-1 text-xs text-slate-600"
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                      {r.impressionText && (
                        <p className="mt-2 text-sm text-slate-600">
                          “{r.impressionText}”
                        </p>
                      )}
                    </>
                  )}
                </div>
              )
            })}
          </div>
        </section>

        {/* الأسئلة الناقصة */}
        <section className="card mb-4">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="font-bold text-slate-600">أسئلة نحتاج نسألها</h3>
            <button
              onClick={() => setShowQuestionPicker((v) => !v)}
              className="rounded-lg bg-brand-50 px-3 py-1.5 text-sm font-bold text-brand-700 active:scale-95"
            >
              {showQuestionPicker ? 'إغلاق' : 'إضافة سؤال'}
            </button>
          </div>

          {allQuestions.length === 0 && !showQuestionPicker && (
            <p className="text-slate-400">لا توجد أسئلة مفتوحة.</p>
          )}

          {allQuestions.length > 0 && (
            <ul className="mb-2 space-y-2">
              {allQuestions.map((q) => (
                <li
                  key={q}
                  className="flex items-start gap-2 text-slate-700"
                >
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-400" />
                  <span>{q}</span>
                </li>
              ))}
            </ul>
          )}

          {showQuestionPicker && (
            <div className="mt-3 border-t border-slate-100 pt-3">
              <p className="mb-2 text-sm text-slate-500">
                اضغطي على السؤال لإضافته أو إزالته من قائمتك:
              </p>
              <div className="flex flex-wrap gap-2">
                {presetQuestions.map((q) => {
                  const on = myQuestions.includes(q)
                  return (
                    <button
                      key={q}
                      onClick={() => toggleQuestion(q)}
                      className={`rounded-xl border-2 px-3 py-2 text-sm font-bold active:scale-95 ${
                        on
                          ? 'border-amber-400 bg-amber-50 text-amber-800'
                          : 'border-slate-200 bg-white text-slate-600'
                      }`}
                    >
                      {q}
                    </button>
                  )
                })}
              </div>
              <div className="mt-3 flex gap-2">
                <input
                  value={manualQ}
                  onChange={(e) => setManualQ(e.target.value)}
                  placeholder="سؤال خاص…"
                  className="flex-1 rounded-xl border-2 border-slate-200 bg-white px-3 py-2.5 outline-none focus:border-brand-500"
                />
                <button
                  onClick={addManual}
                  className="rounded-xl bg-brand-700 px-4 font-bold text-white active:scale-95"
                >
                  إضافة
                </button>
              </div>
            </div>
          )}
        </section>
      </Page>
    </>
  )
}

function PersonResult({
  name,
  level,
  active
}: {
  name: string
  level: string
  active: boolean
}) {
  return (
    <div
      className={`rounded-xl border-2 p-2 ${
        active
          ? 'border-brand-500 bg-brand-50'
          : 'border-slate-200 bg-white'
      }`}
    >
      <p className="font-bold text-slate-700">{name}</p>
      <p className="text-sm text-slate-500">{level}</p>
    </div>
  )
}
