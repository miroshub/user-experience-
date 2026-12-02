import { api } from './ApiClient'

// the ask helper calls and each one returns turns filters and results
export class AssistantApi {
  open() {
    return api.get('/api/ai/chat')
  }

  ask(text) {
    return api.post('/api/ai/chat', { text })
  }

  // removing a chip sets new filters without asking the model
  setFilters(filters) {
    return api.patch('/api/ai/filters', { filters })
  }
}

export const assistantApi = new AssistantApi()
