import { createContext, useContext } from 'react'
import { useUser } from '@clerk/clerk-react'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const { isSignedIn, user, isLoaded } = useUser()

  const isAdmin = isSignedIn && user?.primaryEmailAddress?.emailAddress === import.meta.env.VITE_ADMIN_EMAIL
  const isEducator = isSignedIn && user?.publicMetadata?.role === 'educator'
  const isStudent = isSignedIn && !isAdmin && !isEducator

  return (
    <AuthContext.Provider value={{ isSignedIn, user, isLoaded, isAdmin, isEducator, isStudent }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)