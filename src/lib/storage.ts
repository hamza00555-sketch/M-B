import type { Candidate, Requirements, Review } from '../types'
import { getSupabase, supabaseEnabled } from './supabase'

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

// واجهة موحّدة للتخزين (Supabase أو محلي)
export interface Store {
  readonly mode: 'supabase' | 'local'
  subscribeCandidates(cb: (items: Candidate[]) => void): () => void
  subscribeReviews(cb: (items: Review[]) => void): () => void
  subscribeRequirements(cb: (req: Requirements) => void): () => void
  subscribeCustomTags(cb: (tags: string[]) => void): () => void
  addCandidate(c: Candidate): Promise<void>
  upsertReview(r: Review): Promise<void>
  setRequirements(r: Requirements): Promise<void>
  addCustomTag(tag: string): Promise<void>
  removeCustomTag(tag: string): Promise<void>
}

// ============================================================
// التخزين المحلي (localStorage) — احتياطي يعمل بدون شبكة أو إعداد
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
    return this.subscribe<Requirements>('requirements', emptyRequirements, cb)
  }

  subscribeCustomTags(cb: (tags: string[]) => void) {
    return this.subscribe<string[]>('customTags', [], cb)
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

  async addCustomTag(tag: string) {
    const list = this.read<string[]>('customTags', [])
    if (!list.includes(tag)) this.write('customTags', [...list, tag])
  }

  async removeCustomTag(tag: string) {
    const list = this.read<string[]>('customTags', [])
    this.write(
      'customTags',
      list.filter((t) => t !== tag)
    )
  }
}

// ============================================================
// التخزين على Supabase — مزامنة لحظية بين الأجهزة (Realtime)
// الجداول: mb_candidates, mb_reviews, mb_requirements
// كلها مقيّدة بـ group_code
// ============================================================

interface CandidateRow {
  id: string
  group_code: string
  first_name: string
  family_name: string
  mother_name: string | null
  created_by: string
  created_at: number
  updated_at: number
}

interface ReviewRow {
  id: string
  group_code: string
  candidate_id: string
  user_name: string
  selected_tags: string[]
  impression_text: string
  missing_questions: string[]
  created_at: number
  updated_at: number
}

function toCandidate(r: CandidateRow): Candidate {
  return {
    id: r.id,
    firstName: r.first_name,
    familyName: r.family_name,
    motherName: r.mother_name ?? undefined,
    createdBy: r.created_by as Candidate['createdBy'],
    createdAt: r.created_at,
    updatedAt: r.updated_at
  }
}

function toReview(r: ReviewRow): Review {
  return {
    id: r.id,
    candidateId: r.candidate_id,
    userName: r.user_name as Review['userName'],
    selectedTags: r.selected_tags ?? [],
    impressionText: r.impression_text ?? '',
    missingQuestions: r.missing_questions ?? [],
    createdAt: r.created_at,
    updatedAt: r.updated_at
  }
}

class SupabaseStore implements Store {
  readonly mode = 'supabase' as const
  private sb = getSupabase()
  constructor(private groupCode: string) {}

  // اشتراك عام: تحميل أولي + إعادة تحميل عند أي تغيير لحظي
  private subscribeTable<Row, Out>(
    table: string,
    map: (rows: Row[]) => Out,
    cb: (v: Out) => void
  ): () => void {
    const load = async () => {
      const { data, error } = await this.sb
        .from(table)
        .select('*')
        .eq('group_code', this.groupCode)
      if (!error && data) cb(map(data as Row[]))
    }
    void load()

    // 1) المزامنة اللحظية عبر Realtime (الأساس)
    const channel = this.sb
      .channel(`${table}_${this.groupCode}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table,
          filter: `group_code=eq.${this.groupCode}`
        },
        () => void load()
      )
      .subscribe()

    // 2) شبكة أمان لضعف الاتصال: تحديث دوري + عند رجوع التطبيق للواجهة
    //    يضمن وصول البيانات حتى لو انقطع الـ websocket في الزحام
    const poll = window.setInterval(() => void load(), 20000)
    const onVisible = () => {
      if (document.visibilityState === 'visible') void load()
    }
    document.addEventListener('visibilitychange', onVisible)
    window.addEventListener('focus', onVisible)

    return () => {
      window.clearInterval(poll)
      document.removeEventListener('visibilitychange', onVisible)
      window.removeEventListener('focus', onVisible)
      void this.sb.removeChannel(channel)
    }
  }

  subscribeCandidates(cb: (items: Candidate[]) => void) {
    return this.subscribeTable<CandidateRow, Candidate[]>(
      'mb_candidates',
      (rows) => rows.map(toCandidate),
      cb
    )
  }

  subscribeReviews(cb: (items: Review[]) => void) {
    return this.subscribeTable<ReviewRow, Review[]>(
      'mb_reviews',
      (rows) => rows.map(toReview),
      cb
    )
  }

  subscribeRequirements(cb: (req: Requirements) => void) {
    return this.subscribeTable<{ data: Requirements }, Requirements>(
      'mb_requirements',
      (rows) => rows[0]?.data ?? emptyRequirements,
      cb
    )
  }

  subscribeCustomTags(cb: (tags: string[]) => void) {
    return this.subscribeTable<
      { tag: string; created_at: number },
      string[]
    >(
      'mb_custom_tags',
      (rows) =>
        rows
          .slice()
          .sort((a, b) => a.created_at - b.created_at)
          .map((r) => r.tag),
      cb
    )
  }

  async addCandidate(c: Candidate) {
    const { error } = await this.sb.from('mb_candidates').insert({
      id: c.id,
      group_code: this.groupCode,
      first_name: c.firstName,
      family_name: c.familyName,
      mother_name: c.motherName ?? null,
      created_by: c.createdBy,
      created_at: c.createdAt,
      updated_at: c.updatedAt
    })
    if (error) throw error
  }

  async upsertReview(r: Review) {
    const { error } = await this.sb.from('mb_reviews').upsert({
      id: r.id,
      group_code: this.groupCode,
      candidate_id: r.candidateId,
      user_name: r.userName,
      selected_tags: r.selectedTags,
      impression_text: r.impressionText,
      missing_questions: r.missingQuestions,
      created_at: r.createdAt,
      updated_at: r.updatedAt
    })
    if (error) throw error
  }

  async setRequirements(r: Requirements) {
    const { error } = await this.sb.from('mb_requirements').upsert({
      group_code: this.groupCode,
      data: r,
      updated_at: Date.now()
    })
    if (error) throw error
  }

  async addCustomTag(tag: string) {
    const { error } = await this.sb.from('mb_custom_tags').upsert(
      {
        id: newId(),
        group_code: this.groupCode,
        tag,
        created_at: Date.now()
      },
      { onConflict: 'group_code,tag', ignoreDuplicates: true }
    )
    if (error) throw error
  }

  async removeCustomTag(tag: string) {
    const { error } = await this.sb
      .from('mb_custom_tags')
      .delete()
      .eq('group_code', this.groupCode)
      .eq('tag', tag)
    if (error) throw error
  }
}

// إنشاء المخزن المناسب: Supabase عند توفّر الإعداد، وإلا التخزين المحلي
export function createStore(groupCode: string): Store {
  if (supabaseEnabled) return new SupabaseStore(groupCode)
  return new LocalStore(groupCode)
}
