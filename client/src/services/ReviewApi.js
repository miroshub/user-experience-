import { api } from './ApiClient'

// reviews after a match
export class ReviewApi {
  // whether you can review and both reviews
  forMatch(matchId) {
    return api.get(`/api/matches/${matchId}/reviews`)
  }

  // the stars tags and comment
  submit(matchId, review) {
    return api.post(`/api/matches/${matchId}/reviews`, review)
  }

  reply(reviewId, text) {
    return api.post(`/api/reviews/${reviewId}/reply`, { text })
  }

  dispute(reviewId) {
    return api.post(`/api/reviews/${reviewId}/dispute`)
  }
}

// the tags the server accepts and the first three are serious
export const REVIEW_TAGS = ['Ghosted', 'No-show', 'Fake job / fake profile', 'Rude']

export const reviewApi = new ReviewApi()
