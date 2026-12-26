
import { useEffect, useState } from 'react'
import { useNavigate, useParams, useSearchParams } from 'react-router-dom'
import { ArrowLeft, Plus, Trash2, UserRound } from 'lucide-react'
import { getNames } from 'country-list'
import { getAccounts } from '../api/accountApi'
import {
  createContact,
  getContact,
  updateContact,
} from '../api/contactApi'

const countries = getNames().sort((a, b) => a.localeCompare(b))

const platforms = ['Instagram', 'Facebook', 'X', 'LinkedIn', 'Other']

const initialForm = {
  first_name: '',
  last_name: '',
  email: '',
  phone: '',
  country: '',
  address: '',
  account_id: '',
  social_media: [],
}

function ContactForm() {
  const navigate = useNavigate()
  const { contactId } = useParams()
  const [searchParams] = useSearchParams()

  const isEdit = Boolean(contactId)
  const requestedAccountId = searchParams.get('account_id')

  const [form, setForm] = useState(initialForm)
  const [accounts, setAccounts] = useState([])
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true)

        const accountData = await getAccounts()
        setAccounts(accountData)

        if (isEdit) {
          const contact = await getContact(contactId)

          setForm({
            first_name: contact.first_name || '',
            last_name: contact.last_name || '',
            email: contact.email || '',
            phone: contact.phone || '',
            country: contact.country || '',
            address: contact.address || '',
            account_id: contact.account_id || '',
            social_media: contact.social_media || [],
          })
        } else if (requestedAccountId) {
          setForm((previous) => ({
            ...previous,
            account_id: requestedAccountId,
          }))
        }
      } catch (err) {
        setError(
          err.response?.data?.detail || 'Unable to load contact details.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [contactId, isEdit, requestedAccountId])

  const handleChange = (event) => {
    const { name, value } = event.target

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }))
  }

  const addSocialMedia = () => {
    if (form.social_media.length >= 5) return

    setForm((previous) => ({
      ...previous,
      social_media: [
        ...previous.social_media,
        { platform: '', url: '' },
      ],
    }))
  }

  const updateSocialMedia = (index, field, value) => {
    setForm((previous) => ({
      ...previous,
      social_media: previous.social_media.map((item, itemIndex) =>
        itemIndex === index
          ? { ...item, [field]: value }
          : item
      ),
    }))
  }

  const removeSocialMedia = (index) => {
    setForm((previous) => ({
      ...previous,
      social_media: previous.social_media.filter(
        (_, itemIndex) => itemIndex !== index
      ),
    }))
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (!form.account_id) {
      setError('Please select an account.')
      return
    }

    if (!countries.includes(form.country)) {
      setError('Please select a valid country.')
      return
    }

    const usedPlatforms = form.social_media
      .map((item) => item.platform)
      .filter(Boolean)

    if (new Set(usedPlatforms).size !== usedPlatforms.length) {
      setError('Please select different social media platforms.')
      return
    }

    const payload = {
      ...form,
      phone: form.phone.trim() || null,
      address: form.address.trim() || null,
      social_media: form.social_media.filter(
        (item) => item.platform && item.url.trim()
      ),
    }

    try {
      setSaving(true)

      if (isEdit) {
        await updateContact(contactId, payload)
      } else {
        await createContact(payload)
      }

      navigate(`/dashboard/contacts?account_id=${form.account_id}`)
    } catch (err) {
      setError(
        err.response?.data?.detail || 'Unable to save contact.'
      )
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center text-sm text-slate-500">
        Loading contact form...
      </div>
    )
  }

  return (
    <div className="mx-auto max-w-4xl">
      <div className="mb-7 flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
        >
          <ArrowLeft size={19} />
        </button>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-purple-100 text-purple-600">
          <UserRound size={22} />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {isEdit ? 'Edit Contact' : 'Create Contact'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isEdit
              ? 'Update contact information.'
              : 'Add a new contact to an account.'}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-sm"
      >
        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}
          </div>
        )}

        <section>
          <h2 className="mb-4 text-base font-semibold text-slate-800">
            Personal Information
          </h2>

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                First Name *
              </label>
              <input
                name="first_name"
                value={form.first_name}
                onChange={handleChange}
                required
                maxLength={100}
                placeholder="Enter first name"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Last Name *
              </label>
              <input
                name="last_name"
                value={form.last_name}
                onChange={handleChange}
                required
                maxLength={100}
                placeholder="Enter last name"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Email *
              </label>
              <input
                type="email"
                name="email"
                value={form.email}
                onChange={handleChange}
                required
                placeholder="Enter email address"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Phone
              </label>
              <input
                type="tel"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                placeholder="Enter phone number"
                className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Country *
              </label>
              <select
                name="country"
                value={form.country}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
              >
                <option value="">Select country</option>
                {countries.map((country) => (
                  <option key={country} value={country}>
                    {country}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Account *
              </label>
              <select
                name="account_id"
                value={form.account_id}
                onChange={handleChange}
                required
                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
              >
                <option value="">Select account</option>
                {accounts.map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="mt-5">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Address
            </label>
            <textarea
              name="address"
              value={form.address}
              onChange={handleChange}
              rows={3}
              maxLength={1000}
              placeholder="Enter contact address"
              className="w-full resize-y rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100"
            />
          </div>
        </section>

        <div className="border-t border-slate-200 pt-6">
          <div className="mb-4 flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-800">
                Social Media
              </h2>
              <p className="mt-1 text-xs text-slate-500">
                Add up to five social media profiles.
              </p>
            </div>

            <button
              type="button"
              onClick={addSocialMedia}
              disabled={form.social_media.length >= 5}
              className="inline-flex items-center gap-2 rounded-lg border border-purple-200 px-3 py-2 text-sm font-medium text-purple-700 hover:bg-purple-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Plus size={16} />
              Add Link
            </button>
          </div>

          <div className="space-y-3">
            {form.social_media.map((item, index) => (
              <div
                key={index}
                className="grid grid-cols-1 items-end gap-3 rounded-lg border border-slate-200 p-3 md:grid-cols-[180px_1fr_40px]"
              >
                <div>
                  <label className="mb-2 block text-xs font-medium text-slate-600">
                    Platform
                  </label>
                  <select
                    value={item.platform}
                    onChange={(event) =>
                      updateSocialMedia(index, 'platform', event.target.value)
                    }
                    className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-purple-500"
                  >
                    <option value="">Select platform</option>
                    {platforms.map((platform) => (
                      <option key={platform} value={platform}>
                        {platform}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-xs font-medium text-slate-600">
                    Profile URL
                  </label>
                  <input
                    type="url"
                    value={item.url}
                    onChange={(event) =>
                      updateSocialMedia(index, 'url', event.target.value)
                    }
                    placeholder="https://"
                    className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none focus:border-purple-500"
                  />
                </div>

                <button
                  type="button"
                  onClick={() => removeSocialMedia(index)}
                  title="Remove link"
                  className="flex h-10 w-10 items-center justify-center rounded-lg text-red-500 hover:bg-red-50"
                >
                  <Trash2 size={17} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end gap-3 border-t border-slate-200 pt-5">
          <button
            type="button"
            onClick={() => navigate(-1)}
            className="rounded-lg border border-slate-300 px-5 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving}
            className="rounded-lg bg-purple-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-purple-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving
              ? 'Saving...'
              : isEdit
                ? 'Update Contact'
                : 'Create Contact'}
          </button>
        </div>
      </form>
    </div>
  )
}

export default ContactForm
