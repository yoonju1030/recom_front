<template>
  <div class="diary-container">
    <!-- 헤더 -->
    <header class="diary-header">
      <div class="header-content">
        <h1 class="logo">📔 {{ $t('diary.title') }}</h1>
        <div class="header-actions">
          <select v-model="currentLocale" @change="changeLocale" class="language-select">
            <option value="ko">한국어</option>
            <option value="ja">日本語</option>
            <option value="en">English</option>
          </select>
          <button @click="goToLogin" class="back-button">{{ isLoggedIn ? $t('common.login') : $t('common.logout') }}</button>
        </div>
      </div>
    </header>

    <!-- 메인 콘텐츠 -->
    <main class="diary-main">
      <div class="diary-content">
        <!-- 일기 작성 섹션 -->
        <section class="write-section" v-if="!viewMode">
          <div class="section-header">
            <h2>{{ isEditing ? $t('diary.editDiary') : $t('diary.todayDiary') }}</h2>
            <div class="date-display">{{ currentDate }}</div>
          </div>
          
          <div class="write-form">
            <input 
              v-model="newDiary.title" 
              type="text" 
              :placeholder="$t('diary.titlePlaceholder')"
              class="diary-title-input"
              :disabled="isLoading"
            />
            
            <div class="emoji-selector">
              <span 
                v-for="emoji in emojis" 
                :key="emoji"
                @click="!isLoading && (newDiary.mood = emoji)"
                :class="['emoji-option', { selected: newDiary.mood === emoji, disabled: isLoading }]"
              >
                {{ emoji }}
              </span>
            </div>
            
            <textarea 
              v-model="newDiary.content" 
              :placeholder="$t('diary.contentPlaceholder')"
              class="diary-content-input"
              rows="10"
              :disabled="isLoading"
            ></textarea>
            
            <div class="form-actions">
              <button @click="saveDiary" class="save-button" :disabled="isLoading">
                <span v-if="isLoading" class="loading-spinner"></span>
                {{ isLoading ? $t('diary.recommendingSong') : (isEditing ? $t('diary.editComplete') : $t('diary.saveButton')) }}
              </button>
              <button @click="cancelEdit" class="cancel-button" v-if="isEditing && !isLoading">
                {{ $t('common.cancel') }}
              </button>
            </div>
          </div>
        </section>

        <!-- 일기 목록 섹션 -->
        <section class="list-section">
          <div class="section-header">
            <h2>{{ $t('diary.diaryList') }}</h2>
            <div class="view-toggle">
              <button 
                @click="viewMode = false" 
                :class="['toggle-btn', { active: !viewMode }]"
              >
                {{ $t('diary.write') }}
              </button>
              <button 
                @click="viewMode = true" 
                :class="['toggle-btn', { active: viewMode }]"
              >
                {{ $t('diary.list') }}
              </button>
            </div>
          </div>

          <div class="stats-bar">
            <div class="stat-item">
              <span class="stat-label">{{ $t('diary.totalDiaries') }}</span>
              <span class="stat-value">{{ diaries.length }}{{ $t('diary.items') }}</span>
            </div>
            <div class="stat-item">
              <span class="stat-label">{{ $t('diary.thisMonth') }}</span>
              <span class="stat-value">{{ thisMonthCount }}{{ $t('diary.items') }}</span>
            </div>
          </div>

          <div v-if="diaries.length === 0" class="empty-state">
            <div class="empty-icon">📝</div>
            <p>{{ $t('diary.emptyState') }}</p>
            <p class="empty-subtext">{{ $t('diary.emptySubtext') }}</p>
          </div>

          <div v-else class="diary-list">
            <div 
              v-for="diary in sortedDiaries" 
              :key="diary.id"
              class="diary-card"
            >
              <div class="diary-card-header">
                <span class="diary-mood">{{ diary.mood }}</span>
                <span class="diary-date">{{ formatDate(diary.date) }}</span>
              </div>
              <h3 class="diary-card-title">{{ diary.title }}</h3>
              <p class="diary-card-content">{{ truncateContent(diary.content) }}</p>
              
              <!-- 추천 노래 섹션 -->
              <div v-if="diary.recommendedSong" class="recommended-song">
                <div class="song-header">
                  <span class="song-icon">🎵</span>
                  <span class="song-label">{{ $t('diary.recommendedSong') }}</span>
                </div>
                <div class="song-info">
                  <img 
                    :src="diary.recommendedSong.albumCover" 
                    :alt="diary.recommendedSong.album"
                    class="album-cover-small"
                    @error="handleImageError"
                  />
                  <div class="song-details">
                    <div class="song-title">{{ diary.recommendedSong.title }}</div>
                    <div class="song-artist">{{ diary.recommendedSong.artist }}</div>
                  </div>
                </div>
              </div>
              
              <div class="diary-card-actions">
                <button @click="viewDiary(diary)" class="action-btn view-btn">
                  {{ $t('common.view') }}
                </button>
                <button @click="editDiary(diary)" class="action-btn edit-btn">
                  {{ $t('common.edit') }}
                </button>
                <button @click="deleteDiary(diary.id)" class="action-btn delete-btn">
                  {{ $t('common.delete') }}
                </button>
              </div>
            </div>
          </div>
        </section>
      </div>
    </main>

    <!-- 일기 상세보기 모달 -->
    <div v-if="selectedDiary" class="modal-overlay" @click="closeModal">
      <div class="modal-content" @click.stop>
        <div class="modal-header">
          <div class="modal-title-group">
            <span class="modal-mood">{{ selectedDiary.mood }}</span>
            <h2>{{ selectedDiary.title }}</h2>
          </div>
          <button @click="closeModal" class="close-button">✕</button>
        </div>
        <div class="modal-date">{{ formatDate(selectedDiary.date) }}</div>
        <div class="modal-body">
          <p>{{ selectedDiary.content }}</p>
        </div>
        
        <!-- 모달 내 추천 노래 -->
        <div v-if="selectedDiary.recommendedSong" class="modal-song-section">
          <div class="modal-song-header">
            <h3>🎵 {{ $t('diary.songForDiary') }}</h3>
          </div>
          <div class="modal-song-card">
            <img 
              :src="selectedDiary.recommendedSong.albumCover" 
              :alt="selectedDiary.recommendedSong.album"
              class="album-cover-large"
              @error="handleImageError"
            />
            <div class="modal-song-info">
              <div class="modal-song-title">{{ selectedDiary.recommendedSong.title }}</div>
              <div class="modal-song-artist">{{ selectedDiary.recommendedSong.artist }}</div>
              <div class="modal-song-album">{{ selectedDiary.recommendedSong.album }}</div>
              <div class="modal-song-reason">
                <span class="reason-icon">💭</span>
                {{ selectedDiary.recommendedSong.reason }}
              </div>
            </div>
          </div>
        </div>
        
        <div class="modal-actions">
          <button @click="editDiary(selectedDiary)" class="modal-btn edit-btn">
            {{ $t('common.edit') }}
          </button>
          <button @click="deleteDiary(selectedDiary.id)" class="modal-btn delete-btn">
            {{ $t('common.delete') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import { useStore } from "vuex";
import { useI18n } from 'vue-i18n'

const { t, locale } = useI18n()

const router = useRouter()
const store = useStore()

// 언어 선택
const currentLocale = ref(locale.value)

const changeLocale = (event) => {
  const newLocale = event.target.value
  locale.value = newLocale
  currentLocale.value = newLocale
  localStorage.setItem('locale', newLocale)
}

// 데이터
const diaries = ref([])
const newDiary = ref({
  title: '',
  content: '',
  mood: '😊',
  date: new Date().toISOString(),
  recommendedSong: null
})
const selectedDiary = ref(null)
const isEditing = ref(false)
const editingId = ref(null)
const viewMode = ref(false)
const isLoggedIn = ref(false)
const isLoading = ref(false)

const emojis = ['😊', '😢', '😡', '😴', '🥳', '😎', '🤔', '😍', '😅', '🙂']

// 예시 일기 데이터
const exampleDiaries = [
  {
    id: 1,
    title: '첫 출근날',
    content: '오늘 드디어 첫 출근을 했다. 설레기도 하고 긴장도 됐지만, 팀원들이 모두 친절하게 맞이해줘서 너무 좋았다. 점심시간에 팀장님이 맛있는 식당에 데려가주셔서 회사 생활이 기대된다. 앞으로 열심히 해서 좋은 성과를 내고 싶다!',
    mood: '🥳',
    date: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
    recommendedSong: {
      title: 'Good Day',
      artist: 'IU',
      album: 'Real',
      albumCover: 'https://image.bugsm.co.kr/album/images/500/200194/20019427.jpg',
      reason: '새로운 시작을 축하하는 밝고 경쾌한 곡입니다.'
    }
  },
  {
    id: 2,
    title: '비 오는 주말',
    content: '주말인데 비가 와서 집에만 있었다. 창밖을 보며 따뜻한 커피를 마시고 좋아하는 책을 읽으니 마음이 편안해졌다. 가끔은 이렇게 아무것도 하지 않고 쉬는 시간이 필요한 것 같다. 빗소리를 들으며 하루를 보내니 힐링이 되는 기분이다.',
    mood: '😌',
    date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
    recommendedSong: {
      title: 'Rain',
      artist: '태연 (TAEYEON)',
      album: 'Rain',
      albumCover: 'https://image.bugsm.co.kr/album/images/500/201526/20152693.jpg',
      reason: '비 오는 날의 감성을 담은 차분한 발라드입니다.'
    }
  },
  {
    id: 3,
    title: '친구들과의 저녁',
    content: '오랜만에 대학 친구들을 만났다. 다들 바빠서 만나기 힘들었는데 오늘 시간을 내서 모였다. 옛날 얘기도 하고 근황도 나누면서 정말 즐거운 시간을 보냈다. 삼겹살을 먹으며 웃고 떠들다 보니 시간 가는 줄 몰랐다. 좋은 친구들이 있어서 행복하다.',
    mood: '😍',
    date: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
    recommendedSong: {
      title: 'My Best Friend',
      artist: '정승환',
      album: 'My Best Friend',
      albumCover: 'https://image.bugsm.co.kr/album/images/500/201814/20181466.jpg',
      reason: '친구와의 소중한 추억을 떠올리게 하는 따뜻한 곡입니다.'
    }
  },
  {
    id: 4,
    title: '월요병',
    content: '월요일 아침에 일어나기가 너무 힘들었다. 주말이 너무 짧게 느껴진다. 출근해서 업무를 시작했는데 집중이 잘 안 됐다. 커피를 세 잔이나 마셨지만 여전히 피곤하다. 내일은 더 일찍 자야겠다.',
    mood: '😴',
    date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000).toISOString(),
    recommendedSong: {
      title: 'Lazy Song',
      artist: 'Bruno Mars',
      album: 'Doo-Wops & Hooligans',
      albumCover: 'https://image.bugsm.co.kr/album/images/500/143889/14388932.jpg',
      reason: '느긋하게 쉬고 싶은 마음을 담은 경쾌한 팝송입니다.'
    }
  },
  {
    id: 5,
    title: '프로젝트 완료',
    content: '드디어 한 달간 준비했던 프로젝트가 끝났다! 밤을 새워가며 작업했는데 결과물이 정말 만족스럽다. 팀원들도 모두 수고했다고 말해줘서 뿌듯하다. 상사님께서도 칭찬해주셔서 기분이 정말 좋다. 오늘은 치킨에 맥주 한잔해야겠다!',
    mood: '🥳',
    date: new Date(Date.now() - 14 * 24 * 60 * 60 * 1000).toISOString(),
    recommendedSong: {
      title: 'Dynamite',
      artist: 'BTS',
      album: 'Dynamite',
      albumCover: 'https://image.bugsm.co.kr/album/images/500/203755/20375534.jpg',
      reason: '성취감을 축하하는 신나는 곡입니다!'
    }
  }
]

onMounted(() => {
  isLoggedIn.value = store.getters["userStore/getLoginStatus"]
  loadDiariesFromStorage()
  
  // 저장된 언어 설정 불러오기
  const savedLocale = localStorage.getItem('locale')
  if (savedLocale) {
    currentLocale.value = savedLocale
    locale.value = savedLocale
  }
})

// Computed
const currentDate = computed(() => {
  return new Date().toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'long'
  })
})

