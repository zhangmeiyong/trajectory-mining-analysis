import request from '@/utils/request'

/**
 * 示例：获取用户列表（演示用，对接 jsonplaceholder）
 */
export function fetchUserList(params) {
  return request({
    url: '/users',
    method: 'get',
    params
  })
}

/**
 * 示例：获取文章列表
 */
export function fetchPostList(params) {
  return request({
    url: '/posts',
    method: 'get',
    params
  })
}

/**
 * 示例：新增文章
 */
export function createPost(data) {
  return request({
    url: '/posts',
    method: 'post',
    data
  })
}
