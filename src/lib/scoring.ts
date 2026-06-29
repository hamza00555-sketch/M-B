import type {
  AggregatedTag,
  CandidateScore,
  ClosestPerson,
  MatchLevel,
  PersonRequirements,
  Requirements,
  Review
} from '../types'

// تجميع التاقات من كل آراء مرشحة واحدة مع عدد من اختار كل تاق
// النتيجة مرتبة تنازليًا حسب العدد
export function aggregateTags(reviews: Review[]): AggregatedTag[] {
  const counts = new Map<string, number>()
  for (const r of reviews) {
    for (const tag of r.selectedTags) {
      counts.set(tag, (counts.get(tag) ?? 0) + 1)
    }
  }
  return [...counts.entries()]
    .map(([tag, count]) => ({ tag, count }))
    .sort((a, b) => b.count - a.count || a.tag.localeCompare(b.tag, 'ar'))
}

// مجموعة فريدة من التاقات المختارة (بدون تكرار) عبر كل الآراء
export function uniqueTags(reviews: Review[]): Set<string> {
  const set = new Set<string>()
  for (const r of reviews) for (const t of r.selectedTags) set.add(t)
  return set
}

// نظام النقاط الداخلي:
//   مهم جدًا = +3   |   مفضل = +1   |   غير مناسب = -3
function scoreForPerson(
  tags: Set<string>,
  req: PersonRequirements
): number {
  let score = 0
  for (const t of req.requiredTags) if (tags.has(t)) score += 3
  for (const t of req.preferredTags) if (tags.has(t)) score += 1
  for (const t of req.negativeTags) if (tags.has(t)) score -= 3
  return score
}

// هل توجد متطلبات معرّفة فعليًا لهذا الشخص؟
function hasRequirements(req: PersonRequirements): boolean {
  return (
    req.requiredTags.length > 0 ||
    req.preferredTags.length > 0 ||
    req.negativeTags.length > 0
  )
}

// تحويل النقاط إلى مستوى إنساني واضح
function levelFromScore(
  score: number,
  hasTags: boolean,
  hasReq: boolean
): MatchLevel {
  // لا توجد تاقات بعد، أو لا توجد متطلبات → غير واضحة
  if (!hasTags || !hasReq) return 'غير واضحة'
  if (score < 0) return 'ضعيفة'
  if (score === 0) return 'غير واضحة'
  if (score >= 6) return 'قوية'
  if (score >= 3) return 'مناسبة'
  return 'محتملة'
}

// ترتيب المستويات لاختيار الأفضل بينها
const levelRank: Record<MatchLevel, number> = {
  قوية: 4,
  مناسبة: 3,
  محتملة: 2,
  'غير واضحة': 1,
  ضعيفة: 0
}

// حساب الترشيح الكامل لمرشحة بناءً على آرائها والمتطلبات
export function computeScore(
  reviews: Review[],
  requirements: Requirements
): CandidateScore {
  const tags = uniqueTags(reviews)
  const hasTags = tags.size > 0

  const mScore = scoreForPerson(tags, requirements.محمد)
  const bScore = scoreForPerson(tags, requirements.بكري)

  const mLevel = levelFromScore(
    mScore,
    hasTags,
    hasRequirements(requirements.محمد)
  )
  const bLevel = levelFromScore(
    bScore,
    hasTags,
    hasRequirements(requirements.بكري)
  )

  // أقرب ترشيح: من حصل على نقاط أعلى (إيجابية)
  let closest: ClosestPerson = 'غير واضح'
  if (hasTags) {
    if (mScore > bScore && mScore > 0) closest = 'محمد'
    else if (bScore > mScore && bScore > 0) closest = 'بكري'
    else closest = 'غير واضح'
  }

  // المستوى العام = أفضل المستويين (لأن المرشحة قد تناسب أحدهما)
  const overallLevel: MatchLevel =
    levelRank[mLevel] >= levelRank[bLevel] ? mLevel : bLevel

  return {
    محمد: { score: mScore, level: mLevel },
    بكري: { score: bScore, level: bLevel },
    closest,
    overallLevel
  }
}

// الجملة الإنسانية النهائية المعروضة للمستخدم
export function recommendationText(level: MatchLevel): string {
  switch (level) {
    case 'قوية':
    case 'مناسبة':
      return 'مرشحة مناسبة للشوفة الشرعية'
    case 'محتملة':
      return 'مرشحة محتملة — تحتاج معرفة أكثر'
    case 'ضعيفة':
      return 'مرشحة ضعيفة حسب المتطلبات'
    case 'غير واضحة':
    default:
      return 'تحتاج معرفة أكثر'
  }
}
