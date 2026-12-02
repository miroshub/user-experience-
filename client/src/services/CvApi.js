import { api } from './ApiClient'

// my cv calls and each one returns the cv and the new score
export class CvApi {
  get() {
    return api.get('/api/cv')
  }

  // changes can be the summary experience education or skills
  save(changes) {
    return api.patch('/api/cv', changes)
  }

  // a one click fix that adds a skill or shortens the summary
  fix(action) {
    return api.post('/api/cv/fixes', action)
  }

  uploadPdf(file) {
    const form = new FormData()
    form.append('cv', file)
    return api.post('/api/cv/pdf', form)
  }

  // the pdf as a blob because a plain link cannot send the token
  exportPdf() {
    return api.getFile('/api/cv/export')
  }

  // the pdf the seeker uploaded
  uploadedPdf(url) {
    return api.getFile(url)
  }
}

export const cvApi = new CvApi()
