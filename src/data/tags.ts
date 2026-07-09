// قوائم التاقات المستخدمة في كل التطبيق
// مقسّمة إلى مجموعات لعرضها بشكل منظم في شاشات التاقات وصفحة المتطلبات

export interface TagGroup {
  title: string
  tags: string[]
}

// المرحلة الأولى: الشخصية والشكل
export const personalityTags: string[] = [
  'متدينة',
  'هادئة',
  'اجتماعية',
  'فرفوشة',
  'رزينة',
  'خجولة',
  'واثقة',
  'ناضجة',
  'مرحة',
  'بسيطة',
  'بيتوتية',
  'لبقة',
  'قوية شخصية',
  'حساسة',
  'خفيفة دم',
  'محافظة',
  'متعاونة',
  'واضحة',
  'مريحة',
  'تحتاج معرفة أكثر',
  'من آل باعلوي'
]

export const appearanceTags: string[] = [
  'طويلة',
  'متوسطة الطول',
  'قصيرة',
  'بيضاء',
  'حنطية',
  'سمراء',
  'نحيفة',
  'متوسطة البنية',
  'ممتلئة',
  'ملامح ناعمة',
  'حضور جميل',
  'شكلها مناسب',
  'غير واضح'
]

// المرحلة الثانية: نمط الحياة والعائلة
export const lifestyleTags: string[] = [
  'تدرس',
  'تعمل',
  'لا تعمل',
  'عائلية',
  'تحب الاستقرار',
  'تحب الزيارات',
  'قليلة خروج',
  'تحب السفر',
  'قريبة من أهلها',
  'مستقلة',
  'تتحمل مسؤولية',
  'تحب الأطفال',
  'تفضل الهدوء',
  'تحب الجمعات',
  'تحتاج سؤال عن العمل',
  'تحتاج سؤال عن الدراسة',
  'تحتاج سؤال عن السكن'
]

export const familyTags: string[] = [
  'عائلة مريحة',
  'عائلة واضحة',
  'عائلة محافظة',
  'عائلة اجتماعية',
  'بسيطة',
  'فيها تكلف',
  'طلباتهم واضحة',
  'يحتاج سؤال أكثر',
  'ارتياح عالي',
  'ارتياح متوسط',
  'غير مريح'
]

// المجموعات المرتبة (تستخدم في العرض المجمّع وصفحة المتطلبات)
export const stage1Groups: TagGroup[] = [
  { title: 'الشخصية', tags: personalityTags },
  { title: 'الشكل', tags: appearanceTags }
]

export const stage2Groups: TagGroup[] = [
  { title: 'نمط الحياة', tags: lifestyleTags },
  { title: 'العائلة', tags: familyTags }
]

export const allGroups: TagGroup[] = [...stage1Groups, ...stage2Groups]

// كل التاقات في قائمة واحدة
export const allTags: string[] = [
  ...personalityTags,
  ...appearanceTags,
  ...lifestyleTags,
  ...familyTags
]

// لمعرفة المجموعة التي ينتمي لها تاق معيّن (تستخدم في المقارنة)
// عنوان مجموعة الصفات المخصّصة (التي يضيفها المستخدمون)
export const CUSTOM_GROUP_TITLE = 'صفات إضافية'

export function groupOfTag(tag: string): string {
  if (personalityTags.includes(tag)) return 'الشخصية'
  if (appearanceTags.includes(tag)) return 'الشكل'
  if (lifestyleTags.includes(tag)) return 'نمط الحياة'
  if (familyTags.includes(tag)) return 'العائلة'
  return CUSTOM_GROUP_TITLE
}
