import { useEffect, useState } from 'react'
import { useApp } from '../context/AppContext'
import { Header, Page } from '../components/ui'
import { AddTagField } from '../components/TagPicker'
import { CUSTOM_GROUP_TITLE, allGroups } from '../data/tags'
import type { Person, PersonRequirements, Requirements } from '../types'

type TagState = 'none' | 'required' | 'preferred' | 'negative'

const stateLabel: Record<TagState, string> = {
  none: '',
  required: 'مهم جدًا',
  preferred: 'مفضل',
  negative: 'غير مناسب'
}

const stateStyle: Record<TagState, string> = {
  none: 'border-slate-200 bg-white text-slate-600',
  required: 'border-emerald-500 bg-emerald-50 text-emerald-800',
  preferred: 'border-sky-400 bg-sky-50 text-sky-700',
  negative: 'border-rose-400 bg-rose-50 text-rose-700'
}

const nextState: Record<TagState, TagState> = {
  none: 'required',
  required: 'preferred',
  preferred: 'negative',
  negative: 'none'
}

function stateOf(req: PersonRequirements, tag: string): TagState {
  if (req.requiredTags.includes(tag)) return 'required'
  if (req.preferredTags.includes(tag)) return 'preferred'
  if (req.negativeTags.includes(tag)) return 'negative'
  return 'none'
}

function withTagState(
  req: PersonRequirements,
  tag: string,
  state: TagState
): PersonRequirements {
  const clean: PersonRequirements = {
    requiredTags: req.requiredTags.filter((t) => t !== tag),
    preferredTags: req.preferredTags.filter((t) => t !== tag),
    negativeTags: req.negativeTags.filter((t) => t !== tag)
  }
  if (state === 'required') clean.requiredTags.push(tag)
  else if (state === 'preferred') clean.preferredTags.push(tag)
  else if (state === 'negative') clean.negativeTags.push(tag)
  return clean
}

export default function RequirementsScreen() {
  const {
    requirements,
    saveRequirements,
    customTags,
    addCustomTag,
    removeCustomTag
  } = useApp()
  const [person, setPerson] = useState<Person>('محمد')
  const [draft, setDraft] = useState<Requirements>(requirements)

  // مزامنة المسودة مع البيانات القادمة من التخزين
  useEffect(() => {
    setDraft(requirements)
  }, [requirements])

  function cycle(tag: string) {
    const current = stateOf(draft[person], tag)
    const updated: Requirements = {
      ...draft,
      [person]: withTagState(draft[person], tag, nextState[current])
    }
    setDraft(updated)
    void saveRequirements(updated)
  }

  return (
    <>
      <Header title="متطلبات محمد وبكري" />
      <Page>
        {/* تنبيه: مشتركة بين الجميع */}
        <div className="mb-4 rounded-2xl border border-brand-100 bg-brand-50 px-4 py-3 text-sm text-brand-800">
          هذه المتطلبات <strong>مشتركة بين الأخوات الثلاثة</strong> — أي تعديل
          هنا يظهر للجميع.
        </div>

        {/* اختيار الشخص */}
        <div className="mb-4 grid grid-cols-2 gap-2">
          {(['محمد', 'بكري'] as Person[]).map((p) => (
            <button
              key={p}
              onClick={() => setPerson(p)}
              className={`rounded-2xl border-2 px-4 py-3 text-lg font-bold transition active:scale-95 ${
                person === p
                  ? 'border-brand-600 bg-brand-700 text-white'
                  : 'border-slate-200 bg-white text-slate-600'
              }`}
            >
              {p}
            </button>
          ))}
        </div>

        {/* شرح الحالات */}
        <div className="card mb-4 flex flex-wrap items-center justify-between gap-2 text-sm">
          <span className="text-slate-500">اضغطي على الصفة لتغيير حالتها:</span>
          <div className="flex flex-wrap gap-1.5">
            <Legend color="bg-emerald-500" label="مهم جدًا" />
            <Legend color="bg-sky-400" label="مفضل" />
            <Legend color="bg-rose-400" label="غير مناسب" />
          </div>
        </div>

        {/* التاقات */}
        {allGroups.map((group) => (
          <section key={group.title} className="mb-6">
            <h3 className="mb-3 text-base font-bold text-slate-500">
              {group.title}
            </h3>
            <div className="grid grid-cols-2 gap-2.5">
              {group.tags.map((tag) => {
                const st = stateOf(draft[person], tag)
                return (
                  <button
                    key={tag}
                    onClick={() => cycle(tag)}
                    className={`relative rounded-2xl border-2 px-3 py-3 text-base font-bold transition active:scale-95 ${stateStyle[st]}`}
                  >
                    {tag}
                    {st !== 'none' && (
                      <span className="mt-0.5 block text-xs font-normal opacity-80">
                        {stateLabel[st]}
                      </span>
                    )}
                  </button>
                )
              })}
            </div>
          </section>
        ))}

        {/* الصفات الإضافية (المخصّصة) — مشتركة للجميع */}
        <section className="mb-6">
          <h3 className="mb-3 text-base font-bold text-slate-500">
            {CUSTOM_GROUP_TITLE}
          </h3>
          {customTags.length > 0 && (
            <div className="mb-3 grid grid-cols-2 gap-2.5">
              {customTags.map((tag) => {
                const st = stateOf(draft[person], tag)
                return (
                  <div key={tag} className="relative">
                    <button
                      onClick={() => cycle(tag)}
                      className={`w-full rounded-2xl border-2 px-3 py-3 text-base font-bold transition active:scale-95 ${stateStyle[st]}`}
                    >
                      {tag}
                      {st !== 'none' && (
                        <span className="mt-0.5 block text-xs font-normal opacity-80">
                          {stateLabel[st]}
                        </span>
                      )}
                    </button>
                    <button
                      aria-label={`حذف ${tag}`}
                      onClick={() => removeCustomTag(tag)}
                      className="absolute -left-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-slate-200 bg-white text-slate-400 shadow-sm active:scale-90"
                    >
                      ✕
                    </button>
                  </div>
                )
              })}
            </div>
          )}
          <p className="mb-2 text-sm text-slate-400">
            أضيفي صفة جديدة تظهر لكل الأخوات وفي تقييم المرشحات:
          </p>
          <AddTagField onAdd={(tag) => void addCustomTag(tag)} />
        </section>
      </Page>
    </>
  )
}

function Legend({ color, label }: { color: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2 py-1">
      <span className={`h-2.5 w-2.5 rounded-full ${color}`} />
      {label}
    </span>
  )
}
