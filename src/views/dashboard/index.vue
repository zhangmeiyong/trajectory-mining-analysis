<template>
  <div>
    <!-- 统计卡片 -->
    <div class="stat-grid">
      <div v-for="card in statCards" :key="card.label" class="app-card stat-card">
        <div class="stat-icon" :style="{ background: card.bg }">{{ card.icon }}</div>
        <div>
          <div class="stat-value">{{ card.value }}</div>
          <div class="stat-label text-secondary">{{ card.label }}</div>
        </div>
      </div>
    </div>

    <!-- 面板区 -->
    <div class="panel-grid">
      <div class="app-card">
        <h3 class="card-title">轨迹采集趋势（近 7 日）</h3>
        <div class="bar-chart">
          <div
            v-for="bar in bars"
            :key="bar.day"
            class="bar-item"
          >
            <div class="bar-value text-secondary">{{ bar.value }}</div>
            <div class="bar-track">
              <div class="bar-fill" :style="{ height: bar.height + '%' }" />
            </div>
            <div class="bar-day text-secondary">{{ bar.day }}</div>
          </div>
        </div>
      </div>

      <div class="app-card">
        <h3 class="card-title">最近动态</h3>
        <ul class="activity-list">
          <li v-for="(item, index) in activities" :key="index" class="activity-item">
            <span class="status-dot" :class="item.type" />
            <span class="activity-text">{{ item.text }}</span>
            <span class="activity-time text-secondary">{{ item.time }}</span>
          </li>
        </ul>
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'DashboardPage',
  data() {
    return {
      statCards: [
        { label: '轨迹总数', value: '128,430', icon: '🛰️', bg: 'rgba(79,124,255,0.15)' },
        { label: '今日新增', value: '3,214', icon: '📈', bg: 'rgba(52,199,142,0.15)' },
        { label: '活跃用户', value: '892', icon: '👥', bg: 'rgba(246,183,86,0.15)' },
        { label: '告警事件', value: '17', icon: '⚠️', bg: 'rgba(242,109,109,0.15)' }
      ],
      bars: [
        { day: '周一', value: 320, height: 45 },
        { day: '周二', value: 420, height: 58 },
        { day: '周三', value: 380, height: 52 },
        { day: '周四', value: 520, height: 70 },
        { day: '周五', value: 610, height: 82 },
        { day: '周六', value: 470, height: 62 },
        { day: '周日', value: 560, height: 75 }
      ],
      activities: [
        { type: 'success', text: '用户 zhangsan 导入轨迹数据 12,000 条', time: '10 分钟前' },
        { type: 'info', text: '系统完成每日轨迹清洗任务', time: '1 小时前' },
        { type: 'warning', text: '设备 DEV-0231 连续 30 分钟无数据上报', time: '2 小时前' },
        { type: 'danger', text: '检测到异常轨迹聚集：区域 A-17', time: '3 小时前' },
        { type: 'success', text: '新用户 lisi 加入项目组', time: '5 小时前' }
      ]
    }
  }
}
</script>

<style scoped>
.stat-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
  margin-bottom: 16px;
}

.stat-card {
  display: flex;
  align-items: center;
  gap: 14px;
}

.stat-icon {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 46px;
  height: 46px;
  font-size: 20px;
  border-radius: 10px;
}

.stat-value {
  font-size: 24px;
  font-weight: 700;
  color: var(--text-primary);
}

.stat-label {
  margin-top: 4px;
  font-size: 13px;
}

.panel-grid {
  display: grid;
  grid-template-columns: 3fr 2fr;
  gap: 16px;
}

/* 简易柱状图 */
.bar-chart {
  display: flex;
  align-items: flex-end;
  justify-content: space-around;
  height: 220px;
  padding-top: 10px;
}

.bar-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  flex: 1;
  height: 100%;
}

.bar-value {
  margin-bottom: 6px;
  font-size: 12px;
}

.bar-track {
  display: flex;
  align-items: flex-end;
  width: 26px;
  height: 100%;
  margin-bottom: 8px;
  background: var(--bg-color-tertiary);
  border-radius: 6px;
  overflow: hidden;
}

.bar-fill {
  width: 100%;
  background: linear-gradient(180deg, var(--color-primary), var(--color-primary-active));
  border-radius: 6px;
  transition: height 0.6s ease;
}

.bar-day {
  font-size: 12px;
}

/* 动态列表 */
.activity-list {
  margin: 0;
  padding: 0;
  list-style: none;
}

.activity-item {
  display: flex;
  align-items: center;
  padding: 11px 0;
  font-size: 13px;
  border-bottom: 1px solid var(--card-border);
}

.activity-item:last-child {
  border-bottom: none;
}

.activity-text {
  flex: 1;
  margin-right: 12px;
  color: var(--text-regular);
}

.activity-time {
  font-size: 12px;
  white-space: nowrap;
}

@media (max-width: 1100px) {
  .stat-grid { grid-template-columns: repeat(2, 1fr); }
  .panel-grid { grid-template-columns: 1fr; }
}
</style>