const sortedDiaries = computed(() => {
  return [...diaries.value].sort((a, b) => new Date(b.date) - new Date(a.date))
})

const thisMonthCount = computed(() => {
  const now = new Date()
  return diaries.value.filter(diary => {
    const diaryDate = new Date(diary.date)
    return diaryDate.getMonth() === now.getMonth() && 
           diaryDate.getFullYear() === now.getFullYear()
  }).length
})

// Methods
const saveDiary = async () => {
  if (!newDiary.value.title.trim() || !newDiary.value.content.trim()) {
    alert(t('diary.titleContentRequired'))
    return
  }

  if (isEditing.value) {
    // 수정
    const index = diaries.value.findIndex(d => d.id === editingId.value)
    if (index !== -1) {
      diaries.value[index] = {
        ...newDiary.value,
        id: editingId.value,
        date: diaries.value[index].date // 원래 날짜 유지
      }
    }
    isEditing.value = false
    editingId.value = null
    alert(t('diary.editSuccess'))
  } else {
    // 새로 작성
    const diary = {
      id: Date.now(),
      ...newDiary.value,
      date: new Date().toISOString(),
      recommendedSong: null
    }
    
    // 로딩 시작
    isLoading.value = true
    
    // 백엔드 API 호출하여 노래 추천 받기
    try {
      // TODO: 실제 백엔드 API 연동
      // const response = await fetch('/api/recommend-song', {
      //   method: 'POST',
      //   headers: { 'Content-Type': 'application/json' },
      //   body: JSON.stringify({
      //     title: diary.title,
      //     content: diary.content,
      //     mood: diary.mood
      //   })
      // })
      // const recommendedSong = await response.json()
      // diary.recommendedSong = recommendedSong
      
      // 임시: 랜덤으로 노래 추천 (백엔드 연동 전까지)
      // 실제 API 호출을 시뮬레이션하기 위해 2초 대기
      await new Promise(resolve => setTimeout(resolve, 2000))
      
      const mockSongs = [
        {
          title: 'Spring Day',
          artist: 'BTS',
          album: 'You Never Walk Alone',
          albumCover: 'https://image.bugsm.co.kr/album/images/500/201308/20130815.jpg',
          reason: '감성적이고 따뜻한 느낌의 곡입니다.'
        },
        {
          title: 'Love poem',
          artist: 'IU',
          album: 'Love poem',
          albumCover: 'https://image.bugsm.co.kr/album/images/500/203318/20331822.jpg',
          reason: '당신의 감정을 표현하기 좋은 곡입니다.'
        },
        {
          title: 'Celebrity',
          artist: 'IU',
          album: 'Celebrity',
          albumCover: 'https://image.bugsm.co.kr/album/images/500/204239/20423948.jpg',
          reason: '긍정적이고 밝은 에너지를 주는 곡입니다.'
        }
      ]
      diary.recommendedSong = mockSongs[Math.floor(Math.random() * mockSongs.length)]
      
      diaries.value.push(diary)
      alert(t('diary.saveSuccessWithSong'))
    } catch (error) {
      console.error('노래 추천 실패:', error)
      diaries.value.push(diary)
      alert(t('diary.saveSuccess'))
    } finally {
      // 로딩 종료
      isLoading.value = false
    }
  }

  // 로컬 스토리지에 저장
  saveDiariesToStorage()

  // 폼 초기화
  newDiary.value = {
    title: '',
    content: '',
    mood: '😊',
    date: new Date().toISOString(),
    recommendedSong: null
  }
}

