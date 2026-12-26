
import { useCallback, useEffect, useMemo, useState } from 'react'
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
  ChevronLeft,
  ChevronRight,
  X,
} from 'lucide-react'
import { getAccounts } from '../api/accountApi'
import { getContacts } from '../api/contactApi'

const PAGE_SIZE = 10

function Account() {
  const navigate = useNavigate()

  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [search, setSearch] = useState('')
  const [currentPage, setCurrentPage] = useState(1)

  const [contactPicker, setContactPicker] = useState(null)
  const [contactLoadingId, setContactLoadingId] = useState(null)
  const [contactError, setContactError] = useState('')

  const fetchAccounts = useCallback(async () => {
    try {
      setLoading(true)
      setError('')

      const data = await getAccounts()
      setAccounts(Array.isArray(data) ? data : [])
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

  const filteredAccounts = useMemo(() => {
    const term = search.trim().toLowerCase()

    if (!term) return accounts

    return accounts.filter((account) =>
      [
        account.name,
        account.country,
        account.address_line,
        account.website,
      ].some((value) => (value || '').toLowerCase().includes(term))
    )
  }, [accounts, search])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredAccounts.length / PAGE_SIZE)
  )

  useEffect(() => {
    setCurrentPage((page) => Math.min(page, totalPages))
  }, [totalPages])

  const startIndex = (currentPage - 1) * PAGE_SIZE

  const paginatedAccounts = filteredAccounts.slice(
    startIndex,
    startIndex + PAGE_SIZE
  )

  const firstItem =
    filteredAccounts.length === 0 ? 0 : startIndex + 1

  const lastItem = Math.min(
    startIndex + PAGE_SIZE,
    filteredAccounts.length
  )

  const openWebsite = (website) => {
    if (!website) return

    try {
      const url = new URL(
        website.startsWith('http') ? website : `https://${website}`
      )

      if (url.protocol === 'http:' || url.protocol === 'https:') {
        window.open(url.href, '_blank', 'noopener,noreferrer')
      }
    } catch {
      // Ignore invalid URLs.
    }
  }

  const getWebsiteDomain = (website) => {
    if (!website) return 'Not provided'

    try {
      return new URL(
        website.startsWith('http') ? website : `https://${website}`
      ).hostname.replace(/^www\./, '')
    } catch {
      return website
    }
  }

  const changeSearch = (value) => {
    setSearch(value)
    setCurrentPage(1)
    setContactPicker(null)
  }

  const handleCreateContact = async (account) => {
    try {
      setContactLoadingId(account.id)
      setContactPicker(null)
      setContactError('')

      const contacts = await getContacts({
        account_id: account.id,
      })

      const accountContacts = Array.isArray(contacts) ? contacts : []

      // No contacts: open the Create Contact form.
      if (accountContacts.length === 0) {
        navigate(
          `/dashboard/contacts/create?account_id=${account.id}`
        )
        return
      }

      // One contact: open the filtered Contacts page.
      if (accountContacts.length === 1) {
        navigate(
          `/dashboard/contacts?account_id=${account.id}`
        )
        return
      }

      // Multiple contacts: show the selection modal.
      setContactPicker({
        accountId: account.id,
        contacts: accountContacts,
      })
    } catch (err) {
      const detail = err.response?.data?.detail

      setContactError(
        typeof detail === 'string'
          ? detail
          : 'Unable to retrieve contacts for this account. Please try again.'
      )
    } finally {
      setContactLoadingId(null)
    }
  }

  const handleSelectContact = (accountId, contactId) => {
    navigate(
      `/dashboard/contacts?account_id=${accountId}&contact_id=${contactId}`
    )

    setContactPicker(null)
  }

  return (
    <section className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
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

        <button
          type="button"
          onClick={() => navigate('/dashboard/accounts/create')}
          className="!inline-flex !h-10 !w-auto !shrink-0 !items-center !justify-center !gap-2 !rounded-lg !bg-blue-600 !px-4 !py-2 !text-sm !font-semibold !text-white shadow-sm transition hover:!bg-blue-700"
        >
          <Plus size={18} />
          Create Account
        </button>
      </div>

      {/* Contact Error */}
      {contactError && (
        <div className="flex items-center justify-between gap-3 rounded-lg border border-red-200 bg-red-50 px-4 py-3">
          <p className="text-sm text-red-700">
            {contactError}
          </p>

          <button
            type="button"
            onClick={() => setContactError('')}
            className="text-red-500 hover:text-red-700"
            title="Dismiss"
          >
            <X size={17} />
          </button>
        </div>
      )}

      {/* Account List */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {/* Search and Refresh */}
        <div className="flex flex-col justify-between gap-4 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center">
          <div>
            <h2 className="text-base font-semibold text-slate-900">
              Account List
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              {filteredAccounts.length} of {accounts.length}{' '}
              {accounts.length === 1 ? 'account' : 'accounts'} found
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
                onChange={(event) => changeSearch(event.target.value)}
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
              <RefreshCw
                size={17}
                className={loading ? 'animate-spin' : ''}
              />
            </button>
          </div>
        </div>

        {/* Account Error */}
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

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] border-collapse text-left">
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
                  <td colSpan={5} className="px-6 py-14 text-center">
                    <span className="inline-flex items-center gap-2 text-sm text-slate-500">
                      <LoaderCircle size={18} className="animate-spin" />
                      Loading accounts...
                    </span>
                  </td>
                </tr>
              ) : !error && paginatedAccounts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-14 text-center">
                    <Building2
                      size={30}
                      className="mx-auto mb-3 text-slate-300"
                    />

                    <p className="font-medium text-slate-700">
                      {search
                        ? 'No matching accounts found'
                        : 'No accounts created yet'}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      {search
                        ? 'Try another search term.'
                        : 'Create your first account to get started.'}
                    </p>
                  </td>
                </tr>
              ) : (
                paginatedAccounts.map((account) => (
                  <tr
                    key={account.id}
                    className="transition hover:bg-slate-50"
                  >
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
                      <div className="max-w-xs break-words text-sm text-slate-600">
                        {account.address_line || 'Not provided'}
                      </div>
                    </td>

                    <td className="px-6 py-4 text-sm text-slate-600">
                      {account.country}
                    </td>

                    <td className="px-6 py-4">
                      <span className="text-sm font-medium text-slate-700">
                        {getWebsiteDomain(account.website)}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex items-center gap-2">
                        {/* Create Contact */}
                        <button
                          type="button"
                          title="Create Contact"
                          onClick={() => handleCreateContact(account)}
                          disabled={contactLoadingId === account.id}
                          className="!inline-flex !h-9 !w-9 !items-center !justify-center !rounded-lg !border !border-purple-200 !bg-white !p-0 !text-purple-700 hover:!bg-purple-50 disabled:cursor-wait disabled:opacity-50"
                        >
                          {contactLoadingId === account.id ? (
                            <LoaderCircle
                              size={17}
                              className="animate-spin"
                            />
                          ) : (
                            <UserPlus size={17} />
                          )}
                        </button>

                        {/* Open Website */}
                        <button
                          type="button"
                          title="Open Website"
                          disabled={!account.website}
                          onClick={() => openWebsite(account.website)}
                          className="!inline-flex !h-9 !w-9 !items-center !justify-center !rounded-lg !border !border-slate-200 !bg-white !p-0 !text-slate-600 hover:!bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40"
                        >
                          <ExternalLink size={16} />
                        </button>

                        {/* Edit Account */}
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

        {/* Pagination */}
        {!loading && !error && filteredAccounts.length > 0 && (
          <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-5 py-4 sm:flex-row">
            <p className="text-sm text-slate-500">
              Showing{' '}
              <span className="font-semibold text-slate-700">
                {firstItem}
              </span>
              {' '}to{' '}
              <span className="font-semibold text-slate-700">
                {lastItem}
              </span>
              {' '}of{' '}
              <span className="font-semibold text-slate-700">
                {filteredAccounts.length}
              </span>{' '}
              accounts
            </p>

            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() =>
                  setCurrentPage((page) => Math.max(1, page - 1))
                }
                disabled={currentPage === 1}
                className="!inline-flex !h-9 !items-center !gap-1 !rounded-lg !border !border-slate-200 !bg-white !px-3 !text-sm !font-medium !text-slate-600 hover:!bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={16} />
                Previous
              </button>

              {Array.from(
                { length: totalPages },
                (_, index) => index + 1
              )
                .filter(
                  (page) =>
                    page === 1 ||
                    page === totalPages ||
                    Math.abs(page - currentPage) <= 1
                )
                .map((page, index, pages) => (
                  <span key={page} className="flex items-center gap-1">
                    {index > 0 && page - pages[index - 1] > 1 && (
                      <span className="px-1 text-slate-400">...</span>
                    )}

                    <button
                      type="button"
                      onClick={() => setCurrentPage(page)}
                      className={`!inline-flex !h-9 !min-w-9 !items-center !justify-center !rounded-lg !px-3 !text-sm !font-semibold ${
                        currentPage === page
                          ? '!bg-blue-600 !text-white'
                          : '!border !border-slate-200 !bg-white !text-slate-600 hover:!bg-slate-50'
                      }`}
                    >
                      {page}
                    </button>
                  </span>
                ))}

              <button
                type="button"
                onClick={() =>
                  setCurrentPage((page) => Math.min(totalPages, page + 1))
                }
                disabled={currentPage === totalPages}
                className="!inline-flex !h-9 !items-center !gap-1 !rounded-lg !border !border-slate-200 !bg-white !px-3 !text-sm !font-medium !text-slate-600 hover:!bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={16} />
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Contact Selection Modal */}
      {contactPicker && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/30 p-4"
          onClick={() => setContactPicker(null)}
        >
          <div
            className="w-full max-w-sm overflow-hidden rounded-xl border border-slate-200 bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Select Contact
                </h3>

                <p className="mt-1 text-xs text-slate-500">
                  Choose a contact to view.
                </p>
              </div>

              <button
                type="button"
                onClick={() => setContactPicker(null)}
                className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                title="Close"
              >
                <X size={18} />
              </button>
            </div>

            <div className="max-h-72 space-y-1 overflow-y-auto p-3">
              {contactPicker.contacts.map((contact) => (
                <button
                  key={contact.id}
                  type="button"
                  onClick={() =>
                    handleSelectContact(
                      contactPicker.accountId,
                      contact.id
                    )
                  }
                  className="flex w-full items-center gap-3 rounded-lg px-3 py-3 text-left transition hover:bg-purple-50"
                >
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-purple-100 text-sm font-semibold text-purple-700">
                    {contact.first_name?.charAt(0)?.toUpperCase()}
                  </div>

                  <span className="text-sm font-medium text-slate-700">
                    {contact.first_name} {contact.last_name}
                  </span>

                  <ChevronRight
                    size={17}
                    className="ml-auto text-slate-400"
                  />
                </button>
              ))}
            </div>

            <div className="border-t border-slate-100 px-5 py-3">
              <button
                type="button"
                onClick={() => setContactPicker(null)}
                className="w-full rounded-lg border border-slate-200 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  )
}

export default Account
