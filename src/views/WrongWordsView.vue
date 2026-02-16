<script setup>
import { useCourseStore } from '../stores/course'

const courseStore = useCourseStore()

function speakPinyin(word) {
  const utterance = new SpeechSynthesisUtterance(word.pinyin)
  utterance.lang = 'zh-CN'
  utterance.rate = 0.7
  speechSynthesis.speak(utterance)
}

function removeWord(wordId) {
  courseStore.removeWrongWord(wordId)
}

function clearAll() {
  if (confirm('确定要清空所有错题吗？')) {
    courseStore.clearWrongWords()
  }
}
</script>

<template>
  <div class="container">
    <div class="page-title">
      <h1>错题本</h1>
      <p>复习你之前写错的汉字</p>
    </div>

    <div v-if="courseStore.wrongWords.length > 0">
      <div style="display: flex; justify-content: flex-end; margin-bottom: 20px;">
        <button class="btn btn-danger" @click="clearAll">
          清空错题本
        </button>
      </div>

      <div
        v-for="word in courseStore.wrongWords"
        :key="word.id"
        class="card"
        style="margin-bottom: 16px;"
      >
        <div style="display: flex; align-items: center; justify-content: space-between;">
          <div style="display: flex; align-items: center; gap: 16px; flex: 1;">
            <div style="font-size: 2.5rem; font-family: 'KaiTi', serif; color: var(--primary);">
              {{ word.char }}
            </div>
            <div class="wrong-word-info">
              <div class="wrong-word-english" style="font-size: 1.25rem;">{{ word.pinyin }}</div>
              <div class="wrong-word-chinese">{{ word.meaning }}</div>
            </div>
          </div>
          <div style="display: flex; align-items: center; gap: 16px;">
            <button class="sound-btn" style="width: 48px; height: 48px; font-size: 1.25rem;" @click="speakPinyin(word)">🔊</button>
            <span class="badge badge-warning">
              错误 {{ word.wrongCount }} 次
            </span>
            <button
              class="btn btn-secondary"
              style="padding: 8px 16px;"
              @click="removeWord(word.id)"
            >
              已掌握
            </button>
          </div>
        </div>
      </div>
    </div>

    <div v-else class="card empty-state">
      <div class="empty-icon">🎉</div>
      <h3 style="font-size: 1.25rem; margin-bottom: 8px;">太棒了!</h3>
      <p>你的错题本是空的，继续保持!</p>
      <router-link to="/" class="btn btn-primary" style="margin-top: 24px;">
        去学习
      </router-link>
    </div>
  </div>
</template>