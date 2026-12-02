import { createContext, useContext, useEffect, useState } from 'react'
import { authApi } from '../services/AuthApi'
import { liveSocket } from '../services/LiveSocket'

const AuthContext = createContext(null)

// keeps the signed in user for every page
export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [checking, setChecking] = useState(true)

  useEffect(() => {
    authApi.currentUser().then((found) => {
      setUser(found)
      setChecking(false)
    })
  }, [])

  async function signUp(details) {
    liveSocket.disconnect()
    setUser(await authApi.signUp(details))
  }

  async function logIn(details) {
    liveSocket.disconnect()
    setUser(await authApi.logIn(details))
  }

  async function logOut() {
    await authApi.logOut()
    // the live socket belongs to the old login so the next user gets a new one
    liveSocket.disconnect()
    setUser(null)
  }

  // after a profile change so the sidebar shows the new name
  function replaceUser(updated) {
    setUser(updated)
  }

  // after deleting the account forget the token without calling the server
  function forget() {
    authApi.forgetToken()
    liveSocket.disconnect()
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, checking, signUp, logIn, logOut, replaceUser, forget }}>
      {children}
    </AuthContext.Provider>
  )
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext)
}
