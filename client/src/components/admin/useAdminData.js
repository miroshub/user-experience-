import { useCallback, useEffect, useState } from 'react'

// every admin tab uses this to load a list run an action and reload
export function useAdminData(loader) {
  const [items, setItems] = useState(null)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)

  const reload = useCallback(
    () =>
      loader()
        .then(setItems)
        .catch((err) => setError(err.message)),
    [loader],
  )

  useEffect(() => {
    reload()
  }, [reload])

  // the text shown after it worked
  async function run(change, done) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await change()
      setNotice(done)
      await reload()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return { items, error, notice, busy, run, reload }
}