const editDiary = (diary) => {
  newDiary.value = {
    title: diary.title,
    content: diary.content,
    mood: diary.mood,
    date: diary.date
  }
  isEditing.value = true
  editingId.value = diary.id
  viewMode.value = false
  selectedDiary.value = null

  // 작성 섹션으로 스크롤
  window.scrollTo({ top: 0, behavior: 'smooth' })
}

const cancelEdit = () => {
  isEditing.value = false
  editingId.value = null
  newDiary.value = {
    title: '',
    content: '',
    mood: '😊',
    date: new Date().toISOString()
  }
}

const deleteDiary = (id) => {
  if (confirm(t('diary.deleteConfirm'))) {
    diaries.value = diaries.value.filter(d => d.id !== id)
    saveDiariesToStorage()
    selectedDiary.value = null
    alert(t('diary.deleteSuccess'))
  }
}

const viewDiary = (diary) => {
  selectedDiary.value = diary
}

const closeModal = () => {
  selectedDiary.value = null
}

const formatDate = (dateString) => {
  return new Date(dateString).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    weekday: 'short'
  })
}

const truncateContent = (content) => {
  return content.length > 100 ? content.substring(0, 100) + '...' : content
}

const saveDiariesToStorage = () => {
  localStorage.setItem('diaries', JSON.stringify(diaries.value))
}

