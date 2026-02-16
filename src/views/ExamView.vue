<script setup>
import { ref, computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { courses } from '../data/courses'
import { useCourseStore } from '../stores/course'

const route = useRoute()
const router = useRouter()
const courseStore = useCourseStore()

const course = computed(() => courses.find(c => c.id === route.params.id))
const examWords = ref([])
const currentIndex = ref(0)
const userInput = ref('')
const showResult = ref(false)
const wrongAnswers = ref([])
const isCorrect = ref(null)

function shuffleArray(array) {
  const newArray = [...array]
  for (let i = newArray.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newArray[i], newArray[j]] = [newArray[j], newArray[i]]
  }
  return newArray
}

function initExam() {
  examWords.value = shuffleArray(course.value.words).slice(0, Math.min(5, course.value.words.length))
  wrongAnswers.value = []
  showResult.value = false
}
initExam()

const currentWord = computed(() => examWords.value[currentIndex.value])

const progress = computed(() => {
  return ((currentIndex.value + 1) / examWords.value.length) * 100
})

const score = computed(() => {
  return examWords.value.length - wrongAnswers.value.length
})

function speakPinyin() {
  if (currentWord.value) {
    const utterance = new SpeechSynthesisUtterance(currentWord.value.pinyin)
    utterance.lang = 'zh-CN'
    utterance.rate = 0.7
    speechSynthesis.speak(utterance)
  }
}

function checkAnswer() {
  if (!userInput.value.trim() || !currentWord.value) return

  const isCorrectAnswer = userInput.value.trim() === currentWord.value.char
  isCorrect.value = isCorrectAnswer

  if (!isCorrectAnswer) {
    wrongAnswers.value.push({
      word: currentWord.value,
      userAnswer: userInput.value
    })
    courseStore.addWrongWord(currentWord.value)
  }

  document.querySelector('.input')?.classList.add(isCorrectAnswer ? 'correct' : 'wrong', isCorrectAnswer ? 'bounce' : 'shake')

  setTimeout(() => {
    document.querySelector('.input')?.classList.remove('correct', 'wrong', 'bounce', 'shake')
    nextQuestion()
  }, 1200)
}

function nextQuestion() {
  userInput.value = ''
  isCorrect.value = null

  if (currentIndex.value < examWords.value.length - 1) {
    currentIndex.value++
    speakPinyin()
  } else {
    showResult.value = true
    courseStore.saveExamScore(course.value.id, score.value, examWords.value.length)
  }
}

function retryExam() {
  currentIndex.value = 0
  userInput.value = ''
  initExam()
}

function goHome() {
  router.push('/')
}
</script>

<template>
  <div class="container" v-if="course && examWords.length">
    <div class="page-title">
      <h1>{{ course.title }} - 考试</h1>
      <p>根据拼音写出汉字</p>
    </div>

    <div v-if="!showResult">
      <div class="stats-bar">
        <div class="stat-item">
          <div class="stat-value">{{ currentIndex + 1 }}/{{ examWords.length }}</div>
          <div class="stat-label">题目进度</div>
        </div>
      </div>

      <div class="progress-bar" style="margin-bottom: 24px;">
        <div class="progress-fill" :style="{ width: progress + '%' }"></div>
      </div>

      <div class="card">
        <div class="word-display">
          <div class="char-display" style="font-size: 3rem;">
            {{ currentWord.pinyin }}
          </div>
          
          <div class="char-meaning" style="margin-bottom: 24px;">
            {{ currentWord.meaning }}
          </div>

          <input
            v-model="userInput"
            class="input"
            placeholder="输入汉字..."
            @keyup.enter="checkAnswer"
            autofocus
          />

          <div style="display: flex; gap: 12px; justify-content: center; margin-top: 20px;">
            <button class="sound-btn" @click="speakPinyin" title="播放拼音">🔊</button>
            <button class="btn btn-primary" @click="checkAnswer">
              确认
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="card" style="max-width: 600px; margin: 0 auto;">
      <div style="text-align: center; margin-bottom: 24px;">
        <h2 style="font-size: 1.75rem; margin-bottom: 8px;">考试完成</h2>
        <p style="color: var(--text-secondary);">
          你答对了 {{ score }} / {{ examWords.length }} 题
        </p>
      </div>

      <div class="score-circle" :style="{
        background: score >= examWords.length * 0.6 
          ? 'linear-gradient(135deg, var(--success), #10b981)' 
          : 'linear-gradient(135deg, var(--danger), #ef4444)'
      }">
        <span class="score-value">{{ Math.round((score / examWords.value.length) * 100) }}%</span>
        <span class="score-label">正确率</span>
      </div>

      <div v-if="wrongAnswers.length > 0" style="margin-top: 24px; margin-bottom: 24px;">
        <h3 style="margin-bottom: 16px; color: var(--danger);">需要复习的汉字</h3>
        <div
          v-for="item in wrongAnswers"
          :key="item.word.id"
          class="wrong-word-item"
        >
          <div class="wrong-word-info">
            <div class="wrong-word-english" style="font-size: 1.5rem;">{{ item.word.char }}</div>
            <div class="wrong-word-chinese">{{ item.word.pinyin }} · {{ item.word.meaning }}</div>
            <div class="wrong-word-chinese" style="color: var(--danger);">
              你的答案: {{ item.userAnswer }}
            </div>
          </div>
        </div>
      </div>

      <div style="display: flex; gap: 12px; justify-content: center;">
        <button class="btn btn-secondary" @click="goHome">返回首页</button>
        <button class="btn btn-primary" @click="retryExam">重新考试</button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.char-display {
  font-size: 5rem;
  font-weight: 700;
  color: var(--primary);
  margin-bottom: 12px;
  font-family: 'KaiTi', 'STKaiti', serif;
}

.char-meaning {
  font-size: 1.25rem;
  color: var(--text-secondary);
}
</style>