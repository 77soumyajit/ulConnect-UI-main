
import { Building2 } from 'lucide-react'

function Account() {
  return (
    <div>
      <div className="mb-8">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
            <Building2 size={23} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Accounts
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage and organize your accounts.
            </p>
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-8">
        <h2 className="text-lg font-semibold text-slate-800">
          Account Management
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          The account module will be developed here.
        </p>
      </div>
    </div>
  )
}

export default Account
