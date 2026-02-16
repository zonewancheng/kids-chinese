import { createRouter, createWebHistory } from 'vue-router'

const routes = [
  {
    path: '/',
    name: 'Home',
    component: () => import('../views/HomeView.vue')
  },
  {
    path: '/lesson/:id',
    name: 'Lesson',
    component: () => import('../views/LessonView.vue')
  },
  {
    path: '/lesson/:id/exam',
    name: 'Exam',
    component: () => import('../views/ExamView.vue')
  },
  {
    path: '/wrong-words',
    name: 'WrongWords',
    component: () => import('../views/WrongWordsView.vue')
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router