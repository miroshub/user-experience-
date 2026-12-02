import { api } from './ApiClient'

// matches chat interviews and tests and the only file that knows these urls
export class MatchApi {
  list() {
    return api.get('/api/matches')
  }

  get(matchId) {
    return api.get(`/api/matches/${matchId}`)
  }

  messages(matchId) {
    return api.get(`/api/matches/${matchId}/messages`)
  }

  send(matchId, text) {
    return api.post(`/api/matches/${matchId}/messages`, { text })
  }

  // returns the video call link for the match
  startCall(matchId) {
    return api.post(`/api/matches/${matchId}/call`)
  }

  // free interview times as iso strings
  slots(matchId) {
    return api.get(`/api/matches/${matchId}/slots`)
  }

  // the interview type time and note
  book(matchId, details) {
    return api.post(`/api/matches/${matchId}/interviews`, details)
  }

  accept(interviewId) {
    return api.post(`/api/interviews/${interviewId}/accept`)
  }

  askNewTime(interviewId, dateTime) {
    return api.post(`/api/interviews/${interviewId}/new-time`, { dateTime })
  }

  reschedule(interviewId, dateTime) {
    return api.post(`/api/interviews/${interviewId}/reschedule`, { dateTime })
  }

  // the test title time limit and questions
  sendTest(matchId, test) {
    return api.post(`/api/matches/${matchId}/tests`, test)
  }

  // starts the server timer and returns the questions without the right answers
  startTest(interviewId) {
    return api.post(`/api/interviews/${interviewId}/start`)
  }

  // one option index or null for each question
  submitTest(interviewId, answers) {
    return api.post(`/api/interviews/${interviewId}/submit`, { answers })
  }

  // status is offer or hired
  moveStatus(matchId, status) {
    return api.post(`/api/matches/${matchId}/status`, { status })
  }

  close(matchId, reason) {
    return api.post(`/api/matches/${matchId}/close`, { reason })
  }
}

export const matchApi = new MatchApi()
