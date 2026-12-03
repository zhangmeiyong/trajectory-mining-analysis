<template>
  <div class="activity-page">
    <div class="toolbar">
      <span class="toolbar-label">对象类型</span>
      <el-select v-model="filters.objectType" style="width:104px"><el-option label="飞机" value="飞机"/><el-option label="舰船" value="舰船"/></el-select>
      <span class="toolbar-label">模型</span>
      <el-select v-model="filters.model" style="width:128px"><el-option label="全部模型" value="全部"/><el-option v-for="model in availableModels" :key="model" :label="model" :value="model"/></el-select>
      <span class="toolbar-label">时间范围</span>
      <el-date-picker v-model="filters.dates" type="daterange" value-format="yyyy-MM-dd" range-separator="至" start-placeholder="开始日期" end-placeholder="结束日期" :clearable="false" style="width:250px" />
      <span class="toolbar-label">目标航迹</span>
      <el-select v-model="filters.trackId" style="width:140px"><el-option label="T-1001" value="T-1001"/><el-option label="T-1003" value="T-1003"/><el-option label="T-1004" value="T-1004"/></el-select>
      <el-button type="primary" icon="el-icon-search" :loading="loading" @click="queryStats">查询</el-button>
      <div class="toolbar-spacer"></div>
      <span class="filter-hint">合并粒度 <strong>{{ granularity }}</strong><i class="el-icon-info" title="≤7天按天，≤3个月按周，更长按月"></i></span>
    </div>

    <div v-loading="loading" class="activity-content">
      <!-- A/B 轮播指示卡组：轮播时当前组边框高亮；点击锁定对应视图，再次点击恢复轮播 -->
      <div class="metric-grid metric-grid--carousel">
        <div class="metric-group" :class="groupClass('A')" title="点击锁定 A 视图，再次点击恢复轮播" @click="handleGroupClick('A')">
          <span v-if="groupStateText('A')" class="group-state">{{ groupStateText('A') }}</span>
          <div class="metric-card"><div class="metric-label">航迹样本<i class="el-icon-data-line"></i></div><div class="metric-value">{{ filters.objectType === '飞机' ? '328' : '246' }}<small>条</small></div><div class="metric-trend">查询区间内去重统计</div></div>
          <div class="metric-card"><div class="metric-label">异常行为事件<i class="el-icon-warning-outline"></i></div><div class="metric-value">19<small>次</small></div><div class="metric-trend"><span class="warn">爬升事件占比最高</span></div></div>
        </div>
        <div class="metric-group" :class="groupClass('B')" title="点击锁定 B 视图，再次点击恢复轮播" @click="handleGroupClick('B')">
          <span v-if="groupStateText('B')" class="group-state">{{ groupStateText('B') }}</span>
          <div class="metric-card"><div class="metric-label">累计活动时长<i class="el-icon-time"></i></div><div class="metric-value">126.4<small>小时</small></div><div class="metric-trend"><span class="up">↑ 4.2%</span> 较上一周期</div></div>
          <div class="metric-card"><div class="metric-label">活动区域覆盖<i class="el-icon-map-location"></i></div><div class="metric-value">38.6<small>万 km²</small></div><div class="metric-trend">地理格网聚合结果</div></div>
        </div>
      </div>

      <!-- 下方轮播窗体：A / B 视图各占满整个窗体，每 10 秒切换 -->
      <div class="carousel-window">
        <!-- A 视图：单航迹统计量 + 异常行为统计 + 起降/驻港统计 -->
        <div v-show="activeView === 'A'" class="carousel-view carousel-view--a">
          <panel-section title="单航迹统计量" :subtitle="`${filters.trackId} · ${currentQuantileMetrics.length} 项指标 · 最大值 / 最小值 / 十一分位值（0%—100%）`" class="quantile-panel">
            <template #actions><el-button icon="el-icon-download" @click="exportStats">导出统计</el-button></template>
            <quantile-charts :metrics="currentQuantileMetrics" />
          </panel-section>

          <div class="wide-narrow activity-middle">
            <panel-section title="异常行为统计" subtitle="状态型统计时长与占比，事件型统计次数与变化幅度" class="abnormal-panel">
              <div class="abnormal-layout">
                <div class="donut-box"><e-chart :option="abnormalOption" height="100%" aria-label="异常行为时长占比环形图"/><div class="donut-total"><strong>120</strong><span>总时长 min</span></div></div>
                <div class="abnormal-table-wrap">
                  <el-table :data="abnormalStats" size="mini">
                    <el-table-column label="行为" width="76"><template #default="{ row }"><span class="behavior-dot" :style="{ background: row.color }"></span>{{ row.name }}</template></el-table-column>
                    <el-table-column prop="duration" label="时长" width="72" align="right"><template #default="{ row }">{{ row.duration }} min</template></el-table-column>
                    <el-table-column prop="ratio" label="占比" width="66" align="right"><template #default="{ row }">{{ row.ratio }}%</template></el-table-column>
                    <el-table-column prop="count" label="次数" width="58" align="right" />
                    <el-table-column prop="amplitude" label="幅度 / 补充" min-width="104" align="right" />
                  </el-table>
                </div>
              </div>
            </panel-section>

            <panel-section :title="filters.objectType === '飞机' ? '起降机场统计' : '驻港统计'" subtitle="按目标类型展示对应统计指标">
              <div class="airport-summary">
                <div><span>{{ filters.objectType === '飞机' ? '起降机场' : '驻港港口' }}</span><strong>{{ filters.objectType === '飞机' ? '2' : '3' }}<small>个</small></strong></div>
                <div><span>{{ filters.objectType === '飞机' ? '起降总次数' : '驻港总次数' }}</span><strong>{{ filters.objectType === '飞机' ? '4' : '6' }}<small>次</small></strong></div>
                <div><span>{{ filters.objectType === '飞机' ? '平均过站时长' : '累计驻港时长' }}</span><strong>{{ filters.objectType === '飞机' ? '46' : '26' }}<small>{{ filters.objectType === '飞机' ? 'min' : '小时' }}</small></strong></div>
              </div>
              <div class="airport-list">
                <div v-for="item in airportStats" :key="item.name"><span class="airport-name"><i class="el-icon-location-outline"></i>{{ item.name }}</span><div class="airport-bar"><i :style="{ width: item.ratio + '%' }"></i></div><strong>{{ item.value }}</strong></div>
              </div>
            </panel-section>
          </div>
        </div>

        <!-- B 视图：活动时间热力图 + 活动区域热力图；首次切换到才初始化，之后 v-show 保留状态 -->
        <div v-if="bViewReady" v-show="activeView === 'B'" class="carousel-view carousel-view--b">
          <div class="two-column heatmap-row activity-bottom">
            <panel-section title="活动时间热力图" subtitle="星期 × 小时 · 颜色越深活动频次越高" class="heat-panel">
              <e-chart :option="timeHeatmapOption" height="100%" aria-label="星期与小时活动频次热力图" />
            </panel-section>
            <panel-section title="活动区域热力图" subtitle="地理格网聚合 · 支持缩放查看" class="heat-panel">
              <template #actions><span class="status-tag info">{{ heatPoints.length }} 个高活跃格网</span></template>
              <activity-area-map />
            </panel-section>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import PanelSection from '../components/PanelSection.vue'
