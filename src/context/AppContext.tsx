import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode
} from 'react'
import type {
  Candidate,
  CandidateScore,
  Requirements,
  Review,
  UserName
} from '../types'
import {
  createStore,
  emptyRequirements,
  newId,
  type Store
} from '../lib/storage'
import { computeScore } from '../lib/scoring'

const USER_KEY = 'mb:user'
const GROUP_KEY = 'mb:group'
const DEFAULT_GROUP = 'makkah-2026'

interface AppState {
  user: UserName | null
  setUser: (u: UserName) => void
  clearUser: () => void
  groupCode: string
  syncMode: 'supabase' | 'local'

  candidates: Candidate[]
  reviews: Review[]
  requirements: Requirements
  customTags: string[]
  loading: boolean

  reviewsFor: (candidateId: string) => Review[]
  myReview: (candidateId: string) => Review | undefined
  scoreFor: (candidateId: string) => CandidateScore

  addCandidate: (data: {
    firstName: string
    familyName: string
    motherName?: string
  }) => Promise<string>
  saveReview: (
    candidateId: string,
    data: {
      selectedTags: string[]
      impressionText: string
      missingQuestions: string[]
    }
  ) => Promise<void>
  saveRequirements: (r: Requirements) => Promise<void>
  addCustomTag: (tag: string) => Promise<void>
  removeCustomTag: (tag: string) => Promise<void>
}

const Ctx = createContext<AppState | null>(null)

export function AppProvider({ children }: { children: ReactNode }) {
  const [user, setUserState] = useState<UserName | null>(
    () => (localStorage.getItem(USER_KEY) as UserName | null) ?? null
  )
  const groupCode = useMemo(
    () => localStorage.getItem(GROUP_KEY) ?? DEFAULT_GROUP,
    []
  )

  const storeRef = useRef<Store | null>(null)
  if (!storeRef.current) storeRef.current = createStore(groupCode)
  const store = storeRef.current

  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [reviews, setReviews] = useState<Review[]>([])
  const [requirements, setRequirements] =
    useState<Requirements>(emptyRequirements)
  const [customTags, setCustomTags] = useState<string[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const unsubs = [
      store.subscribeCandidates((c) => {
        setCandidates(c)
        setLoading(false)
      }),
      store.subscribeReviews(setReviews),
      store.subscribeRequirements(setRequirements),
      store.subscribeCustomTags(setCustomTags)
    ]
    return () => unsubs.forEach((u) => u())
  }, [store])

  const setUser = useCallback((u: UserName) => {
    localStorage.setItem(USER_KEY, u)
    setUserState(u)
  }, [])

  const clearUser = useCallback(() => {
    localStorage.removeItem(USER_KEY)
    setUserState(null)
  }, [])

  const reviewsFor = useCallback(
    (candidateId: string) =>
      reviews.filter((r) => r.candidateId === candidateId),
    [reviews]
  )

  const myReview = useCallback(
    (candidateId: string) =>
      reviews.find(
        (r) => r.candidateId === candidateId && r.userName === user
      ),
    [reviews, user]
  )

  const scoreFor = useCallback(
    (candidateId: string) =>
      computeScore(reviewsFor(candidateId), requirements),
    [reviewsFor, requirements]
  )

  const addCandidate: AppState['addCandidate'] = useCallback(
    async (data) => {
      if (!user) throw new Error('لم يتم اختيار المستخدم')
      const now = Date.now()
      const candidate: Candidate = {
        id: newId(),
        firstName: data.firstName.trim(),
        familyName: data.familyName.trim(),
        motherName: data.motherName?.trim() || undefined,
        createdBy: user,
        createdAt: now,
        updatedAt: now
      }
      // تحديث تفاؤلي فوري حتى تعمل الشاشة التالية دون انتظار الشبكة
      setCandidates((prev) =>
        prev.some((c) => c.id === candidate.id)
          ? prev
          : [...prev, candidate]
      )
      // الكتابة في الخلفية — لا نُجمّد الواجهة على الشبكة (مهم في الزحام)
      store
        .addCandidate(candidate)
        .catch((e) => console.error('addCandidate failed', e))
      return candidate.id
    },
    [store, user]
  )

  const saveReview: AppState['saveReview'] = useCallback(
    async (candidateId, data) => {
      if (!user) throw new Error('لم يتم اختيار المستخدم')
      const existing = reviews.find(
        (r) => r.candidateId === candidateId && r.userName === user
      )
      const now = Date.now()
      const review: Review = {
        id: existing?.id ?? newId(),
        candidateId,
        userName: user,
        selectedTags: data.selectedTags,
        impressionText: data.impressionText.trim(),
        missingQuestions: data.missingQuestions,
        createdAt: existing?.createdAt ?? now,
        updatedAt: now
      }
      // تحديث تفاؤلي فوري
      setReviews((prev) => {
        const idx = prev.findIndex((r) => r.id === review.id)
        if (idx >= 0) {
          const copy = [...prev]
          copy[idx] = review
          return copy
        }
        return [...prev, review]
      })
      // الكتابة في الخلفية — الواجهة لا تنتظر الشبكة
      store
        .upsertReview(review)
        .catch((e) => console.error('upsertReview failed', e))
    },
    [store, user, reviews]
  )

  const saveRequirements: AppState['saveRequirements'] = useCallback(
    async (r) => {
      setRequirements(r) // تحديث تفاؤلي فوري
      store
        .setRequirements(r)
        .catch((e) => console.error('setRequirements failed', e))
    },
    [store]
  )

  const addCustomTag: AppState['addCustomTag'] = useCallback(
    async (tag) => {
      const clean = tag.trim()
      if (!clean) return
      setCustomTags((prev) =>
        prev.includes(clean) ? prev : [...prev, clean]
      )
      store
        .addCustomTag(clean)
        .catch((e) => console.error('addCustomTag failed', e))
    },
    [store]
  )

  const removeCustomTag: AppState['removeCustomTag'] = useCallback(
    async (tag) => {
      setCustomTags((prev) => prev.filter((t) => t !== tag))
      store
        .removeCustomTag(tag)
        .catch((e) => console.error('removeCustomTag failed', e))
    },
    [store]
  )

  const value: AppState = {
    user,
    setUser,
    clearUser,
    groupCode,
    syncMode: store.mode,
    candidates,
    reviews,
    requirements,
    customTags,
    loading,
    reviewsFor,
    myReview,
    scoreFor,
    addCandidate,
    saveReview,
    saveRequirements,
    addCustomTag,
    removeCustomTag
  }

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useApp(): AppState {
  const ctx = useContext(Ctx)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
