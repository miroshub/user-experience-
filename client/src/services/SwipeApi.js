import { api } from './ApiClient'

// drops empty filters so the url only has what the user picked
function toQuery(params) {
  const query = new URLSearchParams()
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') query.set(key, value)
  }
  return query.toString()
}

// the swipe feeds the swipe itself undo and the match list
export class SwipeApi {
  // the role city work mode and lowest pay filters
  jobCards(filters = {}, limit = 5) {
    return api.get(`/api/feed/jobs?${toQuery({ ...filters, limit })}`)
  }

  // returns the job the candidates and the check later list
  candidates(jobId, limit = 20) {
    return api.get(`/api/feed/candidates?${toQuery({ jobId, limit })}`)
  }

  // a seeker sends the job and choice and a company also sends the seeker id
  swipe(body) {
    return api.post('/api/swipes', body)
  }

  undo() {
    return api.post('/api/swipes/undo')
  }

  matches() {
    return api.get('/api/matches')
  }
}

export const swipeApi = new SwipeApi()
