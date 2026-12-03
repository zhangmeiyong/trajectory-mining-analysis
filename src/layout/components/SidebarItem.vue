<template>
  <li v-if="!item.hidden" class="menu-item-wrap">
    <!-- 叶子节点 或 单孩子分组平铺：直接渲染链接 -->
    <router-link
      v-if="flatItem"
      :to="resolvePath(flatItem.path)"
      class="menu-item"
      active-class="is-active"
    >
      <span class="menu-icon">{{ flatItem.meta && flatItem.meta.icon }}</span>
      <span class="menu-title">{{ flatItem.meta && flatItem.meta.title }}</span>
    </router-link>

    <!-- 多孩子：可折叠分组 -->
    <div v-else>
      <div
        class="menu-item submenu-title"
        :class="{ 'is-open': isOpen }"
        @click="isOpen = !isOpen"
      >
        <span class="menu-icon">{{ item.meta && item.meta.icon }}</span>
        <span class="menu-title">{{ item.meta && item.meta.title }}</span>
        <span class="arrow" :class="{ rotated: isOpen }">▾</span>
      </div>
      <transition name="expand">
        <ul v-if="isOpen" class="submenu">
          <sidebar-item
            v-for="child in visibleChildren"
            :key="child.path"
            :item="child"
            :base-path="resolvePath(item.path)"
          />
        </ul>
      </transition>
    </div>
  </li>
</template>

<script>
export default {
  name: 'SidebarItem',
  props: {
    item: {
      type: Object,
      required: true
    },
    basePath: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      isOpen: true
    }
  },
  computed: {
    visibleChildren() {
      return (this.item.children || []).filter(child => !child.hidden)
    },
    /**
     * 单孩子分组平铺为一级菜单（如 Dashboard）；
     * 无孩子且自身有 meta 的按叶子处理；其余返回 null 走分组渲染
     */
    flatItem() {
      const children = this.visibleChildren
      if (children.length === 1) {
        return children[0]
      }
      if (children.length === 0 && this.item.meta) {
        return this.item
      }
      return null
    }
  },
  methods: {
    resolvePath(routePath) {
      if (!routePath) {
        return this.basePath
      }
      // 绝对路径直接返回，避免重复拼接
      if (routePath.startsWith('/')) {
        return routePath
      }
      const base = this.basePath.endsWith('/') ? this.basePath.slice(0, -1) : this.basePath
      return `${base}/${routePath}` || '/'
    }
  }
}
</script>

<style scoped>
.menu-item-wrap {
  list-style: none;
}

.menu-item {
  display: flex;
  align-items: center;
  height: 44px;
  padding: 0 18px;
  color: var(--text-secondary);
  font-size: 13px;
  cursor: pointer;
  white-space: nowrap;
  border-left: 3px solid transparent;
  transition: var(--transition);
}

.menu-item:hover {
  color: var(--text-primary);
  background: var(--hover-bg);
}

.menu-item.is-active {
  color: #fff;
  background: linear-gradient(90deg, rgba(79, 124, 255, 0.22), rgba(79, 124, 255, 0.05));
  border-left-color: var(--color-primary);
}

.menu-icon {
  width: 22px;
  margin-right: 8px;
  font-size: 15px;
  text-align: center;
  flex-shrink: 0;
}

.menu-title {
  flex: 1;
  overflow: hidden;
  text-overflow: ellipsis;
}

.arrow {
  font-size: 12px;
  transition: transform 0.25s;
}

.arrow.rotated {
  transform: rotate(180deg);
}

/* 子菜单缩进 */
.submenu .menu-item {
  padding-left: 48px;
  height: 40px;
}

.submenu {
  margin: 0;
  padding: 0;
  list-style: none;
  overflow: hidden;
}

.expand-enter-active {
  transition: all 0.25s ease;
  max-height: 300px;
}

.expand-enter {
  max-height: 0;
}
</style>
