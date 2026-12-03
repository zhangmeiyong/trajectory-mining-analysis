<template>
  <div class="app-wrapper" :class="{ collapsed: isCollapsed }">
    <!-- 侧边栏 -->
    <aside class="sidebar">
      <div class="logo-area">
        <span class="logo-icon">◆</span>
        <transition name="fade">
          <span v-if="!isCollapsed" class="logo-title">Trajectory Admin</span>
        </transition>
      </div>
      <div class="menu-scroll">
        <ul class="menu">
          <sidebar-item
            v-for="route in menuRoutes"
            :key="route.path"
            :item="route"
            :base-path="route.path"
          />
        </ul>
      </div>
    </aside>

    <!-- 主区域 -->
    <div class="main-container">
      <navbar :collapsed="isCollapsed" @toggle="toggleSidebar" />
      <app-main />
    </div>
  </div>
</template>

<script>
import { routes } from '@/router'
import Navbar from './components/Navbar.vue'
import AppMain from './components/AppMain.vue'
import SidebarItem from './components/SidebarItem.vue'

export default {
  name: 'AppLayout',
  components: {
    Navbar,
    AppMain,
    SidebarItem
  },
  data() {
    return {
      isCollapsed: false
    }
  },
  computed: {
    menuRoutes() {
      return routes.filter(route => !route.hidden)
    }
  },
  methods: {
    toggleSidebar() {
      this.isCollapsed = !this.isCollapsed
    }
  }
}
</script>

<style scoped>
.app-wrapper {
  display: flex;
  height: 100%;
  overflow: hidden;
}

/* ========== 侧边栏 ========== */
.sidebar {
  display: flex;
  flex-direction: column;
  width: var(--sidebar-width);
  height: 100%;
  background: linear-gradient(180deg, #151b29 0%, #10151f 100%);
  border-right: 1px solid var(--card-border);
  transition: var(--transition);
  overflow: hidden;
}

.app-wrapper.collapsed .sidebar {
  width: var(--sidebar-collapsed-width);
}

.logo-area {
  display: flex;
  align-items: center;
  justify-content: center;
  height: var(--navbar-height);
  border-bottom: 1px solid var(--card-border);
  white-space: nowrap;
}

.logo-icon {
  color: var(--color-primary);
  font-size: 20px;
  margin: 0 8px;
}

.logo-title {
  font-size: 15px;
  font-weight: 600;
  letter-spacing: 0.5px;
  color: var(--text-primary);
}

.menu-scroll {
  flex: 1;
  overflow-y: auto;
  overflow-x: hidden;
}

.menu {
  margin: 0;
  padding: 12px 0;
  list-style: none;
}

/* ========== 主区域 ========== */
.main-container {
  flex: 1;
  display: flex;
  flex-direction: column;
  min-width: 0;
  background: var(--bg-color);
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}

.fade-enter,
.fade-leave-to {
  opacity: 0;
}
</style>
