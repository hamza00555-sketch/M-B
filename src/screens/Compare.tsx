import { useMemo, useState } from 'react'
import { useApp } from '../context/AppContext'
import { Header, EmptyState, Page } from '../components/ui'
import { CUSTOM_GROUP_TITLE, groupOfTag } from '../data/tags'
import { uniqueTags } from '../lib/scoring'
import type { Candidate, Review, UserName } from '../types'

const ALL_USERS: UserName[] = ['أسماء', 'ليلى', 'هدى']

export default function Compare() {
  const { candidates, reviewsFor, scoreFor } = useApp()
  const [leftId, setLeftId] = useState('')
  const [rightId, setRightId] = useState('')

  const left = candidates.find((c) => c.id === leftId)
  const right = candidates.find((c) => c.id === rightId)

  if (candidates.length < 2) {
    return (
      <>
        <Header title="المقارنات" />
        <Page>
          <EmptyState
            title="تحتاجون مرشحتين على الأقل"
            subtitle="أضيفوا مرشحتين لتظهر المقارنة"
          />
        </Page>
      </>
    )
  }

  return (
    <>
      <Header title="المقارنات" />
      <Page>
        <div className="mb-4 grid grid-cols-2 gap-2">
          <Picker
            label="المرشحة الأولى"
            candidates={candidates}
            value={leftId}
            exclude={rightId}
            onChange={setLeftId}
          />
          <Picker
            label="المرشحة الثانية"
            candidates={candidates}
            value={rightId}
            exclude={leftId}
            onChange={setRightId}
          />
        </div>

        {left && right ? (
          <ComparisonTable left={left} right={right} />
        ) : (
          <p className="mt-8 text-center text-slate-400">
            اختاروا مرشحتين للمقارنة
          </p>
        )}
      </Page>
    </>
  )

  function ComparisonTable({
    left,
    right
  }: {
    left: Candidate
    right: Candidate
  }) {
    const lReviews = reviewsFor(left.id)
    const rReviews = reviewsFor(right.id)
    const lScore = scoreFor(left.id)
    const rScore = scoreFor(right.id)
    const lTags = uniqueTags(lReviews)
    const rTags = uniqueTags(rReviews)

    const shared = useMemo(
      () => [...lTags].filter((t) => rTags.has(t)),
      [lTags, rTags]
    )

    function tagsOfGroup(tags: Set<string>, group: string) {
      return [...tags].filter((t) => groupOfTag(t) === group)
    }

    const lQuestions = collectQuestions(lReviews)
    const rQuestions = collectQuestions(rReviews)

    return (
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <Row
          label=""
          left={<strong>{left.firstName}</strong>}
          right={<strong>{right.firstName}</strong>}
          head
        />
        <Row
          label="أقرب لمحمد"
          left={lScore.محمد.level}
          right={rScore.محمد.level}
        />
        <Row
          label="أقرب لبكري"
          left={lScore.بكري.level}
          right={rScore.بكري.level}
        />
        <Row
          label="الشخصية"
          left={<TagList tags={tagsOfGroup(lTags, 'الشخصية')} />}
          right={<TagList tags={tagsOfGroup(rTags, 'الشخصية')} />}
        />
        <Row
          label="الشكل"
          left={<TagList tags={tagsOfGroup(lTags, 'الشكل')} />}
          right={<TagList tags={tagsOfGroup(rTags, 'الشكل')} />}
        />
        <Row
          label="نمط الحياة"
          left={<TagList tags={tagsOfGroup(lTags, 'نمط الحياة')} />}
          right={<TagList tags={tagsOfGroup(rTags, 'نمط الحياة')} />}
        />
        <Row
          label="العائلة"
          left={<TagList tags={tagsOfGroup(lTags, 'العائلة')} />}
          right={<TagList tags={tagsOfGroup(rTags, 'العائلة')} />}
        />
        {(tagsOfGroup(lTags, CUSTOM_GROUP_TITLE).length > 0 ||
          tagsOfGroup(rTags, CUSTOM_GROUP_TITLE).length > 0) && (
          <Row
            label={CUSTOM_GROUP_TITLE}
            left={<TagList tags={tagsOfGroup(lTags, CUSTOM_GROUP_TITLE)} />}
            right={<TagList tags={tagsOfGroup(rTags, CUSTOM_GROUP_TITLE)} />}
          />
        )}
        <FullRow label="صفات مشتركة">
          {shared.length ? (
            <TagList tags={shared} />
          ) : (
            <span className="text-slate-400">لا يوجد</span>
          )}
        </FullRow>
        <Row
          label="الأسئلة الناقصة"
          left={
            lQuestions.length ? (
              <span>{lQuestions.length} سؤال</span>
            ) : (
              <span className="text-slate-400">لا يوجد</span>
            )
          }
          right={
            rQuestions.length ? (
              <span>{rQuestions.length} سؤال</span>
            ) : (
              <span className="text-slate-400">لا يوجد</span>
            )
          }
        />
        <Row
          label="عدد الآراء"
          left={`${lReviews.length}`}
          right={`${rReviews.length}`}
        />
        <FullRow label="آراء الأخوات">
          <div className="grid grid-cols-2 gap-2">
            <OpinionsCol candidate={left} reviews={lReviews} />
            <OpinionsCol candidate={right} reviews={rReviews} />
          </div>
        </FullRow>
      </div>
    )
  }
}

