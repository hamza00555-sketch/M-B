// أنواع البيانات الأساسية للتطبيق

export type UserName = 'أسماء' | 'ليلى' | 'هدى'

export type Person = 'محمد' | 'بكري'

// مستوى الترشيح الإنساني (بدون نسب مئوية)
export type MatchLevel = 'قوية' | 'مناسبة' | 'محتملة' | 'غير واضحة' | 'ضعيفة'

// أقرب ترشيح
export type ClosestPerson = Person | 'غير واضح'

export interface Candidate {
  id: string
  firstName: string
  familyName: string
  motherName?: string
  createdBy: UserName
  createdAt: number
  updatedAt: number
}

export interface Review {
  id: string
  candidateId: string
  userName: UserName
  selectedTags: string[]
  impressionText: string
  missingQuestions: string[]
  createdAt: number
  updatedAt: number
}

// متطلبات شخص واحد (محمد أو بكري)
export interface PersonRequirements {
  requiredTags: string[] // مهم جدًا
  preferredTags: string[] // مفضل
  negativeTags: string[] // غير مناسب
}

export interface Requirements {
  محمد: PersonRequirements
  بكري: PersonRequirements
}

// تاق مجمّع مع عدد من اختاره
export interface AggregatedTag {
  tag: string
  count: number
}

// نتيجة حساب الترشيح لمرشحة
export interface CandidateScore {
  محمد: { score: number; level: MatchLevel }
  بكري: { score: number; level: MatchLevel }
  closest: ClosestPerson
  overallLevel: MatchLevel
}