const loadDiariesFromStorage = () => {
  const stored = localStorage.getItem('diaries')
  if (stored) {
    diaries.value = JSON.parse(stored)
  } else {
    // 저장된 일기가 없으면 예시 데이터 로드
    diaries.value = [...exampleDiaries]
    saveDiariesToStorage()
  }
}

const handleImageError = (event) => {
  // 이미지 로딩 실패 시 기본 이미지 표시
  event.target.src = 'https://via.placeholder.com/200x200?text=Album'
}

const goToLogin = () => {
  if (isLoggedIn.value) {
    router.push('/dashboard')
  } else {
    router.push('/login')
  }
}

</script>

<style scoped>
.diary-container {
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
}

.diary-header {
  background: rgba(255, 255, 255, 0.1);
  backdrop-filter: blur(10px);
  color: white;
  padding: 1rem 0;
  box-shadow: 0 2px 20px rgba(0, 0, 0, 0.1);
}

.header-content {
  max-width: 1200px;
  margin: 0 auto;
  padding: 0 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.logo {
  font-size: 1.5rem;
  font-weight: bold;
  margin: 0;
}

.header-actions {
  display: flex;
  gap: 1rem;
  align-items: center;
}

.language-select {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.9rem;
  outline: none;
}

.language-select:hover {
  background: rgba(255, 255, 255, 0.3);
}

.language-select option {
  background: #667eea;
  color: white;
}

.back-button {
  background: rgba(255, 255, 255, 0.2);
  border: 1px solid rgba(255, 255, 255, 0.3);
  color: white;
  padding: 0.5rem 1rem;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.3s ease;
  font-size: 0.9rem;
}

.back-button:hover {
  background: rgba(255, 255, 255, 0.3);
  transform: translateX(-3px);
}

.diary-main {
  max-width: 1200px;
  margin: 0 auto;
  padding: 2rem;
}

.diary-content {
  display: flex;
  flex-direction: column;
  gap: 2rem;
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.section-header h2 {
  color: white;
  margin: 0;
  font-size: 1.5rem;
}

.date-display {
  color: rgba(255, 255, 255, 0.9);
  font-size: 0.9rem;
  background: rgba(255, 255, 255, 0.1);
  padding: 0.5rem 1rem;
  border-radius: 20px;
}

.write-section {
  background: white;
  padding: 2rem;
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.write-form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.diary-title-input {
  width: 100%;
  padding: 1rem;
  border: 2px solid #e9ecef;
  border-radius: 10px;
  font-size: 1.2rem;
  transition: border-color 0.3s ease;
}

.diary-title-input:focus {
  outline: none;
  border-color: #667eea;
}

.diary-title-input:disabled {
  background-color: #f8f9fa;
  cursor: not-allowed;
  opacity: 0.7;
}

.emoji-selector {
  display: flex;
  gap: 0.5rem;
  flex-wrap: wrap;
}

.emoji-option {
  font-size: 1.8rem;
  cursor: pointer;
  padding: 0.5rem;
  border-radius: 10px;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.emoji-option:hover {
  background: #f8f9fa;
  transform: scale(1.1);
}

.emoji-option.selected {
  background: #667eea;
  border-color: #667eea;
  transform: scale(1.2);
}

.emoji-option.disabled {
  opacity: 0.5;
  cursor: not-allowed;
  pointer-events: none;
}

.diary-content-input {
  width: 100%;
  padding: 1rem;
  border: 2px solid #e9ecef;
  border-radius: 10px;
  font-size: 1rem;
  font-family: inherit;
  resize: vertical;
  line-height: 1.6;
  transition: border-color 0.3s ease;
}

.diary-content-input:focus {
  outline: none;
  border-color: #667eea;
}

.diary-content-input:disabled {
  background-color: #f8f9fa;
  cursor: not-allowed;
  opacity: 0.7;
}

.form-actions {
  display: flex;
  gap: 1rem;
}

.save-button, .cancel-button {
  padding: 0.8rem 2rem;
  border-radius: 10px;
  border: none;
  cursor: pointer;
  font-size: 1rem;
  font-weight: 600;
  transition: all 0.3s ease;
}

.save-button {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
  flex: 1;
  position: relative;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
}

.save-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow: 0 5px 20px rgba(102, 126, 234, 0.4);
}

.save-button:disabled {
  opacity: 0.7;
  cursor: not-allowed;
  transform: none;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top: 2px solid white;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

.cancel-button {
  background: #e9ecef;
  color: #666;
}

.cancel-button:hover {
  background: #dee2e6;
}

.list-section {
  background: white;
  padding: 2rem;
  border-radius: 16px;
  box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
}

.view-toggle {
  display: flex;
  gap: 0.5rem;
  background: #f8f9fa;
  padding: 0.3rem;
  border-radius: 10px;
}

.toggle-btn {
  padding: 0.5rem 1rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  background: transparent;
  color: #666;
  font-weight: 500;
  transition: all 0.3s ease;
}

.toggle-btn.active {
  background: white;
  color: #667eea;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
}

.stats-bar {
  display: flex;
  gap: 2rem;
  padding: 1rem;
  background: #f8f9fa;
  border-radius: 10px;
  margin-bottom: 1.5rem;
}

.stat-item {
  display: flex;
  flex-direction: column;
}

.stat-label {
  font-size: 0.8rem;
  color: #666;
  margin-bottom: 0.3rem;
}

.stat-value {
  font-size: 1.3rem;
  font-weight: bold;
  color: #667eea;
}

.empty-state {
  text-align: center;
  padding: 3rem 0;
}

.empty-icon {
  font-size: 4rem;
  margin-bottom: 1rem;
}

.empty-state p {
  color: #666;
  margin: 0.5rem 0;
}

.empty-subtext {
  color: #999;
  font-size: 0.9rem;
}

.diary-list {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 1.5rem;
}

.diary-card {
  background: #f8f9fa;
  padding: 1.5rem;
  border-radius: 12px;
  transition: all 0.3s ease;
  border: 2px solid transparent;
}

.diary-card:hover {
  transform: translateY(-5px);
  box-shadow: 0 10px 30px rgba(0, 0, 0, 0.1);
  border-color: #667eea;
}

.diary-card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1rem;
}

.diary-mood {
  font-size: 2rem;
}

.diary-date {
  font-size: 0.8rem;
  color: #666;
}

.diary-card-title {
  color: #333;
  margin: 0 0 0.5rem 0;
  font-size: 1.2rem;
}

.diary-card-content {
  color: #666;
  line-height: 1.6;
  margin-bottom: 1rem;
  min-height: 60px;
}

/* 추천 노래 스타일 */
.recommended-song {
  background: linear-gradient(135deg, #667eea15 0%, #764ba215 100%);
  padding: 1rem;
  border-radius: 10px;
  margin-bottom: 1rem;
  border: 1px solid #667eea30;
}

.song-header {
  display: flex;
  align-items: center;
  gap: 0.5rem;
  margin-bottom: 0.8rem;
}

.song-icon {
  font-size: 1.2rem;
}

.song-label {
  font-size: 0.85rem;
  color: #667eea;
  font-weight: 600;
}

.song-info {
  display: flex;
  gap: 0.8rem;
  align-items: center;
}

.album-cover-small {
  width: 50px;
  height: 50px;
  border-radius: 8px;
  object-fit: cover;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
}

.song-details {
  flex: 1;
}

.song-title {
  font-size: 0.9rem;
  font-weight: 600;
  color: #333;
  margin-bottom: 0.2rem;
}

.song-artist {
  font-size: 0.8rem;
  color: #666;
}

.diary-card-actions {
  display: flex;
  gap: 0.5rem;
}

.action-btn {
  padding: 0.4rem 0.8rem;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  font-size: 0.85rem;
  transition: all 0.3s ease;
}

.view-btn {
  background: #667eea;
  color: white;
}

.view-btn:hover {
  background: #5568d3;
}

.edit-btn {
  background: #28a745;
  color: white;
}

.edit-btn:hover {
  background: #218838;
}

.delete-btn {
  background: #dc3545;
  color: white;
}

.delete-btn:hover {
  background: #c82333;
}

/* 모달 스타일 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.7);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 2rem;
}

.modal-content {
  background: white;
  border-radius: 16px;
  max-width: 700px;
  width: 100%;
  max-height: 80vh;
  overflow-y: auto;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 2rem 2rem 1rem 2rem;
  border-bottom: 2px solid #f8f9fa;
}

.modal-title-group {
  display: flex;
  align-items: center;
  gap: 1rem;
}

.modal-mood {
  font-size: 2.5rem;
}

.modal-header h2 {
  margin: 0;
  color: #333;
  font-size: 1.5rem;
}

.close-button {
  background: none;
  border: none;
  font-size: 1.5rem;
  cursor: pointer;
  color: #666;
  padding: 0;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  transition: all 0.3s ease;
}

.close-button:hover {
  background: #f8f9fa;
  color: #333;
}

.modal-date {
  padding: 0 2rem;
  color: #666;
  font-size: 0.9rem;
}

.modal-body {
  padding: 2rem;
}

.modal-body p {
  line-height: 1.8;
  color: #333;
  white-space: pre-wrap;
}

.modal-actions {
  padding: 1rem 2rem 2rem 2rem;
  display: flex;
  gap: 1rem;
  border-top: 2px solid #f8f9fa;
}

.modal-btn {
  padding: 0.7rem 1.5rem;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.95rem;
  font-weight: 600;
  transition: all 0.3s ease;
  flex: 1;
}

.modal-btn.edit-btn {
  background: #28a745;
  color: white;
}

.modal-btn.edit-btn:hover {
  background: #218838;
  transform: translateY(-2px);
}

.modal-btn.delete-btn {
  background: #dc3545;
  color: white;
}

.modal-btn.delete-btn:hover {
  background: #c82333;
  transform: translateY(-2px);
}

/* 모달 내 노래 섹션 스타일 */
.modal-song-section {
  padding: 1.5rem 2rem;
  background: linear-gradient(135deg, #667eea08 0%, #764ba208 100%);
  border-top: 2px solid #f8f9fa;
  border-bottom: 2px solid #f8f9fa;
}

.modal-song-header h3 {
  margin: 0 0 1rem 0;
  color: #667eea;
  font-size: 1.1rem;
}

.modal-song-card {
  display: flex;
  gap: 1.5rem;
  background: white;
  padding: 1.5rem;
  border-radius: 12px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.08);
}

.album-cover-large {
  width: 120px;
  height: 120px;
  border-radius: 12px;
  object-fit: cover;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.2);
}

.modal-song-info {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
}

.modal-song-title {
  font-size: 1.3rem;
  font-weight: bold;
  color: #333;
}

.modal-song-artist {
  font-size: 1rem;
  color: #667eea;
  font-weight: 500;
}

.modal-song-album {
  font-size: 0.9rem;
  color: #999;
}

.modal-song-reason {
  margin-top: 0.5rem;
  padding: 0.8rem;
  background: #f8f9fa;
  border-radius: 8px;
  font-size: 0.9rem;
  color: #666;
  line-height: 1.5;
  border-left: 3px solid #667eea;
}

.reason-icon {
  margin-right: 0.3rem;
}

/* 반응형 */
@media (max-width: 768px) {
  .header-content {
    flex-direction: column;
    gap: 1rem;
  }

  .diary-main {
    padding: 1rem;
  }

  .section-header {
    flex-direction: column;
    gap: 1rem;
    align-items: flex-start;
  }

  .diary-list {
    grid-template-columns: 1fr;
  }

  .modal-overlay {
    padding: 1rem;
  }

  .stats-bar {
    flex-direction: column;
    gap: 1rem;
  }

  .modal-song-card {
    flex-direction: column;
    text-align: center;
    align-items: center;
  }

  .album-cover-large {
    width: 100px;
    height: 100px;
  }

  .modal-song-section {
    padding: 1rem;
  }
}
</style>

