
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import {
  ArrowLeft,
  Building2,
  Globe,
  LoaderCircle,
  Plus,
  Save,
  Trash2,
} from 'lucide-react'
import {
  createAccount,
  getAccount,
  updateAccount,
} from '../api/accountApi'

const platforms = ['Instagram', 'Facebook', 'X', 'LinkedIn', 'Other']


const initialForm = {
  name: '',
  country: '',
  address_line: '',
  city: '',
  state: '',
  postal_code: '',
  website: '',
  social_media: [],
}


function AccountForm() {
  const { accountId } = useParams()
  const navigate = useNavigate()
  const isEdit = Boolean(accountId)

  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [pageError, setPageError] = useState('')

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
          city: account.city || '',
          state: account.state || '',
          postal_code: account.postal_code || '',
          website: account.website || '',
          social_media: account.social_media || [],
        })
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

  const updateField = (field, value) => {
    setForm((current) => ({ ...current, [field]: value }))
    setErrors((current) => ({ ...current, [field]: '' }))
    setPageError('')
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
      (platform) => !form.social_media.some((item) => item.platform === platform)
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
    } else if (!/^[\w\s&.,'()-]+$/u.test(name) || !/[a-zA-Z0-9]/.test(name)) {
      newErrors.name = 'Name contains unsupported characters.'
    }

    if (country.length < 2 || country.length > 80) {
      newErrors.country = 'Country must contain between 2 and 80 characters.'
    } else if (!/^[\w\s&.'()-]+$/u.test(country) || !/[a-zA-Z]/.test(country)) {
      newErrors.country = 'Please enter a valid country name.'
    }

    if (form.website.trim() && !isValidHttpUrl(form.website.trim())) {
      newErrors.website = 'Enter a valid website URL starting with http:// or https://.'
    }

    if (form.social_media.length > 5) {
      newErrors.social_media = 'You can add a maximum of five social media links.'
    }

    const selectedPlatforms = form.social_media.map((item) => item.platform)
    if (new Set(selectedPlatforms).size !== selectedPlatforms.length) {
      newErrors.social_media = 'Each social media platform can only be added once.'
    }

    form.social_media.forEach((item, index) => {
      if (!item.url.trim()) {
        newErrors[`social_${index}_url`] = 'Please enter a social media URL.'
      } else if (!isValidHttpUrl(item.url.trim())) {
        newErrors[`social_${index}_url`] = 'Enter a valid HTTP or HTTPS URL.'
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
      name: form.name.trim(),
      country: form.country.trim(),
      address_line: form.address_line.trim() || null,
      city: form.city.trim() || null,
      state: form.state.trim() || null,
      postal_code: form.postal_code.trim() || null,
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
        setSuccessMessage('Account updated successfully.')
      } else {
        await createAccount(payload)
        setSuccessMessage('Account created successfully.')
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
      if (Array.isArray(detail)) {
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
            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Account Name <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                maxLength={100}
                value={form.name}
                onChange={(event) => updateField('name', event.target.value)}
                placeholder="Enter account name"
                className={inputClass}
              />
              {errors.name && (
                <p className="mt-1.5 text-xs text-red-600">{errors.name}</p>
              )}
              <p className="mt-1 text-xs text-slate-400">
                2–100 characters.
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Country <span className="text-red-500">*</span>
              </label>
              <input
                type="text"
                maxLength={80}
                value={form.country}
                onChange={(event) => updateField('country', event.target.value)}
                placeholder="Enter country"
                className={inputClass}
              />
              {errors.country && (
                <p className="mt-1.5 text-xs text-red-600">{errors.country}</p>
              )}
              <p className="mt-1 text-xs text-slate-400">
                2–80 characters.
              </p>
            </div>
          
            <div className="border-t border-slate-100 pt-6">
              <div className="mb-5">
                <h2 className="text-base font-semibold text-slate-900">
                  Address Information
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Enter the registered or business address of this account.
                </p>
              </div>

              <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
                <div className="md:col-span-2">
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Address Line
                  </label>
                  <input
                    type="text"
                    maxLength={200}
                    value={form.address_line}
                    onChange={(event) =>
                      updateField('address_line', event.target.value)
                    }
                    placeholder="Building, street, area, etc."
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    City
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={form.city}
                    onChange={(event) => updateField('city', event.target.value)}
                    placeholder="Enter city"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    State
                  </label>
                  <input
                    type="text"
                    maxLength={100}
                    value={form.state}
                    onChange={(event) => updateField('state', event.target.value)}
                    placeholder="Enter state"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Postal Code
                  </label>
                  <input
                    type="text"
                    maxLength={20}
                    value={form.postal_code}
                    onChange={(event) =>
                      updateField('postal_code', event.target.value)
                    }
                    placeholder="Enter postal code"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Country <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    maxLength={80}
                    value={form.country}
                    onChange={(event) => updateField('country', event.target.value)}
                    placeholder="Enter country"
                    className={inputClass}
                  />
                  {errors.country && (
                    <p className="mt-1.5 text-xs text-red-600">{errors.country}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="md:col-span-2">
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
                  onChange={(event) => updateField('website', event.target.value)}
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
                disabled={form.social_media.length >= 5 || platforms.every((platform) =>
                  form.social_media.some((item) => item.platform === platform)
                )}
                className="!inline-flex !h-9 !w-auto !items-center !justify-center !gap-2 !rounded-lg !border !border-blue-200 !bg-blue-50 !px-3 !py-2 !text-sm !font-semibold !text-blue-700 hover:!bg-blue-100 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <Plus size={16} />
                Add Social Link
              </button>
            </div>

            {errors.social_media && (
              <p className="mb-3 text-sm text-red-600">{errors.social_media}</p>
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
                          otherIndex !== index && other.platform === platform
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
                            updateSocialMedia(index, 'platform', event.target.value)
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
            disabled={saving}
            className="!inline-flex !h-10 !w-auto !items-center !justify-center !gap-2 !rounded-lg !bg-blue-600 !px-5 !py-2 !text-sm !font-semibold !text-white hover:!bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? (
              <LoaderCircle size={17} className="animate-spin" />
            ) : (
              <Save size={17} />
            )}
            {saving ? 'Saving...' : isEdit ? 'Update Account' : 'Save Account'}
          </button>
        </div>
      </form>
    </section>
  )
}

export default AccountForm
