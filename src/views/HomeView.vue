<script setup>
import { courses, getCharacterStats } from '../data/courses'
import { useCourseStore } from '../stores/course'

const courseStore = useCourseStore()
const stats = getCharacterStats()

const completedCount = courseStore.completedLessons.length
const totalLessons = courses.length
const progress = totalLessons > 0 ? Math.round((completedCount / totalLessons) * 100) : 0
</script>

<template>
  <div class="container">
    <div class="page-title">
      <h1>KidsChinese 汉字学习</h1>
      <p>共 {{ stats.total }} 个汉字 · {{ totalLessons }} 课</p>
    </div>

    <div class="progress-bar" style="margin-bottom: 8px;">
      <div class="progress-fill" :style="{ width: progress + '%' }"></div>
    </div>
    <p style="text-align: center; color: var(--text-secondary); margin-bottom: 32px; font-size: 0.875rem;">
      学习进度: {{ completedCount }}/{{ totalLessons }} 课 ({{ progress }}%)
    </p>

    <div style="text-align: center; margin-bottom: 24px;">
      <button 
        v-if="!courseStore.devMode"
        class="btn btn-secondary" 
        @click="courseStore.enableDevMode()"
      >
        🔧 开发者模式
      </button>
      <button 
        v-else
        class="btn btn-danger" 
        @click="courseStore.disableDevMode()"
      >
        🔧 退出开发者模式
      </button>
    </div>

    <div class="grid grid-2">
      <div
        v-for="course in courses"
        :key="course.id"
        class="card lesson-card"
        :class="{
          locked: !courseStore.isLessonUnlocked(course.id),
          completed: courseStore.isLessonCompleted(course.id)
        }"
      >
        <div style="display: flex; align-items: flex-start; gap: 12px; margin-bottom: 12px;">
          <div class="lesson-icon" style="font-size: 2rem; margin-bottom: 0;">{{ course.icon }}</div>
          <div style="flex: 1;">
            <h3 class="lesson-title" style="margin-bottom: 4px;">{{ course.title }}</h3>
          </div>
        </div>
        <p class="lesson-desc">{{ course.description }}</p>
        <div class="lesson-meta">
          <span class="word-count">{{ course.words.length }} 个汉字</span>
          <router-link
            v-if="courseStore.isLessonUnlocked(course.id)"
            :to="`/lesson/${course.id}`"
            class="btn btn-primary"
          >
            开始学习
          </router-link>
          <button v-else class="btn btn-secondary" disabled>
            未解锁
          </button>
        </div>
      </div>
    </div>
  </div>
</template>