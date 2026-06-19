import { createContext, useCallback, useContext, useEffect, useMemo, useReducer } from 'react'
import { bankingApi } from '../services/api'
import { readJson } from '../utils/bankUtils'

const AuthContext = createContext(null)

const initialState = {
  user: null,
  token: null,
  loading: false,
  error: '',
}

function reducer(state, action) {
  switch (action.type) {
    case 'START':
      return { ...state, loading: true, error: '' }
    case 'SUCCESS':
      return { ...state, loading: false, user: action.payload.user, token: action.payload.token }
    case 'ERROR':
      return { ...state, loading: false, error: action.payload }
    case 'LOGOUT':
      return initialState
    default:
      return state
  }
}

export function AuthProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState)

  useEffect(() => {
    const session = readJson('bankportal-session', null)

    if (session) {
      dispatch({ type: 'SUCCESS', payload: session })
      localStorage.setItem('currentUser', JSON.stringify(session.user));
    }
  }, [])

  const persist = useCallback((session) => {
    localStorage.setItem('bankportal-session', JSON.stringify(session))
    localStorage.setItem('currentUser', JSON.stringify(session.user));
    dispatch({ type: 'SUCCESS', payload: session })
  }, [])

  const login = useCallback(
    async (credentials) => {
      try {
        dispatch({ type: 'START' })
        const response = await bankingApi.login(credentials)
        persist(response.data)
        return true
      } catch (err) {
        dispatch({ type: 'ERROR', payload: err.message || 'Unable to sign in. Please retry.' })
        return false
      }
    },
    [persist],
  )

  const register = useCallback(
    async (payload) => {
      try {
        dispatch({ type: 'START' })
        const response = await bankingApi.register(payload)
        persist(response.data)
        return true
      } catch (err) {
        dispatch({ type: 'ERROR', payload: err.message || 'Unable to create account.' })
        return false
      }
    },
    [persist],
  )

  const logout = useCallback(() => {
    localStorage.removeItem('bankportal-session')
    localStorage.removeItem('currentUser')
    dispatch({ type: 'LOGOUT' })
  }, [])

  const updateUser = useCallback(
    (updates) => {
      const users = readJson('users', []);
      const updatedUsers = users.map(u => {
        if (u.id === state.user.id) {
          const nextPassword = updates.password ? updates.password : u.password;
          return { ...u, ...updates, password: nextPassword };
        }
        return u;
      });
      localStorage.setItem('users', JSON.stringify(updatedUsers));

      const updatedUser = { ...state.user, ...updates };
      delete updatedUser.password; // Do not store password in active session state

      const session = { user: updatedUser, token: state.token }
      persist(session)
    },
    [persist, state],
  )

  const value = useMemo(
    () => ({
      ...state,
      isAuthenticated: Boolean(state.token),
      login,
      register,
      logout,
      updateUser,
    }),
    [login, logout, register, state, updateUser],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export const useAuth = () => useContext(AuthContext)
