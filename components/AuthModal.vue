<template>
  <div v-if="isOpen" class="modal-backdrop" @click.self="$emit('close')">
    <dialog open class="mid auth-modal">
      <button class="close-btn" @click="$emit('close')">✕</button>
      
      <div v-if="!user">
        <h2>{{ isLogin ? 'Sign In' : 'Create Account' }}</h2>
        <form @submit.prevent="handleAuth">
          <div class="form-group">
            <input
              v-model="email"
              class="field"
              type="email"
              placeholder="Email"
              required
            />
          </div>
          <div class="form-group">
            <input
              v-model="password"
              class="field"
              type="password"
              placeholder="Password"
              required
            />
          </div>
          <div v-if="!isLogin" class="form-group">
            <input
              v-model="fullName"
              class="field"
              type="text"
              placeholder="Full Name"
              required
            />
          </div>
          
          <p v-if="error" class="error-msg">{{ error }}</p>
          
          <button type="submit" class="btn" :disabled="loading">
            {{ loading ? 'Processing...' : (isLogin ? 'Sign In' : 'Sign Up') }}
          </button>
        </form>
        
        <p class="toggle-auth">
          {{ isLogin ? "Don't have an account?" : "Already have an account?" }}
          <button class="ghost-link" @click="isLogin = !isLogin">
            {{ isLogin ? 'Sign Up' : 'Sign In' }}
          </button>
        </p>
      </div>
      
      <div v-else>
        <h2>Welcome, {{ user.fullName || user.email }}</h2>
        <p>You are signed in.</p>
        <button class="btn ghost" @click="signOut">Sign Out</button>
      </div>
    </dialog>
  </div>
</template>

<script setup lang="ts">
defineProps<{
  isOpen: boolean
}>()

const emit = defineEmits(['close', 'auth-success'])

const { user, login, signup, logout, loading } = useAuth()

const isLogin = ref(true)
const email = ref('')
const password = ref('')
const fullName = ref('')
const error = ref('')

const handleAuth = async () => {
  error.value = ''

  try {
    if (isLogin.value) {
      await login(email.value, password.value)
    } else {
      await signup(email.value, password.value, fullName.value)
    }
    emit('auth-success')
    emit('close')
  } catch (err) {
    error.value = err instanceof Error ? err.message : 'An error occurred.'
  }
}

const signOut = async () => {
  await logout()
  emit('auth-success')
  emit('close')
}
</script>

<style scoped>
.modal-backdrop {
  position: fixed;
  inset: 0;
  background: rgba(59, 19, 38, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 100;
}

.auth-modal {
  background: var(--bg);
  padding: 40px;
  max-width: 400px;
  width: 90%;
  position: relative;
}

.close-btn {
  position: absolute;
  top: 15px;
  right: 15px;
  font-size: 20px;
}

.form-group {
  margin-bottom: 15px;
}

.field {
  width: 100%;
}

.btn {
  width: 100%;
  margin-top: 10px;
}

.toggle-auth {
  margin-top: 20px;
  text-align: center;
  font-size: 14px;
}

.ghost-link {
  color: var(--rose);
  text-decoration: underline;
  background: none;
  border: none;
  padding: 0;
  cursor: pointer;
}

.error-msg {
  color: #e8156a;
  font-size: 14px;
  margin-bottom: 10px;
}
</style>
