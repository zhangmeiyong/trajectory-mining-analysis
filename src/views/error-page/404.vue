<template>
  <div class="page-404">
    <div class="code">404</div>
    <p class="text-secondary">页面不存在或已被移除</p>
    <button class="app-btn" @click="$router.push('/')">返回首页</button>
  </div>
</template>

<script>
export default {
  name: 'NotFound'
}
</script>

<style scoped>
.page-404 {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 100%;
}

.code {
  font-size: 96px;
  font-weight: 800;
  background: linear-gradient(120deg, var(--color-primary), var(--color-success));
  -webkit-background-clip: text;
  background-clip: text;
  -webkit-text-fill-color: transparent;
}

.page-404 p {
  margin: 8px 0 24px;
}
</style>
