<template>
  <div class="app-card">
    <div class="flex-between mb16">
      <h3 class="card-title" style="margin: 0">用户管理</h3>
      <button class="app-btn" @click="addUser">+ 新增用户</button>
    </div>

    <table class="app-table">
      <thead>
        <tr>
          <th>ID</th>
          <th>姓名</th>
          <th>角色</th>
          <th>邮箱</th>
          <th>角色标签</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="user in users" :key="user.id">
          <td>{{ user.id }}</td>
          <td>{{ user.name }}</td>
          <td>{{ user.role }}</td>
          <td class="text-secondary">{{ user.email }}</td>
          <td><span class="app-tag" :class="user.tagType">{{ user.role }}</span></td>
        </tr>
      </tbody>
    </table>
  </div>
</template>

<script>
import Message from '@/utils/message'

export default {
  name: 'SystemUser',
  data() {
    return {
      users: [
        { id: 1, name: '张三', role: '管理员', email: 'zhangsan@demo.com', tagType: 'danger' },
        { id: 2, name: '李四', role: '分析师', email: 'lisi@demo.com', tagType: 'primary' },
        { id: 3, name: '王五', role: '访客', email: 'wangwu@demo.com', tagType: 'info' }
      ]
    }
  },
  methods: {
    addUser() {
      Message.info('打开新增用户弹窗（演示）')
    }
  }
}
</script>