import EChart from '../components/EChart.vue'
import QuantileCharts from '../components/QuantileCharts.vue'
import ActivityAreaMap from '../components/ActivityAreaMap.vue'
import { abnormalStats, heatValues, heatPoints, aircraftQuantileMetrics, shipQuantileMetrics } from '../mock/activity'
import { chartText, tooltipStyle, downloadCsv } from '../utils'

const CAROUSEL_INTERVAL = 10000

export default {
  name: 'ActivityPatterns',
  components: { PanelSection, EChart, QuantileCharts, ActivityAreaMap },
  data() {
    return {
      loading: false,
      filters: { objectType: '飞机', model: '全部', dates: ['2026-11-01', '2026-11-30'], trackId: 'T-1001' },
      abnormalStats,
      heatPoints,
      activeView: 'A',
      carouselLocked: false,
      carouselTimer: null,
      bViewReady: false
    }
  },
  computed: {
    availableModels() { return this.filters.objectType === '飞机' ? ['XX 型', 'YY 型', '侦察-Z 型'] : ['护卫舰', '驱逐舰', '综合补给舰'] },
    // 飞机 6 个子图（含待定），舰船 4 个子图（含待定）。
    currentQuantileMetrics() { return this.filters.objectType === '舰船' ? shipQuantileMetrics : aircraftQuantileMetrics },
    granularity() {
      if (!this.filters.dates) return '按天'
      const days = (new Date(this.filters.dates[1]) - new Date(this.filters.dates[0])) / 86400000 + 1
      return days <= 7 ? '按天' : days <= 92 ? '按周' : '按月'
    },
    airportStats() {
      return this.filters.objectType === '飞机' ? [{ name: 'A 机场', value: '2 次', ratio: 72 }, { name: 'B 机场', value: '2 次', ratio: 72 }] : [{ name: '东海一港', value: '14 小时', ratio: 86 }, { name: '东海二港', value: '8 小时', ratio: 55 }, { name: '临时锚地', value: '4 小时', ratio: 32 }]
    },
    abnormalOption() {
      return {
        tooltip: { ...tooltipStyle, trigger: 'item', confine: true, formatter: p => `${p.name}<br/>时长：<b>${p.value} min</b><br/>占比：${p.percent}%` },
        series: [{ type: 'pie', radius: ['58%', '79%'], center: ['50%', '50%'], padAngle: 1, avoidLabelOverlap: true, label: { show: false }, itemStyle: { borderColor: '#141d2e', borderWidth: 1 }, emphasis: { scaleSize: 5 }, data: abnormalStats.map(item => ({ name: item.name, value: item.duration, itemStyle: { color: item.color } })) }]
      }
    },
    timeHeatmapOption() {
      const hours = Array.from({ length: 24 }, (_, i) => `${String(i).padStart(2, '0')}`)
      return {
        animation: false, grid: { left: 44, right: 18, top: 18, bottom: 55, containLabel: true },
        tooltip: { ...tooltipStyle, confine: true, position: 'top', formatter: p => `${['周一','周二','周三','周四','周五','周六','周日'][p.value[1]]} ${p.value[0]}:00<br/>活动频次：<b>${p.value[2]}</b>` },
        xAxis: { type: 'category', data: hours, splitArea: { show: true }, axisLine: { show: false }, axisTick: { show: false }, axisLabel: chartText },
        yAxis: { type: 'category', data: ['周一','周二','周三','周四','周五','周六','周日'], inverse: true, splitArea: { show: true }, axisLine: { show: false }, axisTick: { show: false }, axisLabel: chartText },
        visualMap: { min: 0, max: 90, calculable: true, orient: 'horizontal', left: 'center', bottom: 2, itemWidth: 10, textStyle: { color: '#8e9bad' }, inRange: { color: ['#15243a', '#193a5b', '#1e6fff', '#30b8c4', '#f0b24c'] } },
        series: [{ type: 'heatmap', data: heatValues, label: { show: false }, itemStyle: { borderColor: '#141d2e', borderWidth: 2, borderRadius: 2 }, emphasis: { itemStyle: { shadowBlur: 8, shadowColor: 'rgba(30,111,255,.5)' } } }]
      }
    }
  },
  watch: {
    'filters.objectType'() { this.filters.model = '全部' },
    // B 视图含 ECharts 与地图，首次切换时再初始化，保证拿到真实容器尺寸。
    activeView(view) { if (view === 'B') this.bViewReady = true }
  },
  mounted() { this.startCarousel() },
  activated() { this.startCarousel() },
  deactivated() { this.stopCarousel() },
  beforeDestroy() { this.stopCarousel() },
  methods: {
    startCarousel() {
      this.stopCarousel()
      if (this.carouselLocked) return
      this.carouselTimer = setInterval(() => {
        this.activeView = this.activeView === 'A' ? 'B' : 'A'
      }, CAROUSEL_INTERVAL)
    },
    stopCarousel() {
      if (this.carouselTimer) {
        clearInterval(this.carouselTimer)
        this.carouselTimer = null
      }
    },
    // 点击当前锁定的组 → 恢复轮播；否则切换到该组并锁定。
    handleGroupClick(view) {
      if (this.carouselLocked && this.activeView === view) {
        this.carouselLocked = false
        this.startCarousel()
      } else {
        this.activeView = view
        this.carouselLocked = true
        this.stopCarousel()
      }
    },
    groupClass(view) {
      return {
        'is-active': this.activeView === view,
        'is-locked': this.carouselLocked && this.activeView === view
      }
    },
    groupStateText(view) {
      if (this.activeView !== view) return ''
      return this.carouselLocked ? '已锁定 · 点击恢复' : '轮播中 · 点击锁定'
    },
    queryStats() {
      if (!this.filters.dates) { this.$message.warning('请选择查询时间范围'); return }
      this.loading = true
      setTimeout(() => { this.loading = false; this.$message.success(`统计查询完成，结果已${this.granularity}合并`) }, 650)
    },
    exportStats() {
      const metrics = this.currentQuantileMetrics
      const rows = [['指标', '单位', ...metrics[0].values.map((_, i) => `P${i * 10}`)]]
      metrics.forEach(item => rows.push([item.name, item.unit, ...item.values]))
      downloadCsv(`${this.filters.trackId}_单航迹十一分位统计.csv`, rows)
      this.$message.success('统计结果已导出')
    }
  }
}
</script>

