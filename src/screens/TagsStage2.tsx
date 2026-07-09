import { useState } from 'react'
import { useLocation, useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Header, Page, StickyBar } from '../components/ui'
import { AddTagField, TagButton, TagGroupPicker } from '../components/TagPicker'
import { CUSTOM_GROUP_TITLE, stage2Groups } from '../data/tags'

export default function TagsStage2() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { candidates, myReview, saveReview, customTags, addCustomTag } =
    useApp()
  const candidate = candidates.find((c) => c.id === id)
  const existing = myReview(id)

  // التاقات القادمة من المرحلة الأولى، أو من الرأي الموجود عند التعديل المباشر
  const initial: string[] =
    (location.state as { selected?: string[] } | null)?.selected ??
    existing?.selectedTags ??
    []

  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(initial)
  )
  const [impression, setImpression] = useState(
    existing?.impressionText ?? ''
  )
  const [saving, setSaving] = useState(false)

  function toggle(tag: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(tag) ? next.delete(tag) : next.add(tag)
      return next
    })
  }

  async function handleSave() {
    if (saving) return
    setSaving(true)
    try {
      await saveReview(id, {
        selectedTags: [...selected],
        impressionText: impression,
        // نحافظ على الأسئلة الناقصة الموجودة مسبقًا
        missingQuestions: existing?.missingQuestions ?? []
      })
      navigate(`/candidate/${id}`, { replace: true })
    } catch {
      setSaving(false)
    }
  }

  if (!candidate) {
    return (
      <>
        <Header title="الصفات" />
        <Page>
          <p className="text-slate-500">المرشحة غير موجودة.</p>
        </Page>
      </>
    )
  }

  return (
    <>
      <Header title={`نمط الحياة والعائلة`} />
      <Page>
        {stage2Groups.map((group) => (
          <TagGroupPicker
            key={group.title}
            group={group}
            selected={selected}
            onToggle={toggle}
          />
        ))}

        {/* الصفات الإضافية (المخصّصة) — مشتركة للجميع */}
        <section className="mb-6">
          <h3 className="mb-3 text-base font-bold text-slate-500">
            {CUSTOM_GROUP_TITLE}
          </h3>
          {customTags.length > 0 && (
            <div className="mb-3 grid grid-cols-2 gap-2.5">
              {customTags.map((tag) => (
                <TagButton
                  key={tag}
                  tag={tag}
                  selected={selected.has(tag)}
                  onToggle={() => toggle(tag)}
                />
              ))}
            </div>
          )}
          <AddTagField
            onAdd={(tag) => {
              void addCustomTag(tag)
              setSelected((prev) => new Set(prev).add(tag))
            }}
          />
        </section>

        <section className="mb-2">
          <h3 className="mb-2 text-base font-bold text-slate-500">
            انطباع سريع (اختياري)
          </h3>
          <textarea
            value={impression}
            onChange={(e) => setImpression(e.target.value)}
            rows={3}
            placeholder="كلمة أو كلمتين عن انطباعك…"
            className="w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-3 text-base outline-none focus:border-brand-500"
          />
        </section>
      </Page>

      <StickyBar>
        <button onClick={handleSave} disabled={saving} className="btn-primary">
          {saving ? 'جارٍ الحفظ…' : 'حفظ المرشحة'}
        </button>
      </StickyBar>
    </>
  )
}
