<template>
  <div class="signup-container">
    <div class="signup-card">
      <div class="signup-header">
        <h1>{{ $t('signup.title') }}</h1>
        <p>{{ $t('signup.subtitle') }}</p>
      </div>
      <form @submit.prevent="handleSignup" class="signup-form">
        <div class="form-group">
          <label for="name">{{ $t('common.name') }}</label>
          <input
            id="name"
            v-model="name"
            type="text"
            :placeholder="$t('signup.namePlaceholder')"
            required
            class="form-input"
          />
        </div>
        <div class="form-group">
          <label for="email">{{ $t('common.email') }}</label>
          <input
            id="email"
            v-model="email"
            type="email"
            :placeholder="$t('signup.emailPlaceholder')"
            required
            class="form-input"
          />
        </div>
        <div class="form-group">
          <label for="password">{{ $t('common.password') }}</label>
          <input
            id="password"
            v-model="password"
            type="password"
            :placeholder="$t('signup.passwordPlaceholder')"
            required
            class="form-input"
          />
        </div>
        <div class="form-group">
          <label for="passwordConfirm">{{ $t('common.passwordConfirm') }}</label>
          <input
            id="passwordConfirm"
            v-model="passwordConfirm"
            type="password"
            :placeholder="$t('signup.passwordConfirmPlaceholder')"
            required
            class="form-input"
          />
        </div>
        <button type="submit" class="signup-button" :disabled="isLoading">
          {{ isLoading ? $t('signup.signingUp') : $t('signup.signupButton') }}
        </button>
      </form>
      <div class="signup-footer">
        <p>{{ $t('signup.hasAccount') }} <a href="#" @click.prevent="goToLogin">{{ $t('signup.goToLogin') }}</a></p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { signup } from '../api/user'
import { useI18n } from 'vue-i18n'

const { t } = useI18n()

const router = useRouter()

// 반응형 데이터
const name = ref('')
const email = ref('')
const password = ref('')
const passwordConfirm = ref('')
const isLoading = ref(false)

// 메서드
const handleSignup = async () => {
  if (!name.value || !email.value || !password.value || !passwordConfirm.value) {
    alert(t('signup.allFieldsRequired'))
    return
  }
  if (password.value !== passwordConfirm.value) {
    alert(t('signup.passwordMismatch'))
    return
  }
  isLoading.value = true
  try {
    // 실제 회원가입 로직 구현 (API 호출 등)
    const params = {      
      email: email.value,
      password: password.value,
      name: name.value
    }
    const response = await signup(params)
    console.log(response)

    // 회원가입 성공 시 로그인 페이지로 이동
    alert(t('signup.signupSuccess'))
    router.push('/login')
  } catch (error) {
    console.error('회원가입 실패:', error)
    alert(t('signup.signupFailed'))
  } finally {
    isLoading.value = false
  }
}

const goToLogin = () => {
  router.push('/login')
}
</script>

<style scoped>
.signup-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}
.signup-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 400px;
}
.signup-header {
  text-align: center;
  margin-bottom: 30px;
}
.signup-header h1 {
  color: #333;
  margin-bottom: 8px;
  font-size: 28px;
  font-weight: 600;
}
.signup-header p {
  color: #666;
  margin: 0;
  font-size: 14px;
}
.signup-form {
  margin-bottom: 20px;
}
.form-group {
  margin-bottom: 20px;
}
.form-group label {
  display: block;
  margin-bottom: 6px;
  color: #333;
  font-weight: 500;
  font-size: 14px;
}
.form-input {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid #e1e5e9;
  border-radius: 8px;
  font-size: 16px;
  transition: border-color 0.3s ease;
  box-sizing: border-box;
}
.form-input:focus {
  outline: none;
  border-color: #667eea;
}
.form-input::placeholder {
  color: #999;
}
.signup-button {
  width: 100%;
  padding: 14px;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  border: none;
  border-radius: 8px;
  font-size: 16px;
  font-weight: 600;
  cursor: pointer;
  transition: opacity 0.3s ease;
}
.signup-button:hover:not(:disabled) {
  opacity: 0.9;
}
.signup-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}
.signup-footer {
  text-align: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e1e5e9;
}
.signup-footer p {
  margin: 0;
  color: #666;
  font-size: 14px;
}
.signup-footer a {
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
}
.signup-footer a:hover {
  text-decoration: underline;
}
@media (max-width: 480px) {
  .signup-card {
    padding: 30px 20px;
  }
  .signup-header h1 {
    font-size: 24px;
  }
}
</style> 