<style scoped>
.activity-content { flex: 1 0 auto; min-height: 0; display: flex; flex-direction: column; }

/* ========== A/B 轮播指示卡组 ========== */
.metric-grid.metric-grid--carousel { display: grid; grid-template-columns: 1fr 1fr; gap: 12px; margin-bottom: 12px; flex-shrink: 0; }
.metric-group {
  position: relative;
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: box-shadow .25s ease;
}
.metric-group:hover .metric-card { border-color: #45658d; }
.metric-group.is-active { box-shadow: 0 0 0 1.5px var(--color-primary), 0 0 16px rgba(79,124,255,.22); }
.metric-group.is-locked { box-shadow: 0 0 0 1.5px var(--color-warning), 0 0 16px rgba(246,183,86,.2); }
.group-state {
  position: absolute;
  top: -9px;
  right: 10px;
  z-index: 2;
  padding: 1px 8px;
  font-size: 10px;
  line-height: 16px;
  border-radius: 8px;
  background: var(--color-primary);
  color: #fff;
  pointer-events: none;
}
.metric-group.is-locked .group-state { background: var(--color-warning); color: #3a2a00; }

/* ========== 下方轮播窗体 ========== */
.carousel-window { flex: 1 1 0; min-height: 660px; display: flex; }
.carousel-view { flex: 1; min-width: 0; min-height: 0; display: flex; flex-direction: column; }

/* A 视图：分位数图占约 56%，行为/机场统计占约 44% */
.carousel-view--a .quantile-panel { flex: 1 1 56%; min-height: 0; }
.carousel-view--a .quantile-panel :deep(.panel-body) { padding: 10px 12px; overflow: hidden; }
.carousel-view--a .activity-middle { flex: 1 1 44%; min-height: 0; margin-bottom: 0; }
.carousel-view--a .activity-middle > .panel { min-height: 0; }

/* B 视图：两个热力图占满窗体 */
.carousel-view--b .activity-bottom { flex: 1 1 auto; min-height: 0; margin-bottom: 0; height: 100%; }
.heat-panel { min-height: 0; }
.heat-panel :deep(.panel-body) { padding: 10px 12px; display: flex; min-height: 0; overflow: hidden; }
.heat-panel :deep(.echart) { flex: 1 1 auto; min-height: 200px; }
.heat-panel :deep(.area-map) { min-height: 0; }

/* ========== 异常行为统计 ========== */
.abnormal-panel :deep(.panel-body) { padding: 10px 12px; overflow: hidden; }
.abnormal-layout { height: 100%; display: grid; grid-template-columns: 200px minmax(0,1fr); align-items: stretch; gap: 10px; min-height: 0; }
.donut-box { position: relative; min-width: 0; min-height: 150px; }
.abnormal-table-wrap { min-width: 0; height: 100%; overflow: auto; }
.abnormal-table-wrap :deep(.el-table th.el-table__cell), .abnormal-table-wrap :deep(.el-table td.el-table__cell) { padding: 4px 0; }
.abnormal-table-wrap :deep(.el-table .cell) { line-height: 18px; }
.donut-total { position: absolute; left: 50%; top: 50%; transform: translate(-50%,-50%); display: flex; flex-direction: column; text-align: center; pointer-events: none; }
.donut-total strong { color: #edf3fb; font: 24px Consolas,monospace; }
.donut-total span { color: #7e8999; font-size: 10px; }
.behavior-dot { display: inline-block; width: 6px; height: 6px; border-radius: 50%; margin-right: 6px; }

/* ========== 起降机场统计 ========== */
.activity-middle > .panel:last-child :deep(.panel-body) { overflow: auto; }
.airport-summary { display: grid; grid-template-columns: repeat(3,1fr); gap: 8px; margin-bottom: 12px; }
.airport-summary > div { background: #1a2538; border: 1px solid #2a3a52; border-radius: 4px; padding: 8px 10px; display: flex; flex-direction: column; }
.airport-summary span { color: #8f9cad; font-size: 11px; }
.airport-summary strong { color: #edf3fb; font: 20px Consolas,monospace; margin-top: 4px; }
.airport-summary small { font: 10px "Microsoft YaHei",sans-serif; color: #7e8999; margin-left: 4px; }
.airport-list > div { display: grid; grid-template-columns: 94px minmax(0,1fr) 55px; gap: 10px; align-items: center; margin: 11px 0; font-size: 11px; }
.airport-name { color: #aab6c6; }
.airport-name i { color: #6f93c7; margin-right: 5px; }
.airport-bar { height: 7px; background: #25344a; border-radius: 3px; overflow: hidden; }
.airport-bar i { display: block; height: 100%; background: linear-gradient(90deg,#1e6fff,#35a3d8); border-radius: 3px; }
.airport-list strong { color: #aab6c6; font-weight: 400; text-align: right; }

/* ========== 窄容器降级：允许窗体内部滚动 ========== */
@container module (max-width: 900px) {
  .carousel-window { overflow-y: auto; }
  .carousel-view--a .quantile-panel { flex: none; }
  .carousel-view--a .quantile-panel :deep(.quantile-grid) { height: auto; grid-auto-rows: minmax(170px, auto); }
  .carousel-view--a .activity-middle { flex: none; grid-template-columns: 1fr; }
  .carousel-view--a .activity-middle > .panel { min-height: 260px; }
  .carousel-view--b .activity-bottom { grid-template-columns: 1fr; height: auto; }
  .heat-panel { min-height: 300px; }
}
@media (max-height: 1040px) and (min-width: 1101px) {
  .activity-page > .toolbar, .activity-content > .metric-grid { margin-bottom: 8px; }
  .activity-content .metric-card { min-height: 64px; padding: 7px 12px; }
  .activity-content .metric-value { font-size: 22px; }
  .activity-content .metric-trend { display: none; }
  .carousel-window { min-height: 560px; }
  .carousel-view--a .quantile-panel :deep(.quantile-item) { min-height: 112px; }
  .carousel-view--a .quantile-panel :deep(.echart) { min-height: 86px; }
}
@media (max-width: 800px) { .abnormal-layout { grid-template-columns: 1fr; } }
</style>
