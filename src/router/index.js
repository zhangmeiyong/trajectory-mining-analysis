import Vue from 'vue'
import VueRouter from 'vue-router'
import { getToken } from '@/utils/auth'

Vue.use(VueRouter)

/**
 * 路由说明：
 * - hidden: true          不在侧边栏显示（如 login、404）
 * - meta.title            菜单/面包屑标题
 * - meta.icon             菜单图标（这里用字符/emoji 代替）
 * - 业务页面统一使用懒加载（import()），Layout 除外
 */
export const routes = [
  {
    path: '/login',
    name: 'Login',
    hidden: true,
    component: () => import('@/views/login/index.vue')
  },
  {
    path: '/',
    component: () => import('@/layout'),
    redirect: '/dashboard',
    children: [
      {
        path: 'dashboard',
        name: 'Dashboard',
        component: () => import('@/views/dashboard/index.vue'),
        meta: { title: '数据概览', icon: '📊' }
      }
    ]
  },
  {
    path: '/mining-menu',
    component: () => import('@/layout'),
    redirect: '/mining',
    children: [
      {
        path: '/mining',
        name: 'TrackMining',
        component: () => import('@/views/mining/index.vue'),
        meta: { title: '航迹挖掘', icon: '⛏️' }
      }
    ]
  },
  {
    path: '/analysis-menu',
    component: () => import('@/layout'),
    redirect: '/analysis',
    children: [
      {
        path: '/analysis',
        name: 'TrackAnalysis',
        component: () => import('@/views/analysis/index.vue'),
        meta: { title: '航迹分析', icon: '✈️' }
      }
    ]
  },
  {
    path: '/trajectory',
    component: () => import('@/layout'),
    redirect: '/trajectory/list',
    meta: { title: '轨迹管理', icon: '🛰️' },
    children: [
      {
        path: 'list',
        name: 'TrajectoryList',
        component: () => import('@/views/trajectory/list.vue'),
        meta: { title: '轨迹列表', icon: '📋' }
      },
      {
        path: 'map',
        name: 'TrajectoryMap',
        component: () => import('@/views/trajectory/map.vue'),
        meta: { title: '轨迹地图', icon: '🗺️' }
      }
    ]
  },
  {
    path: '/system',
    component: () => import('@/layout'),
    redirect: '/system/user',
    meta: { title: '系统管理', icon: '⚙️' },
    children: [
      {
        path: 'user',
        name: 'SystemUser',
        component: () => import('@/views/system/user.vue'),
        meta: { title: '用户管理', icon: '👤' }
      }
    ]
  },
  {
    path: '/profile',
    component: () => import('@/layout'),
    hidden: true,
    children: [
      {
        path: '',
        name: 'Profile',
        component: () => import('@/views/profile/index.vue'),
        meta: { title: '个人中心' }
      }
    ]
  },
  // 404 放在最后
  {
    path: '*',
    name: 'NotFound',
    hidden: true,
    component: () => import('@/views/error-page/404.vue')
  }
]

const router = new VueRouter({
  routes
})

/**
 * 全局前置守卫：未登录访问业务页面时跳转登录页
 * 说明：login 页本身放行；白名单可按需扩展
 */
const WHITE_LIST = ['/login']

router.beforeEach((to, from, next) => {
  const token = getToken()

  if (token) {
    if (to.path === '/login') {
      next({ path: '/' })
    } else {
      next()
    }
  } else {
    if (WHITE_LIST.includes(to.path)) {
      next()
    } else {
      next(`/login?redirect=${encodeURIComponent(to.fullPath)}`)
    }
  }
})

export default router
