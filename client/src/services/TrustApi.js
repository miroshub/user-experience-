import { api } from './ApiClient'

// profile and trust centre calls
export class TrustApi {
  // the user health warnings tickets and reply time
  overview() {
    return api.get('/api/trust')
  }

  // the support topic and message
  contactSupport(ticket) {
    return api.post('/api/trust/tickets', ticket)
  }

  updateProfile(changes) {
    return api.patch('/api/users/me', changes)
  }

  // the id photo or scan and it returns the verified user
  verifyId(file) {
    const form = new FormData()
    form.append('idDocument', file)
    return api.post('/api/users/me/verify', form)
  }

  // the company logo shown on every job card
  uploadLogo(file) {
    const form = new FormData()
    form.append('logo', file)
    return api.post('/api/users/me/logo', form)
  }

  // how many of each kind of record is stored
  dataSummary() {
    return api.get('/api/me/data')
  }

  // everything as one json file fetched as a blob because it needs the token
  downloadData() {
    return api.getFile('/api/me/data/download')
  }

  // the password is asked again before anything is deleted
  deleteAccount(password) {
    return api.delete('/api/me', { password })
  }
}

// the topics the server accepts
export const SUPPORT_TOPICS = ['Account', 'Verification', 'A match or chat', 'A review', 'A warning', 'Something else']

export const trustApi = new TrustApi()
