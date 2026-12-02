const TOKEN_KEY = 'wuzzufny.token'

// the one place that calls the api and it adds the token and turns errors into messages
export class ApiClient {
  getToken() {
    try {
      return localStorage.getItem(TOKEN_KEY)
    } catch {
      return null
    }
  }

  setToken(token) {
    try {
      if (token) localStorage.setItem(TOKEN_KEY, token)
      else localStorage.removeItem(TOKEN_KEY)
    } catch {
      // private browsing can block storage so the user logs in again next time
    }
  }

  async request(method, url, body) {
    const headers = {}
    const token = this.getToken()
    if (token) headers.Authorization = `Bearer ${token}`
    // a file upload sets its own content type and everything else is json
    const isFile = body instanceof FormData
    if (body !== undefined && !isFile) headers['Content-Type'] = 'application/json'

    let response
    try {
      response = await fetch(url, {
        method,
        headers,
        body: body === undefined || isFile ? body : JSON.stringify(body),
      })
    } catch {
      throw new Error('Cannot reach the server. Is it running?')
    }

    if (response.status === 204) return null
    const json = await response.json().catch(() => ({}))
    if (!response.ok) {
      const error = new Error(json.message || 'Something went wrong')
      error.status = response.status
      error.code = json.code // a code like verify required or daily limit
      throw error
    }
    return json.data
  }

  get(url) {
    return this.request('GET', url)
  }

  // a file like the cv pdf as a blob with the token
  async getFile(url) {
    const token = this.getToken()
    let response
    try {
      response = await fetch(url, { headers: token ? { Authorization: `Bearer ${token}` } : {} })
    } catch {
      throw new Error('Cannot reach the server. Is it running?')
    }
    if (!response.ok) {
      const json = await response.json().catch(() => ({}))
      throw new Error(json.message || 'Could not get the file')
    }
    return response.blob()
  }

  post(url, body) {
    return this.request('POST', url, body)
  }

  patch(url, body) {
    return this.request('PATCH', url, body)
  }

  delete(url, body) {
    return this.request('DELETE', url, body)
  }
}

export const api = new ApiClient()
