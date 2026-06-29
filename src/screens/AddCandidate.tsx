import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useApp } from '../context/AppContext'
import { Header, Page, StickyBar } from '../components/ui'

export default function AddCandidate() {
  const navigate = useNavigate()
  const { addCandidate } = useApp()
  const [firstName, setFirstName] = useState('')
  const [familyName, setFamilyName] = useState('')
  const [motherName, setMotherName] = useState('')
  const [saving, setSaving] = useState(false)

  const canContinue = firstName.trim() !== '' && familyName.trim() !== ''

  async function handleNext() {
    if (!canContinue || saving) return
    setSaving(true)
    try {
      const id = await addCandidate({ firstName, familyName, motherName })
      navigate(`/candidate/${id}/tags1`, { replace: true })
    } catch {
      setSaving(false)
    }
  }

  return (
    <>
      <Header title="إضافة مرشحة" />
      <Page>
        <div className="space-y-4">
          <Field
            label="اسم البنت"
            value={firstName}
            onChange={setFirstName}
            placeholder="مثال: نورة"
            autoFocus
          />
          <Field
            label="اسم العائلة / الأب"
            value={familyName}
            onChange={setFamilyName}
            placeholder="مثال: الخياط"
          />
          <Field
            label="اسم الأم (اختياري)"
            value={motherName}
            onChange={setMotherName}
            placeholder="اتركيه فارغًا لو غير معروف"
          />
        </div>
      </Page>

      <StickyBar>
        <button
          onClick={handleNext}
          disabled={!canContinue || saving}
          className="btn-primary"
        >
          {saving ? 'جارٍ الحفظ…' : 'التالي: اختيار الصفات'}
        </button>
      </StickyBar>
    </>
  )
}

function Field({
  label,
  value,
  onChange,
  placeholder,
  autoFocus
}: {
  label: string
  value: string
  onChange: (v: string) => void
  placeholder?: string
  autoFocus?: boolean
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-base font-bold text-slate-600">
        {label}
      </span>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        autoFocus={autoFocus}
        className="w-full rounded-2xl border-2 border-slate-200 bg-white px-4 py-4 text-lg outline-none focus:border-brand-500"
      />
    </label>
  )
}
