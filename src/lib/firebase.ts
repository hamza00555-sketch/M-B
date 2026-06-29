import type { FirebaseApp } from 'firebase/app'
import type { Firestore } from 'firebase/firestore'

// إعداد Firebase يُقرأ من متغيرات البيئة (.env.local)
const config = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID
}

// هل تم إعداد Firebase بالكامل؟ (فحص متزامن خفيف بدون تحميل المكتبة)
export const firebaseEnabled = Boolean(
  config.apiKey && config.projectId && config.appId
)

let app: FirebaseApp | null = null
let dbInstance: Firestore | null = null

// تهيئة Firestore عند الحاجة فقط — يُحمّل firebase ديناميكيًا
// حتى لا يدخل في حزمة الوضع المحلي
export async function getDb(): Promise<Firestore | null> {
  if (!firebaseEnabled) return null
  if (!dbInstance) {
    const { initializeApp } = await import('firebase/app')
    const { getFirestore } = await import('firebase/firestore')
    app = initializeApp(config)
    dbInstance = getFirestore(app)
  }
  return dbInstance
}
