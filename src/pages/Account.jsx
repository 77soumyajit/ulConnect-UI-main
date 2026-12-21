
import { useCallback, useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import {
  Building2,
  ExternalLink,
  LoaderCircle,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  UserPlus,
} from 'lucide-react'
import { getAccounts } from '../api/accountApi'

function Account() {
  const navigate = useNavigate()
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')

  const fetchAccounts = useCallback(async () => {
    try {
      setLoading(true)
      setError('')
      const data = await getAccounts()
      setAccounts(data)
    } catch (err) {
      const detail = err.response?.data?.detail
      setError(
        typeof detail === 'string'
          ? detail
          : 'Unable to load accounts. Please check your connection and try again.'
      )
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    fetchAccounts()
  }, [fetchAccounts])

  const filteredAccounts = accounts.filter((account) => {
    const term = search.toLowerCase()
    return (
      account.name.toLowerCase().includes(term) ||
      account.country.toLowerCase().includes(term) ||
      (account.website || '').toLowerCase().includes(term)
    )
  })

  const openWebsite = (website) => {
    if (!website) return
    try {
      const url = new URL(website)
      if (url.protocol === 'http:' || url.protocol === 'https:') {
        window.open(url.href, '_blank', 'noopener,noreferrer')
      }
    } catch {
      // Ignore invalid URLs.
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
            <Building2 size={23} />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-slate-900">Accounts</h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage and organize your accounts.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => navigate('/dashboard/accounts/create')}
          className="!inline-flex !h-10 !w-auto !shrink-0 !items-center !justify-center !gap-2 !rounded-lg !bg-blue-600 !px-4 !py-2 !text-sm !font-semibold !text-white shadow-sm transition hover:!bg-blue-700"
        >
          <Plus size={18} />
          Create Account
        </button>
      </div>

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Account List
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              {accounts.length} {accounts.length === 1 ? 'account' : 'accounts'} found
            </p>
          </div>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search accounts..."
                className="!h-10 !w-64 !rounded-lg !border !border-slate-300 !bg-white !py-2 !pl-9 !pr-3 !text-sm !text-slate-700 outline-none focus:!border-blue-500 focus:!ring-2 focus:!ring-blue-100"
              />
            </div>
            <button
              type="button"
              onClick={fetchAccounts}
              disabled={loading}
              title="Refresh accounts"
              className="!inline-flex !h-10 !w-10 !items-center !justify-center !rounded-lg !border !border-slate-300 !bg-white !p-0 !text-slate-600 hover:!bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw size={17} className={loading ? 'animate-spin' : ''} />
            </button>
          </div>
        </div>

        {error && (
          <div className="m-5 flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 p-4">
            <p className="text-sm text-red-700">{error}</p>
            <button
              type="button"
              onClick={fetchAccounts}
              className="!w-auto !bg-transparent !p-0 text-sm font-semibold text-red-700 hover:underline"
            >
              Retry
            </button>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] border-collapse text-left">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50">
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Name
                </th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Address
                </th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Country
                </th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Website
                </th>
                <th className="px-6 py-3.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan="5" className="px-6 py-14 text-center">
                    <span className="inline-flex items-center gap-2 text-sm text-slate-500">
                      <LoaderCircle size={18} className="animate-spin" />
                      Loading accounts...
                    </span>
                  </td>
                </tr>
              ) : !error && filteredAccounts.length === 0 ? (
                <tr>
                  <td colSpan="5" className="px-6 py-14 text-center">
                    <Building2 size={30} className="mx-auto mb-3 text-slate-300" />
                    <p className="font-medium text-slate-700">
                      {search ? 'No matching accounts found' : 'No accounts created yet'}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {search
                        ? 'Try another search term.'
                        : 'Create your first account to get started.'}
                    </p>
                  </td>
                </tr>
              ) : (
                filteredAccounts.map((account) => (
                  <tr key={account.id} className="transition hover:bg-slate-50">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                          <Building2 size={18} />
                        </div>
                        <span className="text-sm font-semibold text-slate-800">
                          {account.name}
                        </span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="max-w-xs text-sm text-slate-600">
                        {[
                          account.address_line,
                          account.city,
                          account.state,
                          account.postal_code,
                          account.country,
                        ]
                          .filter(Boolean)
                          .join(', ') || 'Not provided'}
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm text-slate-600">
                      {account.country}
                    </td>

                    <td className="px-6 py-4">
                      {account.website ? (
                        <span className="text-sm font-medium text-gray-700">
                          {(() => {
                            try {
                              return new URL(
                                account.website.startsWith('http')
                                  ? account.website
                                  : `https://${account.website}`
                              ).hostname.replace(/^www\./, '')
                            } catch {
                              return account.website
                            }
                          })()}
                        </span>
                      ) : (
                        <span className="text-sm text-gray-400">Not provided</span>
                      )}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          title="Create Contact"
                          onClick={() =>
                            navigate(`/dashboard/contacts?account_id=${account.id}`)
                          }
                          className="!inline-flex !h-9 !w-9 !items-center !justify-center !rounded-lg !border !border-purple-200 !bg-white !p-0 !text-purple-700 hover:!bg-purple-50"
                        >
                          <UserPlus size={17} />
                        </button>

                        <button
                          type="button"
                          title="Open Website"
                          disabled={!account.website}
                          onClick={() => openWebsite(account.website)}
                          className="!inline-flex !h-9 !w-9 !items-center !justify-center !rounded-lg !border !border-slate-200 !bg-white !p-0 !text-slate-600 hover:!bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ExternalLink size={16} />
                        </button>

                        <button
                          type="button"
                          title="Edit Account"
                          onClick={() =>
                            navigate(`/dashboard/accounts/${account.id}/edit`)
                          }
                          className="!inline-flex !h-9 !w-9 !items-center !justify-center !rounded-lg !border !border-blue-200 !bg-white !p-0 !text-blue-700 hover:!bg-blue-50"
                        >
                          <Pencil size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </section>
  )
}

export default Account
