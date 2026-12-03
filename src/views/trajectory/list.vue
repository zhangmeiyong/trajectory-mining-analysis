<template>
  <div>
    <!-- 搜索栏 -->
    <div class="app-card mb16">
      <div class="search-bar">
        <input
          v-model="query.keyword"
          class="app-input search-input"
          placeholder="按名称 / 用户名搜索"
          @keyup.enter="handleSearch"
        />
        <select v-model="query.status" class="app-select status-select">
          <option value="">全部状态</option>
          <option value="active">活跃</option>
          <option value="inactive">离线</option>
        </select>
        <button class="app-btn" @click="handleSearch">查询</button>
        <button class="app-btn is-plain" @click="handleReset">重置</button>
      </div>
    </div>

    <!-- 数据表格 -->
    <div class="app-card">
      <div class="flex-between mb16">
        <h3 class="card-title" style="margin: 0">轨迹数据列表</h3>
        <button class="app-btn" @click="loadData">刷新</button>
      </div>

      <div v-if="loading" class="loading-box text-secondary">数据加载中…</div>

      <table v-else class="app-table">
        <thead>
          <tr>
            <th>ID</th>
            <th>名称</th>
            <th>用户名</th>
            <th>邮箱</th>
            <th>状态</th>
            <th>操作</th>
          </tr>
        </thead>
        <tbody>
          <tr v-for="item in filteredList" :key="item.id">
            <td>{{ item.id }}</td>
            <td>{{ item.name }}</td>
            <td>{{ item.username }}</td>
            <td class="text-secondary">{{ item.email }}</td>
            <td>
              <span class="status-dot" :class="item.status" />
              {{ item.status === 'active' ? '活跃' : '离线' }}
            </td>
            <td>
              <a class="op-link" @click="viewDetail(item)">详情</a>
              <a class="op-link danger" @click="removeItem(item)">删除</a>
            </td>
          </tr>
          <tr v-if="!filteredList.length">
            <td colspan="6" class="empty-cell text-secondary">暂无数据</td>
          </tr>
        </tbody>
      </table>
    </div>
  </div>
</template>

<script>
import { fetchUserList } from '@/api/example'
import Message from '@/utils/message'

export default {
  name: 'TrajectoryList',
  data() {
    return {
      loading: false,
      list: [],
      query: {
        keyword: '',
        status: ''
      }
    }
  },
  computed: {
    filteredList() {
      return this.list.filter(item => {
        const matchKeyword =
          !this.query.keyword ||
          item.name.toLowerCase().includes(this.query.keyword.toLowerCase()) ||
          item.username.toLowerCase().includes(this.query.keyword.toLowerCase())
        const matchStatus = !this.query.status || item.status === this.query.status
        return matchKeyword && matchStatus
      })
    }
  },
  created() {
    this.loadData()
  },
  methods: {
    async loadData() {
      this.loading = true
      try {
        const data = await fetchUserList()
        // jsonplaceholder 没有 status 字段，这里演示数据加工
        this.list = data.map((item, index) => ({
          ...item,
          status: index % 3 === 0 ? 'inactive' : 'active'
        }))
      } catch (e) {
        // 错误提示已在 request.js 拦截器中统一处理
      } finally {
        this.loading = false
      }
    },
    handleSearch() {
      // 本地过滤即时生效；若改为服务端搜索，在此调用 loadData
    },
    handleReset() {
      this.query.keyword = ''
      this.query.status = ''
    },
    viewDetail(item) {
      Message.info(`查看「${item.name}」的轨迹详情（演示）`)
    },
    removeItem(item) {
      this.list = this.list.filter(row => row.id !== item.id)
      Message.success(`已删除「${item.name}」`)
    }
  }
}
</script>

<style scoped>
.search-bar {
  display: flex;
  gap: 12px;
}

.search-input {
  width: 240px;
}

.status-select {
  width: 140px;
}

.loading-box {
  padding: 40px 0;
  text-align: center;
}

.empty-cell {
  padding: 32px 0 !important;
  text-align: center !important;
}

.op-link {
  margin-right: 12px;
  font-size: 13px;
  cursor: pointer;
}

.op-link.danger {
  color: var(--color-danger);
}
</style>
