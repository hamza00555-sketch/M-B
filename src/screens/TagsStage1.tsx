import { useMemo, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Header, Page, StickyBar } from '../components/ui'
import { TagGroupPicker } from '../components/TagPicker'
import { stage1Groups } from '../data/tags'

export default function TagsStage1() {
  const { id = '' } = useParams()
  const navigate = useNavigate()
  const { candidates, myReview } = useApp()
  const candidate = candidates.find((c) => c.id === id)
  const existing = myReview(id)

  // كل التاقات المختارة (المرحلتين معًا) حتى لا نفقد اختيارات المرحلة الثانية
  const [selected, setSelected] = useState<Set<string>>(
    () => new Set(existing?.selectedTags ?? [])
  )

  const stage1Count = useMemo(() => {
    const stage1Tags = new Set(stage1Groups.flatMap((g) => g.tags))
    return [...selected].filter((t) => stage1Tags.has(t)).length
  }, [selected])

  function toggle(tag: string) {
    setSelected((prev) => {
      const next = new Set(prev)
      next.has(tag) ? next.delete(tag) : next.add(tag)
      return next
    })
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
      <Header title={`صفات ${candidate.firstName}`} />
      <Page>
        <p className="mb-4 text-slate-500">
          اختاري الصفات بنقرة واحدة — يمكن اختيار أكثر من صفة.
        </p>
        {stage1Groups.map((group) => (
          <TagGroupPicker
            key={group.title}
            group={group}
            selected={selected}
            onToggle={toggle}
          />
        ))}
      </Page>

      <StickyBar>
        <button
          onClick={() =>
            navigate(`/candidate/${id}/tags2`, {
              state: { selected: [...selected] }
            })
          }
          className="btn-primary"
        >
          التالي {stage1Count > 0 && `(${stage1Count})`}
        </button>
      </StickyBar>
    </>
  )
}
