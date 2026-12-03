<template>
  <div class="mining-page">
    <nav class="mining-nav" aria-label="功能模块">
      <button v-for="item in modules" :key="item.key" type="button"
        :class="['nav-item', { active: activeModule === item.key }]"
        @click="switchModule(item.key)">
        <i :class="item.icon"></i>
        <span>{{ item.label }}</span>
        <span v-if="item.badge" class="nav-badge">{{ item.badge }}</span>
      </button>
      <div class="nav-note"><span class="pulse-dot"></span>统计中间值库已连接</div>
    </nav>

    <main class="mining-content">
      <div class="page-heading">
        <div>
          <h1>{{ current.label }}</h1>
          <!-- <p>{{ current.description }}</p> -->
        </div>
        <div class="page-heading-meta">
          <span>数据更新</span><strong>2026-11-30 16:30</strong>
        </div>
      </div>
      <!-- keep-alive 保留各模块筛选条件与操作状态，避免 Tab 切换后丢失 -->
      <keep-alive>
        <component :is="current.component" :key="current.key" @maintenance-count="modules[0].badge = $event" />
      </keep-alive>
    </main>
  </div>
</template>

<script>
import TrackMaintenance from './modules/TrackMaintenance.vue'
import ActivityPatterns from './modules/ActivityPatterns.vue'
import ClassicMining from './modules/ClassicMining.vue'
import TrackComparison from './modules/TrackComparison.vue'

export default {
  name: 'MiningPage',
  components: { TrackMaintenance, ActivityPatterns, ClassicMining, TrackComparison },
  data() {
    return {
      activeModule: 'maintenance',
      modules: [
        { key: 'maintenance', label: '航迹信息维护', description: '维护模型映射，处理未识别航迹信息并跟踪按天统计状态', component: 'TrackMaintenance', icon: 'el-icon-set-up', badge: 5 },
        { key: 'activity', label: '航迹活动规律', description: '从统计量、异常行为与时空分布洞察目标活动规律', component: 'ActivityPatterns', icon: 'el-icon-data-analysis' },
        { key: 'classic', label: '经典航迹挖掘', description: '聚类历史航迹特征，沉淀可复用的经典航迹模板', component: 'ClassicMining', icon: 'el-icon-share' },
        { key: 'comparison', label: '航迹比对分析', description: '匹配近似经典航迹，在空间维度叠加分析航迹差异', component: 'TrackComparison', icon: 'el-icon-map-location' }
      ]
    }
  },
  computed: {
    current() { return this.modules.find(item => item.key === this.activeModule) }
  },
  methods: {
    switchModule(key) { this.activeModule = key }
  }
}
</script>
