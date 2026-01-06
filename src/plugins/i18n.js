import { createI18n } from 'vue-i18n'
import ko from '../locales/ko'
import ja from '../locales/ja'
import en from '../locales/en'

// 브라우저 언어 설정 또는 저장된 언어 설정 가져오기
const getDefaultLocale = () => {
  const savedLocale = localStorage.getItem('locale')
  if (savedLocale) {
    return savedLocale
  }
  // 브라우저 언어 설정 확인
  const browserLang = navigator.language || navigator.userLanguage
  if (browserLang.startsWith('ja')) {
    return 'ja'
  }
  if (browserLang.startsWith('ko')) {
    return 'ko'
  }
  if (browserLang.startsWith('en')) {
    return 'en'
  }
  // 기본값은 한국어
  return 'ko'
}

const i18n = createI18n({
  locale: getDefaultLocale(),
  fallbackLocale: 'ko',
  messages: {
    ko,
    ja,
    en
  },
  legacy: false, // Composition API 사용
  globalInjection: true // 전역 $t 사용 가능
})

export default i18n

