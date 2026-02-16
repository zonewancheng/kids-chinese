<script setup>
import { RouterLink } from 'vue-router'
</script>

<template>
  <div class="app">
    <header class="header">
      <div class="header-content">
        <router-link to="/" class="logo">KidsChinese</router-link>
        <nav class="nav-links">
          <router-link to="/" class="nav-link">课程列表</router-link>
          <router-link to="/wrong-words" class="nav-link">错题本</router-link>
        </nav>
      </div>
    </header>
    <main class="main-content">
      <router-view />
    </main>
  </div>
</template>