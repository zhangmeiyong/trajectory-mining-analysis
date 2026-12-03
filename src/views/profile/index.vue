<template>
  <div class="app-card profile-card">
    <div class="profile-header">
      <span class="avatar-big">A</span>
      <div>
        <h3 style="margin: 0 0 6px">Admin</h3>
        <span class="app-tag primary">超级管理员</span>
      </div>
    </div>

    <div class="info-grid">
      <div class="info-item">
        <span class="text-secondary">登录账号</span>
        <span>admin</span>
      </div>
      <div class="info-item">
        <span class="text-secondary">所属部门</span>
        <span>数据分析组</span>
      </div>
      <div class="info-item">
        <span class="text-secondary">邮箱</span>
        <span>admin@demo.com</span>
      </div>
      <div class="info-item">
        <span class="text-secondary">上次登录</span>
        <span>2026-12-01 09:30</span>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'ProfilePage'
}
</script>

<style scoped>
.profile-card {
  max-width: 560px;
}

.profile-header {
  display: flex;
  align-items: center;
  gap: 16px;
  margin-bottom: 24px;
}

.avatar-big {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 56px;
  height: 56px;
  font-size: 22px;
  color: #fff;
  background: var(--color-primary);
  border-radius: 50%;
}

.info-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px 32px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 12px 0;
  font-size: 13px;
  border-bottom: 1px solid var(--card-border);
}
</style>
