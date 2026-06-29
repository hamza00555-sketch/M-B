import type { Candidate, Requirements, Review } from '../types'
import { firebaseEnabled, getDb } from './firebase'

// المتطلبات الافتراضية الفارغة
export const emptyRequirements: Requirements = {
  محمد: { requiredTags: [], preferredTags: [], negativeTags: [] },
  بكري: { requiredTags: [], preferredTags: [], negativeTags: [] }
}

export function newId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID()
  }
  return 'id-' + Math.random().toString(36).slice(2) + Date.now().toString(36)
}

// واجهة موحّدة للتخزين (Firestore أو محلي)
export interface Store {
  readonly mode: 'firebase' | 'local'
  subscribeCandidates(cb: (items: Candidate[]) => void): () => void
  subscribeReviews(cb: (items: Review[]) => void): () => void
  subscribeRequirements(cb: (req: Requirements) => void): () => void
  addCandidate(c: Candidate): Promise<void>
  upsertReview(r: Review): Promise<void>
  setRequirements(r: Requirements): Promise<void>
}

// ============================================================
// التخزين المحلي (localStorage) — يعمل بدون أي إعداد
// مزامنة بين تبويبات نفس المتصفح عبر حدث storage
// ============================================================

function lsKey(groupCode: string, name: string): string {
  return `mb:${groupCode}:${name}`
}

class LocalStore implements Store {
  readonly mode = 'local' as const
  constructor(private groupCode: string) {}

  private read<T>(name: string, fallback: T): T {
    try {
      const raw = localStorage.getItem(lsKey(this.groupCode, name))
      return raw ? (JSON.parse(raw) as T) : fallback
    } catch {
      return fallback
    }
  }

  private write<T>(name: string, value: T): void {
    localStorage.setItem(lsKey(this.groupCode, name), JSON.stringify(value))
    // إعلام نفس التبويب (حدث storage لا يُطلق على نفس التبويب)
    window.dispatchEvent(new CustomEvent(`mb-local-${name}`))
  }

  private subscribe<T>(
    name: string,
    fallback: T,
    cb: (v: T) => void
  ): () => void {
    const emit = () => cb(this.read<T>(name, fallback))
    emit()
    const onStorage = (e: StorageEvent) => {
      if (e.key === lsKey(this.groupCode, name)) emit()
    }
    const localEvent = `mb-local-${name}`
    window.addEventListener('storage', onStorage)
    window.addEventListener(localEvent, emit as EventListener)
    return () => {
      window.removeEventListener('storage', onStorage)
      window.removeEventListener(localEvent, emit as EventListener)
    }
  }

  subscribeCandidates(cb: (items: Candidate[]) => void) {
    return this.subscribe<Candidate[]>('candidates', [], cb)
  }

  subscribeReviews(cb: (items: Review[]) => void) {
    return this.subscribe<Review[]>('reviews', [], cb)
  }

  subscribeRequirements(cb: (req: Requirements) => void) {
    return this.subscribe<Requirements>(
      'requirements',
      emptyRequirements,
      cb
    )
  }

  async addCandidate(c: Candidate) {
    const list = this.read<Candidate[]>('candidates', [])
    this.write('candidates', [...list, c])
  }

  async upsertReview(r: Review) {
    const list = this.read<Review[]>('reviews', [])
    const idx = list.findIndex((x) => x.id === r.id)
    if (idx >= 0) list[idx] = r
    else list.push(r)
    this.write('reviews', list)
  }

  async setRequirements(r: Requirements) {
    this.write('requirements', r)
  }
}

// ============================================================
// التخزين على Firestore — مزامنة لحظية بين الأجهزة
// المسارات: groups/{code}/candidates, groups/{code}/reviews,
//           groups/{code}/meta/requirements
// ============================================================

class FirebaseStore implements Store {
  readonly mode = 'firebase' as const
  constructor(private groupCode: string) {}

  subscribeCandidates(cb: (items: Candidate[]) => void) {
    return this.subscribeCollection<Candidate>('candidates', cb)
  }

  subscribeReviews(cb: (items: Review[]) => void) {
    return this.subscribeCollection<Review>('reviews', cb)
  }

  private subscribeCollection<T>(
    name: string,
    cb: (items: T[]) => void
  ): () => void {
    let unsub = () => {}
    void (async () => {
      const { collection, onSnapshot } = await import('firebase/firestore')
      const db = (await getDb())!
      const ref = collection(db, 'groups', this.groupCode, name)
      unsub = onSnapshot(ref, (snap) => {
        cb(snap.docs.map((d) => d.data() as T))
      })
    })()
    return () => unsub()
  }

  subscribeRequirements(cb: (req: Requirements) => void) {
    let unsub = () => {}
    void (async () => {
      const { doc, onSnapshot } = await import('firebase/firestore')
      const db = (await getDb())!
      const ref = doc(db, 'groups', this.groupCode, 'meta', 'requirements')
      unsub = onSnapshot(ref, (snap) => {
        cb((snap.data() as Requirements) ?? emptyRequirements)
      })
    })()
    return () => unsub()
  }

  async addCandidate(c: Candidate) {
    const { doc, setDoc } = await import('firebase/firestore')
    const db = (await getDb())!
    await setDoc(doc(db, 'groups', this.groupCode, 'candidates', c.id), c)
  }

  async upsertReview(r: Review) {
    const { doc, setDoc } = await import('firebase/firestore')
    const db = (await getDb())!
    await setDoc(doc(db, 'groups', this.groupCode, 'reviews', r.id), r)
  }

  async setRequirements(r: Requirements) {
    const { doc, setDoc } = await import('firebase/firestore')
    const db = (await getDb())!
    await setDoc(
      doc(db, 'groups', this.groupCode, 'meta', 'requirements'),
      r
    )
  }
}

// إنشاء المخزن المناسب حسب توفّر إعداد Firebase
export function createStore(groupCode: string): Store {
  if (firebaseEnabled) return new FirebaseStore(groupCode)
  return new LocalStore(groupCode)
}
