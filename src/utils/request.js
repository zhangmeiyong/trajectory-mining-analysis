import axios from 'axios'
import { getToken } from '@/utils/auth'
import Message from '@/utils/message'

/**
 * 创建 axios 实例
 * baseURL 从环境变量读取（.env.development / .env.production 中的 VUE_APP_BASE_API）
 */
const service = axios.create({
  baseURL: process.env.VUE_APP_BASE_API || '/api',
  timeout: 15000
})

/**
 * 请求拦截器：统一注入 Token
 */
service.interceptors.request.use(
  config => {
    const token = getToken()
    if (token) {
      config.headers['Authorization'] = `Bearer ${token}`
    }
    return config
  },
  error => {
    return Promise.reject(error)
  }
)

/**
 * 响应拦截器：统一剥离 data、处理错误、401 跳登录
 */
service.interceptors.response.use(
  response => {
    const res = response.data

    // 若后端返回业务码，可在此统一处理（示例：code !== 200 视为失败）
    if (res && typeof res === 'object' && 'code' in res && res.code !== 200) {
      Message.error(res.message || '请求失败')
      return Promise.reject(new Error(res.message || '请求失败'))
    }

    return res
  },
  error => {
    const status = error.response && error.response.status

    if (status === 401) {
      // Token 失效，清理并跳转登录页
      Message.error('登录状态已过期，请重新登录')
      localStorage.removeItem('Admin-Token')
      if (window.location.hash !== '#/login') {
        window.location.hash = '#/login'
      }
    } else if (status === 403) {
      Message.error('没有权限执行此操作')
    } else if (status === 404) {
      Message.error('请求的资源不存在')
    } else if (status >= 500) {
      Message.error('服务器开小差了，请稍后再试')
    } else {
      Message.error(error.message || '网络异常')
    }

    return Promise.reject(error)
  }
)

export default service
