import type { TagGroup } from '../data/tags'

// زر تاق كبير قابل للتحديد بنقرة واحدة
export function TagButton({
  tag,
  selected,
  onToggle,
  variant = 'default'
}: {
  tag: string
  selected: boolean
  onToggle: () => void
  variant?: 'default' | 'good' | 'bad'
}) {
  const base =
    'rounded-2xl border-2 px-4 py-3 text-base font-bold transition active:scale-95 select-none'
  let cls: string
  if (!selected) {
    cls = 'border-slate-200 bg-white text-slate-700'
  } else if (variant === 'good') {
    cls = 'border-emerald-500 bg-emerald-50 text-emerald-800'
  } else if (variant === 'bad') {
    cls = 'border-rose-400 bg-rose-50 text-rose-700'
  } else {
    cls = 'border-brand-600 bg-brand-50 text-brand-800'
  }
  return (
    <button type="button" onClick={onToggle} className={`${base} ${cls}`}>
      {tag}
    </button>
  )
}

// شبكة تاقات لمجموعة واحدة
export function TagGroupPicker({
  group,
  selected,
  onToggle,
  variant = 'default'
}: {
  group: TagGroup
  selected: Set<string>
  onToggle: (tag: string) => void
  variant?: 'default' | 'good' | 'bad'
}) {
  return (
    <section className="mb-6">
      <h3 className="mb-3 text-base font-bold text-slate-500">
        {group.title}
      </h3>
      <div className="grid grid-cols-2 gap-2.5">
        {group.tags.map((tag) => (
          <TagButton
            key={tag}
            tag={tag}
            selected={selected.has(tag)}
            onToggle={() => onToggle(tag)}
            variant={variant}
          />
        ))}
      </div>
    </section>
  )
}
