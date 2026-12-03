<template>
  <main class="app-main">
    <transition name="page" mode="out-in">
      <router-view />
    </transition>
  </main>
</template>

<script>
export default {
  name: 'AppMain'
}
</script>

<style scoped>
.app-main {
  flex: 1;
  padding: 20px;
  overflow-y: auto;
}

.page-enter-active,
.page-leave-active {
  transition: all 0.22s ease;
}

.page-enter {
  opacity: 0;
  transform: translateY(8px);
}

.page-leave-to {
  opacity: 0;
  transform: translateY(-8px);
}
</style>
