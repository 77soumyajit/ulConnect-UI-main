
import { useEffect, useMemo, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getNames } from 'country-list'
import {
  ArrowLeft,
  Building2,
  Globe,
  LoaderCircle,
  Plus,
  Save,
  Trash2,
  ChevronDown,
} from 'lucide-react'
import {
  createAccount,
  getAccount,
  getAccounts,
  updateAccount,
} from '../api/accountApi'

const platforms = ['Instagram', 'Facebook', 'X', 'LinkedIn', 'Other']
const countries = getNames().sort((a, b) => a.localeCompare(b))

const initialForm = {
  name: '',
  country: '',
  address_line: '',
  website: '',
  social_media: [],
}

const normalizeName = (value) =>
  value.trim().replace(/\s+/g, ' ').toLocaleLowerCase()

function AccountForm() {
  const { accountId } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(accountId)

  const addressRef = useRef(null)
  const countryWrapperRef = useRef(null)

  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [pageError, setPageError] = useState('')
  const [existingAccounts, setExistingAccounts] = useState([])
  const [countrySearch, setCountrySearch] = useState('')
  const [countryOpen, setCountryOpen] = useState(false)
  const [nameFocused, setNameFocused] = useState(false)

  useEffect(() => {
    const loadAccounts = async () => {
      try {
        const data = await getAccounts()
        setExistingAccounts(Array.isArray(data) ? data : [])
      } catch {
        // Backend validation remains the final duplicate check.
      }
    }

    loadAccounts()
  }, [])

  useEffect(() => {
    if (!isEdit) return

    const loadAccount = async () => {
      try {
        setLoading(true)

        const account = await getAccount(accountId)

        setForm({
          name: account.name || '',
          country: account.country || '',
          address_line: account.address_line || '',
          website: account.website || '',
          social_media: account.social_media || [],
        })

        setCountrySearch(account.country || '')
      } catch (err) {
        setPageError(
          typeof err.response?.data?.detail === 'string'
            ? err.response.data.detail
            : 'Unable to load this account.'
        )
      } finally {
        setLoading(false)
      }
    }

    loadAccount()
  }, [accountId, isEdit])

  useEffect(() => {
    const textarea = addressRef.current
    if (!textarea) return

    textarea.style.height = 'auto'
    textarea.style.height = `${textarea.scrollHeight}px`
  }, [form.address_line, loading])

  useEffect(() => {
    const handleOutsideClick = (event) => {
      if (
        countryWrapperRef.current &&
        !countryWrapperRef.current.contains(event.target)
      ) {
        setCountryOpen(false)
      }
    }

    document.addEventListener('mousedown', handleOutsideClick)

    return () => {
      document.removeEventListener('mousedown', handleOutsideClick)
    }
  }, [])

  const duplicateAccount = useMemo(() => {
    const name = normalizeName(form.name)
    if (!name) return null

    return existingAccounts.find(
      (account) =>
        account.id !== accountId &&
        normalizeName(account.name) === name
    )
  }, [form.name, existingAccounts, accountId])

  const nameSuggestions = useMemo(() => {
    const term = normalizeName(form.name)

    if (!term) return []

    return existingAccounts
      .filter(
        (account) =>
          account.id !== accountId &&
          normalizeName(account.name).includes(term)
      )
      .slice(0, 6)
  }, [form.name, existingAccounts, accountId])

  const filteredCountries = useMemo(() => {
    const term = countrySearch.trim().toLowerCase()

    if (!term) return countries.slice(0, 30)

    return countries
      .filter((country) => country.toLowerCase().includes(term))
      .slice(0, 30)
  }, [countrySearch])

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
    setPageError('')
  }

  const selectCountry = (country) => {
    setForm((current) => ({ ...current, country }))
    setCountrySearch(country)
    setCountryOpen(false)
    setErrors((current) => ({ ...current, country: '' }))
  }

  const updateSocialMedia = (index, field, value) => {
    setForm((current) => ({
      ...current,
      social_media: current.social_media.map((item, itemIndex) =>
        itemIndex === index ? { ...item, [field]: value } : item
      ),
    }))

    setErrors((current) => ({
      ...current,
      [`social_${index}_${field}`]: '',
      social_media: '',
    }))
  }

  const addSocialMedia = () => {
    if (form.social_media.length >= 5) return

    const availablePlatform = platforms.find(
      (platform) =>
        !form.social_media.some((item) => item.platform === platform)
    )

    if (!availablePlatform) return

    setForm((current) => ({
      ...current,
      social_media: [
        ...current.social_media,
        { platform: availablePlatform, url: '' },
      ],
    }))
  }

  const removeSocialMedia = (index) => {
    setForm((current) => ({
      ...current,
      social_media: current.social_media.filter(
        (_, itemIndex) => itemIndex !== index
      ),
    }))
    setErrors({})
  }

  const isValidHttpUrl = (value) => {
    try {
      const url = new URL(value)
      return url.protocol === 'http:' || url.protocol === 'https:'
    } catch {
      return false
    }
  }

  const validateForm = () => {
    const newErrors = {}
    const name = form.name.trim()
    const country = form.country.trim()

    if (name.length < 2 || name.length > 100) {
      newErrors.name = 'Name must contain between 2 and 100 characters.'
    } else if (
      !/^[\w\s&.,'()-]+$/u.test(name) ||
      !/[a-zA-Z0-9]/.test(name)
    ) {
      newErrors.name = 'Name contains unsupported characters.'
    }

    if (duplicateAccount) {
      newErrors.name = 'An account with this name already exists.'
    }

    if (!countries.some((item) => item.toLowerCase() === country.toLowerCase())) {
      newErrors.country = 'Please select a country from the dropdown.'
    }

    if (form.address_line.trim().length > 1000) {
      newErrors.address_line = 'Address cannot exceed 1000 characters.'
    }

    if (form.website.trim() && !isValidHttpUrl(form.website.trim())) {
      newErrors.website =
        'Enter a valid website URL starting with http:// or https://.'
    }

    if (form.social_media.length > 5) {
      newErrors.social_media =
        'You can add a maximum of five social media links.'
    }

    const selectedPlatforms = form.social_media.map((item) => item.platform)

    if (new Set(selectedPlatforms).size !== selectedPlatforms.length) {
      newErrors.social_media =
        'Each social media platform can only be added once.'
    }

    form.social_media.forEach((item, index) => {
      if (!item.url.trim()) {
        newErrors[`social_${index}_url`] =
          'Please enter a social media URL.'
      } else if (!isValidHttpUrl(item.url.trim())) {
        newErrors[`social_${index}_url`] =
          'Enter a valid HTTP or HTTPS URL.'
      }
    })

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setPageError('')

    if (!validateForm()) return

    const payload = {
      name: form.name.trim().replace(/\s+/g, ' '),
      country: form.country.trim(),
      address_line: form.address_line.trim() || null,
      website: form.website.trim() || null,
      social_media: form.social_media.map((item) => ({
        platform: item.platform,
        url: item.url.trim(),
      })),
    }

    try {
      setSaving(true)

      if (isEdit) {
        await updateAccount(accountId, payload)
      } else {
        await createAccount(payload)
      }

      navigate('/dashboard/accounts', {
        replace: true,
        state: {
          message: isEdit
            ? 'Account updated successfully.'
            : 'Account created successfully.',
        },
      })
    } catch (err) {
      const detail = err.response?.data?.detail

      if (err.response?.status === 409) {
        setErrors((current) => ({
          ...current,
          name: typeof detail === 'string'
            ? detail
            : 'An account with this name already exists.',
        }))
      } else if (Array.isArray(detail)) {
        setPageError(detail.map((item) => item.msg).join(' '))
      } else {
        setPageError(
          typeof detail === 'string'
            ? detail
            : 'Unable to save the account. Please try again.'
        )
      }
    } finally {
      setSaving(false)
    }
  }

  const inputClass =
    '!h-11 !w-full !rounded-lg !border !border-slate-300 !bg-white !px-3 !py-2 !text-sm !text-slate-800 outline-none transition placeholder:text-slate-400 focus:!border-blue-500 focus:!ring-2 focus:!ring-blue-100'

  if (loading) {
    return (
      <div className="flex min-h-64 items-center justify-center gap-2 text-sm text-slate-500">
        <LoaderCircle size={20} className="animate-spin" />
        Loading account...
      </div>
    )
  }

  return (
    <section className="mx-auto max-w-4xl space-y-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={() => navigate('/dashboard/accounts')}
          className="!inline-flex !h-10 !w-10 !items-center !justify-center !rounded-lg !border !border-slate-200 !bg-white !p-0 !text-slate-600 hover:!bg-slate-50"
          title="Back to accounts"
        >
          <ArrowLeft size={18} />
        </button>

        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
          <Building2 size={22} />
        </div>

        <div>
          <h1 className="text-2xl font-bold text-slate-900">
            {isEdit ? 'Edit Account' : 'Create Account'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {isEdit
              ? 'Update the account information below.'
              : 'Enter the details to create a new account.'}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm"
      >
        <div className="border-b border-slate-200 px-6 py-5">
          <h2 className="text-base font-semibold text-slate-900">
            Account Information
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Fields marked with * are required.
          </p>
        </div>

        <div className="space-y-6 p-6">
          {pageError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {pageError}
            </div>
          )}

          <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="relative">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Account Name <span className="text-red-500">*</span>
              </label>

              <input
                type="text"
                maxLength={100}
                value={form.name}
                onFocus={() => setNameFocused(true)}
                onBlur={() => {
                  setTimeout(() => setNameFocused(false), 150)
                }}
                onChange={(event) => updateField('name', event.target.value)}
                placeholder="Enter account name"
                className={`${inputClass} ${
                  errors.name || duplicateAccount
                    ? '!border-red-400 focus:!ring-red-100'
                    : ''
                }`}
                autoComplete="off"
              />

              {nameFocused && nameSuggestions.length > 0 && (
                <div className="absolute z-20 mt-1 max-h-52 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                  <p className="px-3 py-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                    Existing account names
                  </p>
                  {nameSuggestions.map((account) => (
                    <button
                      key={account.id}
                      type="button"
                      onMouseDown={(event) => event.preventDefault()}
                      onClick={() => {
                        updateField('name', account.name)
                        setNameFocused(false)
                      }}
                      className="block w-full px-3 py-2 text-left text-sm text-slate-700 hover:bg-blue-50"
                    >
                      {account.name}
                    </button>
                  ))}
                </div>
              )}

              {errors.name && (
                <p className="mt-1.5 text-xs text-red-600">{errors.name}</p>
              )}

              {!errors.name && duplicateAccount && (
                <p className="mt-1.5 text-xs text-red-600">
                  This account name already exists.
                </p>
              )}

              <p className="mt-1 text-xs text-slate-400">
                2–100 characters. Account names must be unique.
              </p>
            </div>

            <div ref={countryWrapperRef} className="relative">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Country <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <input
                  type="text"
                  value={countrySearch}
                  onFocus={() => setCountryOpen(true)}
                  onChange={(event) => {
                    setCountrySearch(event.target.value)
                    setForm((current) => ({
                      ...current,
                      country: '',
                    }))
                    setCountryOpen(true)
                    setErrors((current) => ({
                      ...current,
                      country: '',
                    }))
                  }}
                  placeholder="Search or select country"
                  className={`${inputClass} !pr-10 ${
                    errors.country ? '!border-red-400' : ''
                  }`}
                  autoComplete="off"
                />

                <ChevronDown
                  size={17}
                  className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
              </div>

              {countryOpen && (
                <div className="absolute z-30 mt-1 max-h-60 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white py-1 shadow-lg">
                  {filteredCountries.length > 0 ? (
                    filteredCountries.map((country) => (
                      <button
                        key={country}
                        type="button"
                        onMouseDown={(event) => event.preventDefault()}
                        onClick={() => selectCountry(country)}
                        className={`block w-full px-3 py-2 text-left text-sm hover:bg-blue-50 ${
                          form.country === country
                            ? 'bg-blue-50 font-semibold text-blue-700'
                            : 'text-slate-700'
                        }`}
                      >
                        {country}
                      </button>
                    ))
                  ) : (
                    <p className="px-3 py-3 text-sm text-slate-500">
                      No countries found.
                    </p>
                  )}
                </div>
              )}

              {errors.country && (
                <p className="mt-1.5 text-xs text-red-600">
                  {errors.country}
                </p>
              )}
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6">
            <div className="mb-4">
              <h2 className="text-base font-semibold text-slate-900">
                Address Information
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Enter the registered or business address.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Address Line
              </label>

              <textarea
                ref={addressRef}
                rows={3}
                maxLength={1000}
                value={form.address_line}
                onChange={(event) =>
                  updateField('address_line', event.target.value)
                }
                placeholder="Building, street, area, locality, etc."
                className="!min-h-24 !w-full !resize-none !overflow-hidden !rounded-lg !border !border-slate-300 !bg-white !px-3 !py-3 !text-sm !text-slate-800 outline-none transition placeholder:text-slate-400 focus:!border-blue-500 focus:!ring-2 focus:!ring-blue-100"
              />

              {errors.address_line && (
                <p className="mt-1.5 text-xs text-red-600">
                  {errors.address_line}
                </p>
              )}

              <p className="mt-1 text-xs text-slate-400">
                Optional. Maximum 1000 characters. The field grows automatically as you type.
              </p>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-6">
            <label className="mb-2 block text-sm font-medium text-slate-700">
              Website
            </label>

            <div className="relative">
              <Globe
                size={17}
                className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                type="url"
                value={form.website}
                onChange={(event) =>
                  updateField('website', event.target.value)
                }
                placeholder="https://example.com"
                className={`${inputClass} !pl-10`}
              />
            </div>

            {errors.website && (
              <p className="mt-1.5 text-xs text-red-600">{errors.website}</p>
            )}

            <p className="mt-1 text-xs text-slate-400">
              Optional. Include http:// or https://.
            </p>
          </div>

          <div className="border-t border-slate-100 pt-6">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-semibold text-slate-900">
                  Social Media
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Add social media profiles for this account.
                </p>
              </div>

              <button
                type="button"
                onClick={addSocialMedia}
                disabled={
                  form.social_media.length >= 5 ||
                  platforms.every((platform) =>
                    form.social_media.some(
                      (item) => item.platform === platform
                    )
                  )
                }
                className="!inline-flex !h-9 !w-auto !items-center !justify-center !gap-2 !rounded-lg !border !border-blue-200 !bg-blue-50 !px-3 !py-2 !text-sm !font-semibold !text-blue-700 hover:!bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={16} />
                Add Social Link
              </button>
            </div>

            {errors.social_media && (
              <p className="mb-3 text-sm text-red-600">
                {errors.social_media}
              </p>
            )}

            {form.social_media.length === 0 ? (
              <div className="rounded-lg border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center">
                <Globe size={23} className="mx-auto mb-2 text-slate-400" />
                <p className="text-sm font-medium text-slate-600">
                  No social media links added
                </p>
                <p className="mt-1 text-xs text-slate-400">
                  Use Add Social Link to add a profile.
                </p>
              </div>
            ) : (
              <div className="space-y-3">
                {form.social_media.map((item, index) => {
                  const availablePlatforms = platforms.filter(
                    (platform) =>
                      platform === item.platform ||
                      !form.social_media.some(
                        (other, otherIndex) =>
                          otherIndex !== index &&
                          other.platform === platform
                      )
                  )

                  return (
                    <div
                      key={index}
                      className="grid grid-cols-1 items-start gap-3 rounded-lg border border-slate-200 bg-slate-50 p-4 md:grid-cols-[180px_1fr_40px]"
                    >
                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-600">
                          Platform
                        </label>
                        <select
                          value={item.platform}
                          onChange={(event) =>
                            updateSocialMedia(
                              index,
                              'platform',
                              event.target.value
                            )
                          }
                          className={inputClass}
                        >
                          {availablePlatforms.map((platform) => (
                            <option key={platform} value={platform}>
                              {platform}
                            </option>
                          ))}
                        </select>
                      </div>

                      <div>
                        <label className="mb-1.5 block text-xs font-medium text-slate-600">
                          Profile URL
                        </label>
                        <input
                          type="url"
                          value={item.url}
                          onChange={(event) =>
                            updateSocialMedia(index, 'url', event.target.value)
                          }
                          placeholder="https://..."
                          className={inputClass}
                        />
                        {errors[`social_${index}_url`] && (
                          <p className="mt-1.5 text-xs text-red-600">
                            {errors[`social_${index}_url`]}
                          </p>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => removeSocialMedia(index)}
                        title="Remove social media link"
                        className="!mt-6 !inline-flex !h-10 !w-10 !items-center !justify-center !rounded-lg !border !border-red-200 !bg-white !p-0 !text-red-600 hover:!bg-red-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  )
                })}
              </div>
            )}

            <p className="mt-3 text-xs text-slate-400">
              You can add up to five different social media platforms.
            </p>
          </div>
        </div>

        <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 sm:flex-row">
          <button
            type="button"
            onClick={() => navigate('/dashboard/accounts')}
            disabled={saving}
            className="!inline-flex !h-10 !w-auto !items-center !justify-center !rounded-lg !border !border-slate-300 !bg-white !px-4 !py-2 !text-sm !font-medium !text-slate-700 hover:!bg-slate-100 disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={saving || Boolean(duplicateAccount)}
            className="!inline-flex !h-10 !w-auto !items-center !justify-center !gap-2 !rounded-lg !bg-blue-600 !px-5 !py-2 !text-sm !font-semibold !text-white hover:!bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            {saving
              ? 'Saving...'
              : isEdit
                ? 'Update Account'
                : 'Save Account'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default AccountForm
