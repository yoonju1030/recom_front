<template>
  <div class="login-container">
    <div class="login-card">
      <div class="login-header">
        <h1>{{ $t('login.title') }}</h1>
        <p>{{ $t('login.subtitle') }}</p>
      </div>
      
      <form @submit.prevent="handleLogin" class="login-form">
        <div class="form-group">
          <label for="email">{{ $t('common.email') }}</label>
          <input
            id="email"
            v-model="email"
            type="email"
            :placeholder="$t('login.emailPlaceholder')"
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
            :placeholder="$t('login.passwordPlaceholder')"
            required
            class="form-input"
          />
        </div>
        
        <div class="form-options">
          <!-- <label class="checkbox-label">
            <input type="checkbox" v-model="rememberMe" />
            <span>{{ $t('login.rememberMe') }}</span>
          </label> -->
          <a href="#" class="forgot-password">{{ $t('login.forgotPassword') }}</a>
        </div>
        
        <button type="submit" class="login-button" :disabled="isLoading">
          {{ isLoading ? $t('login.loggingIn') : $t('login.loginButton') }}
        </button>
      </form>
      
      <div class="login-footer">
        <p>{{ $t('login.noAccount') }} <a href="#" @click.prevent="goToSignup">{{ $t('login.goToSignup') }}</a></p>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { login } from '../api/user'
import { useStore } from "vuex";
import { useI18n } from 'vue-i18n'


const router = useRouter()
const store = useStore()

// 반응형 데이터
const email = ref('')
const password = ref('')
// const rememberMe = ref(false)
const isLoading = ref(false)

// 메서드
const handleLogin = async () => {
  const { t } = useI18n()
  
  if (!email.value || !password.value) {
    alert(t('login.emailRequired'))
    return
  }
  
  isLoading.value = true
  
  try {
    // 여기에 실제 로그인 로직을 구현하세요
    // 예: API 호출, Pinia store dispatch 등

    const params = {
      email: email.value,
      password: password.value,
      // rememberMe: rememberMe.value
    }
    const res = await login(params)
    console.log(res)
    // 로그인 성공 시 대시보드로 이동
    // 사용자 정보를 로컬 스토리지에 저장
    if (res.result) {
      store.commit("userStore/setStatus", {login: true, email: email.value})
      store.commit("userStore/setToken", {access: res.accessToken, refresh: res.refreshToken})
      router.push('/dashboard')
    }
  
  } catch (error) {
    console.error('로그인 실패:', error)
    alert(t('login.loginFailed'))
  } finally {
    isLoading.value = false
  }
}

const goToSignup = () => {
  // 회원가입 페이지로 이동
  router.push('/signup')
}

</script>

<style scoped>
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  padding: 20px;
}

.login-card {
  background: white;
  border-radius: 12px;
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  padding: 40px;
  width: 100%;
  max-width: 400px;
}

.login-header {
  text-align: center;
  margin-bottom: 30px;
}

.login-header h1 {
  color: #333;
  margin-bottom: 8px;
  font-size: 28px;
  font-weight: 600;
}

.login-header p {
  color: #666;
  margin: 0;
  font-size: 14px;
}

.login-form {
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

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
}

.checkbox-label {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: #666;
  cursor: pointer;
}

.checkbox-label input[type="checkbox"] {
  width: 16px;
  height: 16px;
  accent-color: #667eea;
}

.forgot-password {
  color: #667eea;
  text-decoration: none;
  font-size: 14px;
}

.forgot-password:hover {
  text-decoration: underline;
}

.login-button {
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

.login-button:hover:not(:disabled) {
  opacity: 0.9;
}

.login-button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.login-footer {
  text-align: center;
  margin-top: 20px;
  padding-top: 20px;
  border-top: 1px solid #e1e5e9;
}

.login-footer p {
  margin: 0;
  color: #666;
  font-size: 14px;
}

.login-footer a {
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
}

.login-footer a:hover {
  text-decoration: underline;
}

@media (max-width: 480px) {
  .login-card {
    padding: 30px 20px;
  }
  
  .login-header h1 {
    font-size: 24px;
  }
}
</style>
