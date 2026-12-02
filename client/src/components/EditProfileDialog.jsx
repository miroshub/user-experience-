import { useState } from 'react'
import { Button } from './Button'
import { Chip } from './Chip'
import { Dialog } from './Dialog'
import { FilePicker } from './FilePicker'
import { TextField } from './TextField'
import './FilePicker.css'

// edit profile with the fields each role can change and the logo for companies
const FIELDS = {
  seeker: [
    { key: 'fullName', label: 'Full name' },
    { key: 'headline', label: 'Headline', hint: 'For example: Frontend developer' },
    { key: 'city', label: 'City' },
  ],
  company: [
    { key: 'fullName', label: 'Your name' },
    { key: 'companyName', label: 'Company name' },
    { key: 'industry', label: 'Industry', hint: 'For example: Software' },
    { key: 'location', label: 'City', hint: 'Shown on every job card' },
  ],
}
const SIZES = ['1-10', '11-50', '51-200', '201-1000', '1000+']
const MAX_ABOUT = 500
const MAX_LOGO = 5 * 1024 * 1024

export function EditProfileDialog({ user, onCancel, onSubmit }) {
  const isCompany = user.role === 'company'
  const fields = FIELDS[user.role] || []
  const keys = [...fields.map((f) => f.key), ...(isCompany ? ['size', 'about'] : [])]
  const [values, setValues] = useState(() => Object.fromEntries(keys.map((k) => [k, user[k] || ''])))
  const [logo, setLogo] = useState(null)
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)

  const set = (key, value) => setValues({ ...values, [key]: value })

  async function handleSubmit(event) {
    event?.preventDefault()
    if (logo && logo.size > MAX_LOGO) return setError('The logo is too big. The limit is 5 MB.')
    // only send what changed so an untouched empty field cannot block the save
    const changes = Object.fromEntries(keys.filter((k) => values[k] !== (user[k] || '')).map((k) => [k, values[k]]))
    setSaving(true)
    setError('')
    try {
      await onSubmit(changes, logo)
    } catch (submitError) {
      setError(submitError.message)
      setSaving(false)
    }
  }

  return (
    <Dialog
      title={isCompany ? 'Company profile' : 'Edit profile'}
      subtitle={isCompany ? 'Shown on every job card you post' : undefined}
      onClose={onCancel}
      footer={
        <>
          <Button variant="secondary" className="dialog__cancel" onClick={onCancel}>
            Cancel
          </Button>
          <Button className="dialog__submit" onClick={handleSubmit} disabled={saving}>
            Save
          </Button>
        </>
      }
    >
      <form className="dialog__group" onSubmit={handleSubmit}>
        {fields.map((field) => (
          <TextField
            key={field.key}
            label={field.label}
            hint={field.hint}
            value={values[field.key]}
            maxLength={80}
            onChange={(event) => set(field.key, event.target.value)}
          />
        ))}
      </form>

      {isCompany && (
        <>
          <div className="dialog__group" role="radiogroup" aria-labelledby="size-label">
            <p className="overline" id="size-label">
              Company size (people)
            </p>
            <div className="chip-row">
              {SIZES.map((size) => (
                <Chip
                  key={size}
                  role="radio"
                  aria-checked={values.size === size}
                  state={values.size === size ? 'selected' : 'default'}
                  onClick={() => set('size', size)}
                >
                  {size}
                </Chip>
              ))}
            </div>
          </div>
          <div className="dialog__field">
            <label className="dialog__label" htmlFor="company-about">
              What it’s like to work here ({MAX_ABOUT - values.about.length} characters left)
            </label>
            <textarea
              id="company-about"
              className="dialog__textarea"
              maxLength={MAX_ABOUT}
              value={values.about}
              onChange={(event) => set('about', event.target.value)}
            />
          </div>
          <FilePicker
            label="Logo"
            accept="image/png,image/jpeg,image/webp"
            file={logo}
            onPick={setLogo}
            hint="A square JPG, PNG or WEBP works best, up to 5 MB"
          />
        </>
      )}

      {error && (
        <p className="dialog__error" role="alert">
          {error}
        </p>
      )}
    </Dialog>
  )
}
