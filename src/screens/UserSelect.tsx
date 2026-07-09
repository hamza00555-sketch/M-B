import { useApp } from '../context/AppContext'
import type { UserName } from '../types'

const users: UserName[] = ['أسماء', 'ليلى', 'هدى']

export default function UserSelect() {
  const { setUser, syncMode } = useApp()

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-md flex-col justify-center px-6 py-10">
      <div className="mb-10 text-center">
        <div className="mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-brand-700 text-white shadow-lg">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none">
            <path
              d="M12 2l2.4 4.9 5.4.8-3.9 3.8.9 5.4L12 19.3 7.2 17l.9-5.4L4.2 7.7l5.4-.8z"
              fill="currentColor"
            />
          </svg>
        </div>
        <h1 className="text-2xl font-bold text-slate-800">مرشحات مكة</h1>
        <p className="mt-2 text-slate-500">من يستخدم التطبيق الآن؟</p>
      </div>

      <div className="space-y-3">
        {users.map((u) => (
          <button
            key={u}
            onClick={() => setUser(u)}
            className="btn-primary text-xl"
          >
            {u}
          </button>
        ))}
      </div>

      <p className="mt-8 text-center text-xs text-slate-400">
        {syncMode === 'supabase'
          ? 'المعلومات تتزامن بين الأخوات تلقائيًا'
          : 'يعمل على هذا الجهاز — للمزامنة بين الأجهزة فعّلوا الإعداد'}
      </p>
    </div>
  )
}
