import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { planForToday, planForTomorrow } from '../data/tripPlan'

function MenuButton({
  label,
  to,
  count
}: {
  label: string
  to: string
  count?: number
}) {
  const navigate = useNavigate()
  return (
    <button
      onClick={() => navigate(to)}
      className="card flex items-center justify-between text-right active:scale-[0.99]"
    >
      <span className="text-lg font-bold text-slate-700">{label}</span>
      <span className="flex items-center gap-2">
        {count !== undefined && count > 0 && (
          <span className="flex h-7 min-w-7 items-center justify-center rounded-full bg-brand-50 px-2 text-sm font-bold text-brand-700">
            {count}
          </span>
        )}
        <svg
          width="20"
          height="20"
          viewBox="0 0 24 24"
          fill="none"
          className="text-slate-300"
        >
          <path
            d="M15 6l-6 6 6 6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </span>
    </button>
  )
}

export default function Home() {
  const navigate = useNavigate()
  const { user, clearUser, candidates, reviews } = useApp()
  const today = planForToday()
  const tomorrow = planForTomorrow()

  const openQuestions = reviews.reduce(
    (sum, r) => sum + r.missingQuestions.length,
    0
  )

  return (
    <div className="mx-auto w-full max-w-md px-4 pb-12 pt-5">
      {/* ترويسة بسيطة */}
      <div className="mb-5 flex items-center justify-between">
        <div>
          <p className="text-sm text-slate-500">أهلاً</p>
          <p className="text-xl font-bold text-slate-800">{user}</p>
        </div>
        <button
          onClick={clearUser}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-bold text-slate-500 active:scale-95"
        >
          تبديل المستخدم
        </button>
      </div>

      {/* خطة اليوم */}
      <section className="card mb-4 border-brand-100 bg-gradient-to-bl from-brand-50 to-white">
        <p className="text-sm font-bold text-brand-700">خطة اليوم</p>
        <p className="mt-0.5 text-lg font-bold text-slate-800">
          {today.label}
        </p>
        <ul className="mt-3 space-y-2">
          {today.items.map((item) => (
            <li key={item} className="flex items-start gap-2 text-slate-700">
              <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
              <span>{item}</span>
            </li>
          ))}
        </ul>
        <div className="mt-4 flex gap-2">
          {tomorrow && (
            <button
              onClick={() => navigate('/plan')}
              className="flex-1 rounded-xl border border-brand-200 bg-white px-3 py-2 text-sm font-bold text-brand-700 active:scale-95"
            >
              خطة غدًا
            </button>
          )}
          <button
            onClick={() => navigate('/plan')}
            className="flex-1 rounded-xl border border-brand-200 bg-white px-3 py-2 text-sm font-bold text-brand-700 active:scale-95"
          >
            الخطة الكاملة
          </button>
        </div>
      </section>

      {/* الزر الأهم: إضافة مرشحة */}
      <button
        onClick={() => navigate('/add')}
        className="btn-primary mb-4 text-xl"
      >
        <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
          <path
            d="M12 5v14M5 12h14"
            stroke="currentColor"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
        إضافة مرشحة
      </button>

      {/* بقية القوائم */}
      <div className="space-y-2.5">
        <MenuButton
          label="المرشحات"
          to="/candidates"
          count={candidates.length}
        />
        <MenuButton
          label="الأسئلة الناقصة"
          to="/questions"
          count={openQuestions}
        />
        <MenuButton label="المقارنات" to="/compare" />
        <MenuButton label="متطلبات محمد وبكري" to="/requirements" />
      </div>
    </div>
  )
}
