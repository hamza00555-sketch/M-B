import { createClient, type SupabaseClient } from '@supabase/supabase-js'

// إعداد Supabase — القيم العامة مضمّنة افتراضيًا حتى تعمل المزامنة فورًا
// بدون أي إعداد. يمكن تجاوزها عبر متغيرات البيئة عند النشر على مشروع آخر.
//
// ملاحظة: مفتاح النشر (publishable/anon) مُصمَّم ليكون عامًا في الواجهة،
// والحماية تأتي من سرية رابط التطبيق ورمز المجموعة.
const SUPABASE_URL =
  import.meta.env.VITE_SUPABASE_URL ??
  'https://pkdlbrvalnjybxjsfmzd.supabase.co'

const SUPABASE_KEY =
  import.meta.env.VITE_SUPABASE_ANON_KEY ??
  'sb_publishable_V1340gbhYsMQiCECah_Trg_RpZMQtbC'

export const supabaseEnabled = Boolean(SUPABASE_URL && SUPABASE_KEY)

let client: SupabaseClient | null = null

export function getSupabase(): SupabaseClient {
  if (!client) {
    client = createClient(SUPABASE_URL, SUPABASE_KEY, {
      auth: { persistSession: false },
      realtime: { params: { eventsPerSecond: 5 } }
    })
  }
  return client
}
