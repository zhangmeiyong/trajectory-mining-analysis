<template>
  <header class="navbar">
    <!-- 折叠按钮 -->
    <span class="toggle-btn" @click="$emit('toggle')">
      {{ collapsed ? '☰' : '✕' }}
    </span>

    <!-- 面包屑 -->
    <div class="breadcrumb">
      <span
        v-for="(item, index) in breadcrumbs"
        :key="index"
        class="breadcrumb-item"
      >
        <span :class="{ 'is-current': index === breadcrumbs.length - 1 }">{{ item }}</span>
        <span v-if="index < breadcrumbs.length - 1" class="separator">/</span>
      </span>
    </div>

    <!-- 右侧操作区 -->
    <div class="right-area">
      <span class="action-icon" title="通知">🔔</span>
      <div class="user-info" @click="dropdownVisible = !dropdownVisible">
        <span class="avatar">A</span>
        <span class="username">Admin</span>
        <div v-if="dropdownVisible" class="dropdown" @click.stop>
          <div class="dropdown-item" @click="goProfile">个人中心</div>
          <div class="dropdown-item" @click="logout">退出登录</div>
        </div>
      </div>
    </div>
  </header>
</template>

<script>
import { removeToken } from '@/utils/auth'

export default {
  name: 'NavBar',
  props: {
    collapsed: {
      type: Boolean,
      default: false
    }
  },
  data() {
    return {
      dropdownVisible: false
    }
  },
  computed: {
    breadcrumbs() {
      const matched = this.$route.matched.filter(item => item.meta && item.meta.title)
      return matched.map(item => item.meta.title)
    }
  },
  mounted() {
    document.addEventListener('click', this.closeDropdown)
  },
  beforeDestroy() {
    document.removeEventListener('click', this.closeDropdown)
  },
  methods: {
    closeDropdown() {
      this.dropdownVisible = false
    },
    goProfile() {
      if (this.$route.path !== '/profile') {
        this.$router.push('/profile')
      }
    },
    logout() {
      removeToken()
      this.$router.push('/login')
    }
  }
}
</script>

<style scoped>
.navbar {
  display: flex;
  align-items: center;
  height: var(--navbar-height);
  padding: 0 16px;
  background: var(--bg-color-secondary);
  border-bottom: 1px solid var(--card-border);
}

.toggle-btn {
  padding: 6px 10px;
  font-size: 14px;
  color: var(--text-regular);
  cursor: pointer;
  border-radius: 6px;
  transition: var(--transition);
}

.toggle-btn:hover {
  color: var(--color-primary);
  background: var(--hover-bg);
}

/* 面包屑 */
.breadcrumb {
  margin-left: 12px;
  font-size: 13px;
  color: var(--text-secondary);
}

.breadcrumb-item .is-current {
  color: var(--text-primary);
  font-weight: 500;
}

.separator {
  margin: 0 8px;
  color: var(--text-placeholder);
}

/* 右侧 */
.right-area {
  display: flex;
  align-items: center;
  margin-left: auto;
  gap: 18px;
}

.action-icon {
  font-size: 15px;
  cursor: pointer;
  opacity: 0.75;
  transition: var(--transition);
}

.action-icon:hover {
  opacity: 1;
}

.user-info {
  position: relative;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}

.avatar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 30px;
  height: 30px;
  font-size: 13px;
  color: #fff;
  background: var(--color-primary);
  border-radius: 50%;
}

.username {
  font-size: 13px;
  color: var(--text-regular);
}

.dropdown {
  position: absolute;
  top: 42px;
  right: 0;
  z-index: 100;
  min-width: 130px;
  padding: 6px 0;
  background: var(--card-bg);
  border: 1px solid var(--card-border);
  border-radius: 8px;
  box-shadow: var(--box-shadow);
}

.dropdown-item {
  padding: 9px 16px;
  font-size: 13px;
  color: var(--text-regular);
  cursor: pointer;
  transition: var(--transition);
}

.dropdown-item:hover {
  color: var(--text-primary);
  background: var(--hover-bg);
}
</style>
