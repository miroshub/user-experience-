import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { trustApi } from '../services/TrustApi'
import { Button } from './Button'
import { Dialog } from './Dialog'
import { FilePicker } from './FilePicker'
import { Icon } from './Icon'
import './FilePicker.css'

const MAX_BYTES = 5 * 1024 * 1024

// asks for an id once the first time someone says interested and then retries the swipe
export function VerifyDialog({ onCancel, onVerified }) {
  const { replaceUser } = useAuth()
  const [file, setFile] = useState(null)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  function pick(picked) {
    setError(picked && picked.size > MAX_BYTES ? 'The file is too big. The limit is 5 MB.' : '')
    setFile(picked)
  }

  async function handleSubmit() {
    if (!file) return setError('Choose a photo or scan of your ID')
    if (file.size > MAX_BYTES) return setError('The file is too big. The limit is 5 MB.')
    setSending(true)
    setError('')
    try {
      replaceUser(await trustApi.verifyId(file))
      await onVerified()
    } catch (err) {
      setError(err.message)
      setSending(false)
    }
  }

  return (
    <Dialog
      title="Verify your ID once"
      subtitle="Then you’ll never be asked again"
      onClose={onCancel}
      footer={
        <>
          <Button variant="secondary" className="dialog__cancel" onClick={onCancel}>
            Not now
          </Button>
          <Button className="dialog__submit" onClick={handleSubmit} disabled={sending}>
            {sending ? 'Sending…' : 'Send and continue'}
          </Button>
        </>
      }
    >
      <p className="dialog__subtitle">
        A quick ID check keeps fake profiles and fake jobs out, for everyone. You get the Verified badge straight away.
      </p>
      <FilePicker
        label="Photo or scan of your ID"
        accept="image/jpeg,image/png,image/webp,application/pdf"
        file={file}
        onPick={pick}
        hint="JPG, PNG, WEBP or PDF, up to 5 MB"
      />
      <p className="dialog__note">
        <Icon name="shield-small" />
        Only the wuzzufny team can open it. It’s never shown on your profile.
      </p>
      {error && (
        <p className="dialog__error" role="alert">
          {error}
        </p>
      )}
    </Dialog>
  )
}
