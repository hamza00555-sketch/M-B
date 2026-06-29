import { Header, Page } from '../components/ui'
import { planForToday, tripPlan } from '../data/tripPlan'

export default function FullPlan() {
  const today = planForToday()

  return (
    <>
      <Header title="خطة الرحلة" />
      <Page>
        <div className="space-y-3">
          {tripPlan.map((day) => {
            const isToday = day.date === today.date
            return (
              <section
                key={day.date}
                className={`card ${
                  isToday ? 'border-brand-300 bg-brand-50' : ''
                }`}
              >
                <div className="mb-2 flex items-center justify-between">
                  <p className="text-lg font-bold text-slate-800">
                    {day.label}
                  </p>
                  {isToday && (
                    <span className="rounded-full bg-brand-700 px-3 py-1 text-xs font-bold text-white">
                      اليوم
                    </span>
                  )}
                </div>
                <ul className="space-y-2">
                  {day.items.map((item) => (
                    <li
                      key={item}
                      className="flex items-start gap-2 text-slate-700"
                    >
                      <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-brand-500" />
                      <span>{item}</span>
                    </li>
                  ))}
                </ul>
              </section>
            )
          })}
        </div>
      </Page>
    </>
  )
}
