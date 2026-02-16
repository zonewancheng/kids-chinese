<script setup>
import { ref, computed, onMounted, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { courses } from '../data/courses'
import { useCourseStore } from '../stores/course'

const route = useRoute()
const router = useRouter()
const courseStore = useCourseStore()

const course = computed(() => courses.find(c => c.id === route.params.id))
const currentCourseIndex = computed(() => courses.findIndex(c => c.id === route.params.id))
const nextCourse = computed(() => {
  const nextIndex = currentCourseIndex.value + 1
  return nextIndex < courses.length ? courses[nextIndex] : null
})
const currentWordIndex = ref(0)
const userInput = ref('')
const showMeaning = ref(false)
const isCorrect = ref(null)
const correctCount = ref(0)
const wrongCount = ref(0)
const isCompleted = ref(false)

const currentWord = computed(() => {
  if (!course.value) return null
  return course.value.words[currentWordIndex.value]
})

const progress = computed(() => {
  if (!course.value) return 0
  return ((currentWordIndex.value + 1) / course.value.words.length) * 100
})

function speakPinyin() {
  if (currentWord.value) {
    const utterance = new SpeechSynthesisUtterance(currentWord.value.pinyin)
    utterance.lang = 'zh-CN'
    utterance.rate = 0.7
    speechSynthesis.speak(utterance)
  }
}

function speakMeaning() {
  if (currentWord.value) {
    const utterance = new SpeechSynthesisUtterance(currentWord.value.meaning)
    utterance.lang = 'en-US'
    utterance.rate = 0.8
    speechSynthesis.speak(utterance)
  }
}

function speakChar() {
  if (currentWord.value) {
    const utterance = new SpeechSynthesisUtterance(currentWord.value.char)
    utterance.lang = 'zh-CN'
    utterance.rate = 0.6
    speechSynthesis.speak(utterance)
  }
}

function checkAnswer() {
  if (!userInput.value.trim() || !currentWord.value) return

  const isCorrectAnswer = userInput.value.trim() === currentWord.value.char
  isCorrect.value = isCorrectAnswer

  if (isCorrectAnswer) {
    correctCount.value++
    document.querySelector('.input')?.classList.add('correct', 'bounce')
  } else {
    wrongCount.value++
    courseStore.addWrongWord(currentWord.value)
    document.querySelector('.input')?.classList.add('wrong', 'shake')
  }

  setTimeout(() => {
    document.querySelector('.input')?.classList.remove('correct', 'wrong', 'bounce', 'shake')
    nextWord()
  }, 1200)
}

function nextWord() {
  userInput.value = ''
  showMeaning.value = false
  isCorrect.value = null

  if (currentWordIndex.value < course.value.words.length - 1) {
    currentWordIndex.value++
  } else {
    isCompleted.value = true
    completeLesson()
  }
}

function completeLesson() {
  courseStore.completeLesson(course.value.id)
  const nextCourseIndex = courses.findIndex(c => c.id === course.value.id) + 1
  if (nextCourseIndex < courses.length) {
    courseStore.unlockLesson(courses[nextCourseIndex].id)
  }
}

function goToExam() {
  router.push(`/lesson/${route.params.id}/exam`)
}

function goHome() {
  router.push('/')
}

function goToNextLesson() {
  if (nextCourse.value) {
    router.push(`/lesson/${nextCourse.value.id}`)
  }
}

onMounted(() => {
  speakChar()
})
</script>

<template>
  <div class="container" v-if="course">
    <div v-if="!isCompleted">
      <div class="stats-bar">
        <div class="stat-item">
          <div class="stat-value">{{ currentWordIndex + 1 }}/{{ course.words.length }}</div>
          <div class="stat-label">当前进度</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ correctCount }}</div>
          <div class="stat-label">正确</div>
        </div>
        <div class="stat-item">
          <div class="stat-value">{{ wrongCount }}</div>
          <div class="stat-label">错误</div>
        </div>
      </div>

      <div class="progress-bar" style="margin-bottom: 24px;">
        <div class="progress-fill" :style="{ width: progress + '%' }"></div>
      </div>

      <div class="card">
        <div class="word-display">
          <div class="char-display" :class="{ 'bounce': isCorrect }">
            {{ currentWord.char }}
          </div>

          <div class="char-pinyin" v-if="showMeaning || isCorrect">
            {{ currentWord.pinyin }}
          </div>
          
          <div class="char-meaning" v-if="showMeaning || isCorrect">
            {{ currentWord.meaning }}
          </div>

          <div class="stroke-count" style="margin-bottom: 16px;">
            笔画: {{ currentWord.stroke }} 画
          </div>

          <div style="display: flex; gap: 8px; justify-content: center; margin-bottom: 20px;">
            <button class="sound-btn" @click="speakChar" title="播放汉字读音">🔊</button>
            <button class="sound-btn" @click="speakPinyin" title="播放拼音">拼</button>
            <button class="sound-btn" @click="speakMeaning" title="播放英文含义">义</button>
          </div>

          <input
            v-model="userInput"
            class="input"
            placeholder="输入汉字..."
            @keyup.enter="checkAnswer"
            autofocus
          />

          <div style="display: flex; gap: 12px; justify-content: center; margin-top: 20px; flex-wrap: wrap;">
            <button class="btn btn-secondary" @click="showMeaning = !showMeaning">
              {{ showMeaning ? '隐藏含义' : '查看含义' }}
            </button>
            <button class="btn btn-primary" @click="checkAnswer">
              确认
            </button>
          </div>
        </div>
      </div>

      <div class="footer-nav">
        <router-link to="/" class="btn btn-secondary">返回首页</router-link>
      </div>
    </div>

    <div v-else class="card" style="max-width: 500px; margin: 0 auto; text-align: center;">
      <h2 style="font-size: 2rem; margin-bottom: 16px;">恭喜完成本课!</h2>
      <p style="color: var(--text-secondary); margin-bottom: 24px;">
        正确: {{ correctCount }} / 错误: {{ wrongCount }}
      </p>
      <div class="score-circle">
        <span class="score-value">{{ Math.round((correctCount / course.words.length) * 100) }}%</span>
        <span class="score-label">正确率</span>
      </div>
      <div style="display: flex; gap: 12px; justify-content: center; margin-top: 24px; flex-wrap: wrap;">
        <button class="btn btn-secondary" @click="goHome">返回首页</button>
        <button class="btn btn-primary" @click="goToExam">参加考试</button>
        <button v-if="nextCourse" class="btn btn-success" @click="goToNextLesson">
          下一课
        </button>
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

.char-pinyin {
  font-size: 1.5rem;
  color: var(--text-secondary);
  margin-bottom: 8px;
}

.char-meaning {
  font-size: 1.25rem;
  color: var(--text-primary);
  margin-bottom: 16px;
}

.stroke-count {
  font-size: 0.875rem;
  color: var(--text-secondary);
}
</style>