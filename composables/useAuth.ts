export type AuthUser = {
  id: string
  email: string
  fullName: string
}

export const useAuth = () => {
  const user = useState<AuthUser | null>('auth-user', () => null)
  const loading = useState('auth-loading', () => false)

  const loadSession = async () => {
    loading.value = true
    try {
      const headers = import.meta.server ? useRequestHeaders(['cookie']) : undefined
      user.value = await $fetch<AuthUser | null>('/api/auth/session', { headers })
    } finally {
      loading.value = false
    }
  }

  const login = async (email: string, password: string) => {
    loading.value = true
    try {
      user.value = await $fetch<AuthUser>('/api/auth/login', {
        method: 'POST',
        body: { email, password }
      })
    } finally {
      loading.value = false
    }
  }

  const signup = async (email: string, password: string, fullName: string) => {
    loading.value = true
    try {
      user.value = await $fetch<AuthUser>('/api/auth/signup', {
        method: 'POST',
        body: { email, password, fullName }
      })
    } finally {
      loading.value = false
    }
  }

  const logout = async () => {
    loading.value = true
    try {
      await $fetch('/api/auth/logout', { method: 'POST' })
      user.value = null
    } finally {
      loading.value = false
    }
  }

  return { user, loading, loadSession, login, signup, logout }
}
