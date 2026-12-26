
import { useCallback, useEffect, useMemo, useState } from 'react'
import { useNavigate, useSearchParams } from 'react-router-dom'
import {
  Contact as ContactIcon,
  Plus,
  Search,
  RefreshCw,
  Pencil,
  Users,
} from 'lucide-react'
import { getContacts } from '../api/contactApi'

const PAGE_SIZE = 10

function Contact() {
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()

  const accountId = searchParams.get('account_id')
  const selectedContactId = searchParams.get('contact_id')

  const [contacts, setContacts] = useState([])
  const [search, setSearch] = useState('')
  const [page, setPage] = useState(1)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState('')

  const loadContacts = useCallback(async (showRefresh = false) => {
    try {
      if (showRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }

      setError('')

      const data = await getContacts(
        accountId ? { account_id: accountId } : {}
      )

      setContacts(Array.isArray(data) ? data : [])
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to load contacts.'
      )
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }, [accountId])

  useEffect(() => {
    loadContacts()
  }, [loadContacts])

  const filteredContacts = useMemo(() => {
    const query = search.trim().toLowerCase()

    if (!query) return contacts

    return contacts.filter((contact) => {
      const socialMedia = (contact.social_media || [])
        .map((item) => `${item.platform} ${item.url}`)
        .join(' ')

      return [
        contact.first_name,
        contact.last_name,
        contact.email,
        contact.phone,
        contact.country,
        contact.address,
        contact.account_name,
        socialMedia,
      ]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query))
    })
  }, [contacts, search])

  const totalPages = Math.max(
    1,
    Math.ceil(filteredContacts.length / PAGE_SIZE)
  )

  const currentPage = Math.min(page, totalPages)

  const paginatedContacts = filteredContacts.slice(
    (currentPage - 1) * PAGE_SIZE,
    currentPage * PAGE_SIZE
  )

  useEffect(() => {
    setPage(1)
  }, [search, accountId])

  const handleCreate = () => {
    const url = accountId
      ? `/dashboard/contacts/create?account_id=${accountId}`
      : '/dashboard/contacts/create'

    navigate(url)
  }

  const handleEdit = (contact) => {
    navigate(`/dashboard/contacts/${contact.id}/edit`)
  }

  return (
    <div>
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
            <ContactIcon size={23} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Contacts
            </h1>
            <p className="mt-1 text-sm text-slate-500">
              Manage and organize your contacts.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleCreate}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white shadow-sm hover:bg-purple-700"
        >
          <Plus size={18} />
          Create Contact
        </button>
      </div>

      <div className="mb-5 rounded-xl border border-slate-200 bg-white p-4">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-800">
              <Users size={17} className="text-purple-600" />
              {accountId ? 'Account Contacts' : 'All Contacts'}
            </div>
            <p className="mt-1 text-xs text-slate-500">
              {contacts.length} contact{contacts.length !== 1 ? 's' : ''} found
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <Search
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search contacts..."
                className="w-full rounded-lg border border-slate-300 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 sm:w-64"
              />
            </div>

            <button
              type="button"
              onClick={() => loadContacts(true)}
              disabled={refreshing}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 py-2.5 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
            >
              <RefreshCw
                size={16}
                className={refreshing ? 'animate-spin' : ''}
              />
              Refresh
            </button>
          </div>
        </div>
      </div>

      {error && (
        <div className="mb-5 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        {loading ? (
          <div className="flex min-h-64 items-center justify-center text-sm text-slate-500">
            Loading contacts...
          </div>
        ) : filteredContacts.length === 0 ? (
          <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
            <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-purple-50 text-purple-500">
              <ContactIcon size={26} />
            </div>

            <h3 className="text-base font-semibold text-slate-800">
              {search ? 'No matching contacts found' : 'No contacts found'}
            </h3>

            <p className="mt-1 max-w-md text-sm text-slate-500">
              {search
                ? 'Try changing your search term.'
                : 'Create your first contact to get started.'}
            </p>

            {!search && (
              <button
                type="button"
                onClick={handleCreate}
                className="mt-4 inline-flex items-center gap-2 rounded-lg bg-purple-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-purple-700"
              >
                <Plus size={17} />
                Create Contact
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[1250px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50">
                    {[
                      'First Name',
                      'Last Name',
                      'Email',
                      'Phone',
                      'Country',
                      'Address',
                      'Account Name',
                      'Social Media',
                      'Action',
                    ].map((heading) => (
                      <th
                        key={heading}
                        className="whitespace-nowrap px-4 py-4 text-xs font-semibold uppercase tracking-wide text-slate-500"
                      >
                        {heading}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {paginatedContacts.map((contact) => (
                    <tr
                      key={contact.id}
                      className={`transition-colors hover:bg-slate-50 ${
                        selectedContactId === contact.id
                          ? 'bg-purple-50'
                          : ''
                      }`}
                    >
                      <td className="px-4 py-4 text-sm font-medium text-slate-800">
                        {contact.first_name || '-'}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-700">
                        {contact.last_name || '-'}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {contact.email || '-'}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {contact.phone || '-'}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {contact.country || '-'}
                      </td>

                      <td className="max-w-[200px] px-4 py-4 text-sm text-slate-600">
                        <span className="line-clamp-2">
                          {contact.address || '-'}
                        </span>
                      </td>

                      <td className="px-4 py-4 text-sm font-medium text-slate-700">
                        {contact.account_name || '-'}
                      </td>

                      <td className="px-4 py-4 text-sm text-slate-600">
                        {contact.social_media?.length ? (
                          <div className="flex flex-wrap gap-1.5">
                            {contact.social_media.map((item, index) => (
                              <a
                                key={`${item.platform}-${index}`}
                                href={item.url}
                                target="_blank"
                                rel="noopener noreferrer"
                                title={item.url}
                                className="rounded-md bg-purple-50 px-2 py-1 text-xs font-medium text-purple-700 hover:bg-purple-100"
                              >
                                {item.platform}
                              </a>
                            ))}
                          </div>
                        ) : (
                          '-'
                        )}
                      </td>

                      <td className="px-4 py-4">
                        <button
                          type="button"
                          title="Edit Contact"
                          onClick={() => handleEdit(contact)}
                          className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-blue-200 bg-white text-blue-600 hover:bg-blue-50"
                        >
                          <Pencil size={16} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="flex flex-col items-center justify-between gap-3 border-t border-slate-200 px-4 py-4 sm:flex-row">
              <p className="text-sm text-slate-500">
                Showing{' '}
                {(currentPage - 1) * PAGE_SIZE + 1} to{' '}
                {Math.min(currentPage * PAGE_SIZE, filteredContacts.length)}{' '}
                of {filteredContacts.length} contacts
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={currentPage === 1}
                  onClick={() => setPage((previous) => previous - 1)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Previous
                </button>

                <span className="px-2 text-sm text-slate-600">
                  Page {currentPage} of {totalPages}
                </span>

                <button
                  type="button"
                  disabled={currentPage === totalPages}
                  onClick={() => setPage((previous) => previous + 1)}
                  className="rounded-lg border border-slate-300 px-3 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  Next
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}

export default Contact
