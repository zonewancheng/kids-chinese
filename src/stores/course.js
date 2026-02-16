import { defineStore } from 'pinia'
import { ref, computed } from 'vue'

export const useCourseStore = defineStore('course', () => {
  const unlockedLessons = ref(JSON.parse(localStorage.getItem('chinese_unlockedLessons') || '["lesson-1"]'))
  const completedLessons = ref(JSON.parse(localStorage.getItem('chinese_completedLessons') || '[]'))
  const wrongWords = ref(JSON.parse(localStorage.getItem('chinese_wrongWords') || '[]'))
  const currentLesson = ref(null)
  const examScores = ref(JSON.parse(localStorage.getItem('chinese_examScores') || '[]'))
  const devMode = ref(false)

  const isLessonUnlocked = computed(() => (lessonId) => {
    if (devMode.value) return true
    return unlockedLessons.value.includes(lessonId)
  })

  const isLessonCompleted = computed(() => (lessonId) => {
    return completedLessons.value.includes(lessonId)
  })

  function unlockLesson(lessonId) {
    if (!unlockedLessons.value.includes(lessonId)) {
      unlockedLessons.value.push(lessonId)
      saveToLocalStorage()
    }
  }

  function completeLesson(lessonId) {
    if (!completedLessons.value.includes(lessonId)) {
      completedLessons.value.push(lessonId)
      saveToLocalStorage()
    }
  }

  function addWrongWord(word) {
    const exists = wrongWords.value.find(w => w.id === word.id)
    if (!exists) {
      wrongWords.value.push({ ...word, wrongCount: 1, timestamp: Date.now() })
    } else {
      exists.wrongCount++
      exists.timestamp = Date.now()
    }
    saveToLocalStorage()
  }

  function removeWrongWord(wordId) {
    wrongWords.value = wrongWords.value.filter(w => w.id !== wordId)
    saveToLocalStorage()
  }

  function clearWrongWords() {
    wrongWords.value = []
    saveToLocalStorage()
  }

  function saveExamScore(lessonId, score, total) {
    examScores.value.push({
      lessonId,
      score,
      total,
      percentage: Math.round((score / total) * 100),
      timestamp: Date.now()
    })
    saveToLocalStorage()
  }

  function saveToLocalStorage() {
    localStorage.setItem('chinese_unlockedLessons', JSON.stringify(unlockedLessons.value))
    localStorage.setItem('chinese_completedLessons', JSON.stringify(completedLessons.value))
    localStorage.setItem('chinese_wrongWords', JSON.stringify(wrongWords.value))
    localStorage.setItem('chinese_examScores', JSON.stringify(examScores.value))
  }

  function enableDevMode() {
    devMode.value = true
  }

  function disableDevMode() {
    devMode.value = false
  }

  return {
    unlockedLessons,
    completedLessons,
    wrongWords,
    currentLesson,
    examScores,
    devMode,
    isLessonUnlocked,
    isLessonCompleted,
    unlockLesson,
    completeLesson,
    addWrongWord,
    removeWrongWord,
    clearWrongWords,
    saveExamScore,
    enableDevMode,
    disableDevMode
  }
})