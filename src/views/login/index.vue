<template>
  <div class="login-page">
    <div class="login-card">
      <div class="login-header">
        <span class="logo">◆</span>
        <h2>Trajectory Admin</h2>
        <p class="text-secondary">轨迹挖掘分析后台管理系统</p>
      </div>

      <div class="app-form-item">
        <label class="label">用户名</label>
        <input
          v-model="loginForm.username"
          class="app-input"
          placeholder="请输入用户名"
          @keyup.enter="handleLogin"
        />
      </div>

      <div class="app-form-item">
        <label class="label">密码</label>
        <input
          v-model="loginForm.password"
          type="password"
          class="app-input"
          placeholder="请输入密码"
          @keyup.enter="handleLogin"
        />
      </div>

      <button class="app-btn login-btn" :disabled="loading" @click="handleLogin">
        {{ loading ? '登录中…' : '登 录' }}
      </button>

      <p class="login-tip text-secondary">演示环境：输入任意账号即可登录</p>
    </div>
  </div>
</template>

<script>
import { setToken } from '@/utils/auth'
import Message from '@/utils/message'

export default {
  name: 'LoginPage',
  data() {
    return {
      loading: false,
      loginForm: {
        username: '',
        password: ''
      }
    }
  },
  methods: {
    handleLogin() {
      if (!this.loginForm.username) {
        Message.warning('请输入用户名')
        return
      }
      if (!this.loginForm.password) {
        Message.warning('请输入密码')
        return
      }

      this.loading = true

      // 演示：真实项目应调用后端登录接口换取 Token
      setTimeout(() => {
        setToken(`demo-token-${Date.now()}`)
        Message.success('登录成功')
        this.loading = false
        const redirect = this.$route.query.redirect
          ? decodeURIComponent(this.$route.query.redirect)
          : '/'
        this.$router.push(redirect)
      }, 500)
    }
  }
}
</script>

<style scoped>
.login-page {
  display: flex;
  align-items: center;
  justify-content: center;
  height: 100%;
  background:
    radial-gradient(circle at 20% 20%, rgba(79, 124, 255, 0.12), transparent 40%),
    radial-gradient(circle at 80% 80%, rgba(52, 199, 142, 0.08), transparent 40%),
    var(--bg-color);
}

.login-card {
  width: 380px;
  padding: 36px 32px 28px;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 12px;
  box-shadow: var(--box-shadow);
}

.login-header {
  margin-bottom: 28px;
  text-align: center;
}

.logo {
  font-size: 34px;
  color: var(--color-primary);
}

.login-header h2 {
  margin: 10px 0 6px;
  font-size: 20px;
  color: var(--text-primary);
}

.login-header p {
  margin: 0;
  font-size: 13px;
}

.login-btn {
  width: 100%;
  height: 40px;
  margin-top: 6px;
  font-size: 14px;
  letter-spacing: 4px;
}

.login-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.login-tip {
  margin: 18px 0 0;
  font-size: 12px;
  text-align: center;
}
</style>