function collectQuestions(reviews: Review[]) {
  const set = new Set<string>()
  reviews.forEach((r) => r.missingQuestions.forEach((q) => set.add(q)))
  return [...set]
}

function Picker({
  label,
  candidates,
  value,
  exclude,
  onChange
}: {
  label: string
  candidates: Candidate[]
  value: string
  exclude: string
  onChange: (v: string) => void
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-sm font-bold text-slate-500">
        {label}
      </span>
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full rounded-2xl border-2 border-slate-200 bg-white px-3 py-3 font-bold text-slate-700 outline-none focus:border-brand-500"
      >
        <option value="">اختاري…</option>
        {candidates
          .filter((c) => c.id !== exclude)
          .map((c) => (
            <option key={c.id} value={c.id}>
              {c.firstName} {c.familyName}
            </option>
          ))}
      </select>
    </label>
  )
}

function Row({
  label,
  left,
  right,
  head
}: {
  label: string
  left: React.ReactNode
  right: React.ReactNode
  head?: boolean
}) {
  return (
    <div
      className={`grid grid-cols-[1fr_1fr] gap-px border-b border-slate-100 ${
        head ? 'bg-brand-50' : ''
      }`}
    >
      {label && (
        <div className="col-span-2 bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-400">
          {label}
        </div>
      )}
      <div className="px-3 py-2 text-sm text-slate-700">{left}</div>
      <div className="border-r border-slate-100 px-3 py-2 text-sm text-slate-700">
        {right}
      </div>
    </div>
  )
}

function FullRow({
  label,
  children
}: {
  label: string
  children: React.ReactNode
}) {
  return (
    <div className="border-b border-slate-100">
      <div className="bg-slate-50 px-3 py-1.5 text-xs font-bold text-slate-400">
        {label}
      </div>
      <div className="px-3 py-2 text-sm text-slate-700">{children}</div>
    </div>
  )
}

function TagList({ tags }: { tags: string[] }) {
  if (tags.length === 0)
    return <span className="text-slate-300">—</span>
  return (
    <div className="flex flex-wrap gap-1">
      {tags.map((t) => (
        <span
          key={t}
          className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
        >
          {t}
        </span>
      ))}
    </div>
  )
}

function OpinionsCol({
  candidate,
  reviews
}: {
  candidate: Candidate
  reviews: { userName: UserName; impressionText: string }[]
}) {
  void candidate
  return (
    <div className="space-y-1">
      {ALL_USERS.map((u) => {
        const r = reviews.find((rev) => rev.userName === u)
        return (
          <div key={u} className="text-xs">
            <span className="font-bold text-slate-600">{u}: </span>
            <span className="text-slate-500">
              {r?.impressionText || '—'}
            </span>
          </div>
        )
      })}
    </div>
  )
}
