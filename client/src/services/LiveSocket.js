import { io } from 'socket.io-client'
import { api } from './ApiClient'

// the live connection uses the same token and only says a match changed so the pages reload
export class LiveSocket {
  #socket = null
  #matchId = null

  #connect() {
    if (!this.#socket) {
      this.#socket = io({ auth: { token: api.getToken() } })
      // after a lost connection join the open chat room again
      this.#socket.on('connect', () => {
        if (this.#matchId) this.#socket.emit('match:join', this.#matchId)
      })
    }
    return this.#socket
  }

  // returns a function that stops listening
  on(event, handler) {
    const socket = this.#connect()
    socket.on(event, handler)
    return () => socket.off(event, handler)
  }

  // only the two people in a match can join its room and the server checks this
  joinMatch(matchId) {
    this.#matchId = matchId
    this.#connect().emit('match:join', matchId)
  }

  leaveMatch(matchId) {
    if (this.#matchId === matchId) this.#matchId = null
    this.#socket?.emit('match:leave', matchId)
  }

  disconnect() {
    this.#socket?.disconnect()
    this.#socket = null
    this.#matchId = null
  }
}

export const liveSocket = new LiveSocket()
