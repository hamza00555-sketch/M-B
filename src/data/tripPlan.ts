// خطة الرحلة — ثابتة في الكود كبداية (يمكن تعديلها لاحقًا)

export interface PlanDay {
  // التاريخ بصيغة ISO لتسهيل المقارنة باليوم الحالي
  date: string // YYYY-MM-DD
  weekday: string
  label: string // مثال: "الأربعاء 8 يوليو 2026"
  items: string[]
}

export const tripPlan: PlanDay[] = [
  {
    date: '2026-07-08',
    weekday: 'الأربعاء',
    label: 'الأربعاء 8 يوليو 2026',
    items: ['الوصول إلى مكة', 'زيارة سمية الخياط', 'تسجيل المرشحات الأولية']
  },
  {
    date: '2026-07-09',
    weekday: 'الخميس',
    label: 'الخميس 9 يوليو 2026',
    items: [
      'تجهيز أو حضور الاستراحة إذا تم حجزها الخميس',
      'تسجيل المرشحات',
      'تحديد العوائل التي تحتاج متابعة'
    ]
  },
  {
    date: '2026-07-10',
    weekday: 'الجمعة',
    label: 'الجمعة 10 يوليو 2026',
    items: [
      'حضور الاستراحة إذا تم حجزها الجمعة',
      'تسجيل المرشحات',
      'مراجعة الانطباعات'
    ]
  },
  {
    date: '2026-07-11',
    weekday: 'السبت',
    label: 'السبت 11 يوليو 2026',
    items: [
      'زيارة العوائل التي لم تحضر الاستراحة أو تحتاج متابعة',
      'تحديث التاقات والأسئلة'
    ]
  },
  {
    date: '2026-07-12',
    weekday: 'الأحد',
    label: 'الأحد 12 يوليو 2026',
    items: ['راحة', 'مراجعة المرشحات', 'المقارنات', 'تجهيز الخلاصة النهائية']
  },
  {
    date: '2026-07-13',
    weekday: 'الاثنين',
    label: 'الاثنين 13 يوليو 2026',
    items: ['يوم السفر', 'عرض الخلاصة فقط بدون مهام كثيرة']
  }
]

// يرجع تاريخ اليوم بصيغة YYYY-MM-DD حسب توقيت الجهاز
export function todayISO(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

// خطة اليوم الحالي، أو أقرب يوم قادم، أو أول يوم في الخطة
export function planForToday(today: string = todayISO()): PlanDay {
  const exact = tripPlan.find((p) => p.date === today)
  if (exact) return exact
  // أقرب يوم قادم
  const upcoming = tripPlan.find((p) => p.date >= today)
  if (upcoming) return upcoming
  // كل الأيام مضت → آخر يوم
  return tripPlan[tripPlan.length - 1]
}

// خطة الغد بالنسبة ليوم معيّن داخل الخطة
export function planForTomorrow(today: string = todayISO()): PlanDay | null {
  const idx = tripPlan.findIndex((p) => p.date === planForToday(today).date)
  if (idx >= 0 && idx + 1 < tripPlan.length) return tripPlan[idx + 1]
  return null
}
