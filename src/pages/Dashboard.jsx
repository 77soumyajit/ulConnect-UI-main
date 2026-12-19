
import { LogOut } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

function Dashboard() {
  const { user, logout } = useAuth()

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="flex items-center justify-between border-b border-slate-200 bg-white px-8 py-5">
        <h1 className="text-xl font-bold text-slate-900">UL Alpha</h1>

        <button
          onClick={logout}
          className="flex items-center gap-2 rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <LogOut size={17} />
          Logout
        </button>
      </header>

      <main className="p-8">
        <h2 className="text-2xl font-bold text-slate-900">
          Welcome, {user?.full_name}
        </h2>

        <p className="mt-2 text-slate-500">
          You have successfully logged in to UL Alpha.
        </p>

        <div className="mt-8 rounded-xl border border-slate-200 bg-white p-6">
          <p className="text-sm text-slate-500">Account role</p>
          <p className="mt-2 text-xl font-semibold capitalize text-slate-900">
            {user?.role}
          </p>
        </div>
      </main>
    </div>
  )
}

export default Dashboard
