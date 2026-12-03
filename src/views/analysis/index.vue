<template>
  <el-container class="flight-page trajectory-page" direction="vertical">
    <el-header class="flight-header" height="82px">
      <div class="brand">
        <svg class="brand__icon" viewBox="0 0 48 48" aria-hidden="true">
          <path d="M43 20.5 28 14 18 3h-5l6 14-11 4-4-5H1l3 8-3 8h3l4-5 11 4-6 14h5l10-11 15-6.5c3-1 3-5 0-7Z" fill="currentColor" />
        </svg>
        <div>
          <h1>航空飞行轨迹实时分析系统</h1>
          <p>FLIGHT TRAJECTORY REAL-TIME ANALYSIS SYSTEM</p>
        </div>
      </div>
      <div class="header-status">
        <div class="status-item status-item--system">
          <span>系统状态</span>
          <!-- 点击状态标签可切换演示状态；真实项目中可由接口 systemStatusCode 驱动。 -->
          <el-dropdown
            class="system-status-dropdown-trigger"
            trigger="click"
            placement="bottom-end"
            @command="handleSystemStatusCommand"
          >
            <el-tag
              size="small"
              effect="dark"
              class="system-status-tag"
              :class="{ 'is-syncing': currentSystemStatus.code === 'syncing' }"
              :style="systemStatusStyle"
              :title="`${currentSystemStatus.description}，点击模拟其他状态`"
            >
              <i class="status-dot" />{{ currentSystemStatus.label }}<i class="el-icon-arrow-down status-arrow" />
            </el-tag>
            <el-dropdown-menu slot="dropdown" class="system-status-dropdown">
              <el-dropdown-item
                v-for="status in systemStatuses"
                :key="status.code"
                :command="status.code"
                :class="{ 'is-active': currentSystemStatus.code === status.code }"
              >
                <span class="status-option">
                  <i class="status-option__dot" :style="{ backgroundColor: status.color, boxShadow: `0 0 7px ${status.color}` }" />
                  <span>{{ status.label }}</span>
                  <small>{{ status.description }}</small>
                </span>
              </el-dropdown-item>
            </el-dropdown-menu>
          </el-dropdown>
        </div>
        <div class="status-item"><span>数据源</span><strong>ADS-B</strong></div>
        <div class="status-item"><span>刷新率</span><strong>1 Hz</strong></div>
      </div>
    </el-header>

    <el-container class="workspace">
      <el-aside class="track-sidebar" width="45%">
        <section class="table-section table-section--actual">
          <header class="section-heading">
            <div>
              <span class="section-heading__index">01</span>
              <h2>实际航迹</h2>
              <el-tag size="mini" type="info">{{ actualTracks.length }} 条</el-tag>
            </div>
            <span class="section-heading__hint">单击选择航迹</span>
          </header>
          <div class="table-wrap">
            <el-table
              ref="actualTable"
              v-loading="tableLoading"
              :data="actualTracks"
              height="100%"
              size="mini"
              row-key="id"
              highlight-current-row
              empty-text="暂无实际航迹"
              @current-change="handleActualChange"
            >
              <el-table-column prop="id" label="航迹序号" min-width="106" />
              <el-table-column prop="flightNo" label="航班号" min-width="82" />
              <el-table-column prop="altitude" label="高度" min-width="66" />
              <el-table-column label="状态" min-width="66" align="center">
                <template slot-scope="scope">
                  <span class="flight-state">{{ scope.row.status }}</span>
                </template>
              </el-table-column>
            </el-table>
          </div>
          <footer class="selection-line">
            <span>已选</span><strong>{{ selectedActualId || '未选择' }}</strong>
            <span v-if="selectedActual">{{ selectedActual.aircraft }} · {{ selectedActual.speed }}</span>
          </footer>
        </section>

        <section class="table-section table-section--classic">
          <header class="section-heading">
            <div>
              <span class="section-heading__index">02</span>
              <h2>经典航迹</h2>
              <el-tag size="mini" type="info">{{ classicTracks.length }} 条</el-tag>
            </div>
            <span class="section-heading__hint">可多选基准样本</span>
          </header>
          <div class="table-wrap">
            <el-table
              ref="classicTable"
              :data="classicTracks"
              height="100%"
              size="mini"
              row-key="id"
              empty-text="暂无经典航迹"
              @selection-change="handleClassicSelectionChange"
            >
              <!-- 经典航迹使用 Element UI 多选列，支持一次叠加多条基准航迹。 -->
              <el-table-column type="selection" width="42" reserve-selection />
              <el-table-column prop="id" label="经典航迹" min-width="106" />
              <el-table-column prop="scene" label="样本场景" min-width="126" />
              <el-table-column prop="points" label="数据点" min-width="66" align="right" />
              <el-table-column label="样本" min-width="56" align="center">
                <template><span class="sample-mark">CLS</span></template>
              </el-table-column>
            </el-table>
          </div>
          <footer class="selection-line">
            <span>已选 <strong>{{ selectedClassicIds.length }}</strong> 条</span>
            <span v-if="selectedClassicIds.length" :title="selectedClassicIds.join('、')">{{ selectedClassicIds.join('、') }}</span>
            <span v-else>未选择</span>
          </footer>
        </section>

        <section class="compare-panel">
          <div v-if="trajectory" class="compare-metrics" aria-live="polite">
            <div><span>平均偏差</span><strong>{{ trajectory.comparison.deviation }}</strong></div>
            <div><span>航迹相似度</span><strong>{{ trajectory.comparison.similarity }}</strong></div>
            <div><span>异常事件</span><strong>{{ trajectory.comparison.eventCount }} 处</strong></div>
          </div>
          <div v-else class="compare-placeholder">选择实际航迹和至少一条经典航迹后开始比对</div>
          <!-- 重要功能点：点击后模拟异步请求，返回数据交给独立图表组件自动更新。 -->
          <el-button
            class="compare-button"
            type="primary"
            icon="el-icon-data-analysis"
            :loading="comparing"
            :disabled="!selectedActualId || !selectedClassicIds.length"
            @click="handleCompare"
          >
            {{ comparing ? '正在请求比对数据' : '航迹比对' }}
          </el-button>
        </section>
      </el-aside>

      <el-main class="chart-workspace">
        <section class="chart-panel">
          <header class="chart-heading">
            <div class="chart-heading__title">
              <span class="live-indicator" />
              <div>
                <h2>航迹叠加分析</h2>
                <p>ACTUAL / CLASSIC TRAJECTORY COMPARISON</p>
              </div>
            </div>
            <div class="chart-heading__meta">
              <span v-if="trajectory">{{ trajectory.meta.scenario }}</span>
              <el-tag size="small" effect="plain"><i class="el-icon-refresh" /> 自动更新</el-tag>
            </div>
          </header>
          <div v-loading="comparing && !trajectory" class="chart-panel__body" element-loading-text="正在加载航迹数据">
            <flight-trajectory-chart
              ref="trajectoryChart"
              :trajectory="trajectory"
              :event-icon-size="42"
              :aircraft-icon-size="50"
              @point-click="handlePointClick"
            />
          </div>
          <footer class="chart-footer">
            <span><i class="el-icon-mouse" /> 悬浮事件标记或飞机查看详情</span>
            <span>图例支持显隐 · 图表随容器自适应</span>
          </footer>
        </section>
      </el-main>
    </el-container>
  </el-container>
</template>

<script>
import FlightTrajectoryChart from './components/FlightTrajectoryChart.vue'
import { getTrackTables, fetchTrajectoryComparison } from './mock/flightTrajectory'

// 统一维护状态文案与颜色，确保圆点、文字、标签和模拟菜单始终一致。
const SYSTEM_STATUSES = [
  { code: 'standby', label: '待机', color: '#94a3b8', background: 'rgba(148,163,184,.10)', description: '等待比对任务' },
  { code: 'syncing', label: '同步中', color: '#22d3ee', background: 'rgba(34,211,238,.10)', description: '正在请求数据' },
  { code: 'online', label: '在线', color: '#34d399', background: 'rgba(52,211,153,.10)', description: '系统运行正常' },
  { code: 'delayed', label: '数据延迟', color: '#facc15', background: 'rgba(250,204,21,.10)', description: '遥测数据延迟' },
  { code: 'busy', label: '服务繁忙', color: '#fb923c', background: 'rgba(251,146,60,.10)', description: '服务负载较高' },
  { code: 'warning', label: '告警', color: '#f87171', background: 'rgba(248,113,113,.10)', description: '存在异常告警' },
  { code: 'offline', label: '离线', color: '#64748b', background: 'rgba(100,116,139,.12)', description: '数据链路中断' }
]
const SYSTEM_STATUS_MAP = SYSTEM_STATUSES.reduce((map, status) => {
  map[status.code] = status
  return map
}, {})

export default {
  name: 'AnalysisPage',
  components: { FlightTrajectoryChart },
  data() {
    const tables = getTrackTables()
    return {
      actualTracks: tables.actualTracks,
      classicTracks: tables.classicTracks,
      selectedActualId: 'TRK-8842',
      selectedClassicIds: ['CLS-A021'],
      trajectory: null,
      comparing: false,
      tableLoading: false,
      requestSerial: 0,
      simulatedStatusCode: '',
      requestFailed: false,
      systemStatuses: SYSTEM_STATUSES
    }
  },
  computed: {
    selectedActual() {
      return this.actualTracks.find(item => item.id === this.selectedActualId)
    },
    currentSystemStatus() {
      // 请求状态优先级最高；手动模拟其次；默认展示最近一次接口状态。
      if (this.comparing) return SYSTEM_STATUS_MAP.syncing
      if (this.simulatedStatusCode) return SYSTEM_STATUS_MAP[this.simulatedStatusCode]
      if (this.requestFailed) return SYSTEM_STATUS_MAP.offline
      if (!this.trajectory) return SYSTEM_STATUS_MAP.standby
      const meta = this.trajectory.meta || {}
      return SYSTEM_STATUS_MAP[meta.systemStatusCode] || {
        ...SYSTEM_STATUS_MAP.standby,
        label: meta.systemStatus || '未知状态'
      }
    },
    systemStatusStyle() {
      const status = this.currentSystemStatus
      return {
        color: status.color,
        borderColor: `${status.color}33`,
        backgroundColor: status.background
      }
    }
  },
  mounted() {
    this.$nextTick(() => {
      this.$refs.actualTable.setCurrentRow(this.selectedActual)
      const defaultClassic = this.classicTracks.find(item => item.id === this.selectedClassicIds[0])
      if (defaultClassic) this.$refs.classicTable.toggleRowSelection(defaultClassic, true)
      // 演示页首次自动比对，确保打开即可看到效果；接入项目时可删除下一行。
      this.handleCompare(true)
    })
  },
  methods: {
    handleActualChange(row) {
      this.selectedActualId = row ? row.id : ''
    },
    handleClassicSelectionChange(rows) {
      this.selectedClassicIds = rows.map(row => row.id)
    },
    handleSystemStatusCommand(code) {
      if (!SYSTEM_STATUS_MAP[code]) return
      this.simulatedStatusCode = code
      this.requestFailed = false
      this.$message({
        type: 'info',
        message: `系统状态已模拟为“${SYSTEM_STATUS_MAP[code].label}”`,
        duration: 1600
      })
    },
    async handleCompare(silent = false) {
      if (!this.selectedActualId || !this.selectedClassicIds.length) {
        this.$message.warning('请先选择实际航迹和至少一条经典航迹')
        return
      }
      const serial = ++this.requestSerial
      // 新请求开始时退出演示状态，自动展示“同步中”，成功后采用接口状态。
      this.simulatedStatusCode = ''
      this.requestFailed = false
      this.comparing = true
      try {
        const result = await fetchTrajectoryComparison({
          actualId: this.selectedActualId,
          classicIds: this.selectedClassicIds.slice()
        })
        // 防止连续操作导致旧请求覆盖新结果。
        if (serial !== this.requestSerial) return
        this.trajectory = result
        if (!silent) this.$message.success(`${result.meta.scenario}完成，航迹图已更新`)
      } catch (error) {
        if (serial === this.requestSerial) this.requestFailed = true
        this.$message.error('航迹数据获取失败，请稍后重试')
      } finally {
        if (serial === this.requestSerial) this.comparing = false
      }
    },
    handlePointClick(event) {
      const detail = event.metrics ? event.metrics.map(item => `${item[0]} ${item[1]}`).join('；') : ''
      this.$message({ type: 'info', message: `${event.name}${detail ? `：${detail}` : ''}`, duration: 2400 })
    }
  }
}
</script>

<style scoped>
.flight-page { height: 100%; color: var(--text-primary); background: var(--surface-page); }
.flight-header { display: flex; align-items: center; justify-content: space-between; gap: 24px; padding: 0 28px; border-bottom: 1px solid var(--border-default); background: var(--surface-header); }
.brand { display: flex; align-items: center; gap: 16px; min-width: 0; }
.brand__icon { width: 42px; height: 42px; color: var(--accent-primary); filter: drop-shadow(0 0 8px rgba(34,211,238,.28)); transform: rotate(-8deg); }
.brand h1 { margin: 0 0 5px; font-size: 25px; line-height: 1.15; font-weight: 600; letter-spacing: .04em; }
.brand p { margin: 0; color: var(--text-tertiary); font: 10px/1.2 var(--font-data); letter-spacing: .12em; }
.header-status { display: flex; align-items: center; gap: 12px; flex-shrink: 0; }
.status-item { min-width: 136px; height: 42px; padding: 0 16px; display: flex; align-items: center; justify-content: space-between; gap: 14px; border: 1px solid var(--border-default); border-radius: 4px; background: var(--surface-control); font-size: 13px; }
.status-item > span { color: var(--text-secondary); }
.status-item strong { color: var(--text-primary); font-family: var(--font-data); font-weight: 500; }
.status-item--system { min-width: 184px; }
.system-status-dropdown-trigger { line-height: 1; }
.system-status-tag.el-tag { height: 26px; padding: 0 9px; display: inline-flex; align-items: center; border: 1px solid; border-radius: 4px; line-height: 24px; cursor: pointer; transition: color .18s ease, background-color .18s ease, border-color .18s ease; }
.status-dot { display: inline-block; flex: 0 0 7px; width: 7px; height: 7px; margin-right: 7px; border-radius: 50%; background: currentColor; box-shadow: 0 0 7px currentColor; }
.status-arrow { margin-left: 7px; font-size: 10px; opacity: .72; }
.system-status-tag.is-syncing .status-dot { animation: status-pulse 1.35s ease-in-out infinite; }
@keyframes status-pulse { 50% { opacity: .38; box-shadow: 0 0 2px currentColor; } }
.workspace { flex: 1; min-height: 0; }
.track-sidebar { display: flex; flex-direction: column; min-height: 0; border-right: 1px solid var(--border-default); background: var(--surface-sidebar); }
.table-section { display: flex; flex-direction: column; min-height: 0; padding: 18px 16px 0; border-bottom: 1px solid var(--border-default); }
.table-section--actual { flex: 1.08; }
.table-section--classic { flex: 1; }
.section-heading { height: 38px; display: flex; align-items: flex-start; justify-content: space-between; gap: 12px; }
.section-heading > div { display: flex; align-items: center; gap: 9px; }
.section-heading__index { color: var(--accent-primary); font: 11px var(--font-data); letter-spacing: .06em; }
.section-heading h2 { margin: 0; color: var(--text-primary); font-size: 16px; font-weight: 600; }
.section-heading__hint { color: var(--text-tertiary); font-size: 12px; }
.table-wrap { flex: 1; min-height: 0; border-top: 1px solid var(--border-strong); }
.selection-line { min-height: 42px; display: flex; align-items: center; gap: 8px; overflow: hidden; white-space: nowrap; color: var(--text-tertiary); font-size: 12px; }
.selection-line strong { color: var(--accent-primary); font-family: var(--font-data); font-weight: 500; }
.selection-line span:last-child { margin-left: auto; overflow: hidden; text-overflow: ellipsis; }
.flight-state { color: var(--text-secondary); }
.sample-mark { color: var(--color-classic); font: 10px var(--font-data); letter-spacing: .08em; }
.compare-panel { flex: 0 0 152px; padding: 16px; background: var(--surface-compare); }
.compare-metrics { display: grid; grid-template-columns: repeat(3, 1fr); margin-bottom: 15px; }
.compare-metrics > div { display: flex; flex-direction: column; gap: 6px; padding-left: 14px; border-left: 1px solid var(--border-default); }
.compare-metrics > div:first-child { padding-left: 0; border-left: 0; }
.compare-metrics span { color: var(--text-tertiary); font-size: 11px; }
.compare-metrics strong { color: var(--text-primary); font: 600 16px var(--font-data); }
.compare-placeholder { height: 45px; display: flex; align-items: center; color: var(--text-tertiary); font-size: 12px; }
.compare-button { width: 100%; height: 44px; font-size: 15px; font-weight: 600; letter-spacing: .12em; }
.chart-workspace { min-width: 0; min-height: 0; padding: 18px; overflow: hidden; }
.chart-panel { height: 100%; display: flex; flex-direction: column; border: 1px solid var(--border-default); border-radius: 5px; background: var(--surface-chart); overflow: hidden; }
.chart-heading { flex: 0 0 68px; display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 0 24px; border-bottom: 1px solid var(--border-default); background: var(--surface-chart-header); }
.chart-heading__title { display: flex; align-items: center; gap: 13px; }
.live-indicator { width: 8px; height: 8px; border-radius: 50%; background: var(--accent-primary); box-shadow: 0 0 0 5px rgba(34,211,238,.08), 0 0 10px rgba(34,211,238,.4); }
.chart-heading h2 { margin: 0 0 4px; font-size: 17px; font-weight: 600; }
.chart-heading p { margin: 0; color: var(--text-tertiary); font: 9px var(--font-data); letter-spacing: .11em; }
.chart-heading__meta { display: flex; align-items: center; gap: 14px; color: var(--text-tertiary); font-size: 12px; }
.chart-heading__meta .el-tag { background: transparent; border-color: var(--border-strong); color: var(--text-secondary); }
.chart-panel__body { flex: 1; min-height: 0; }
.chart-footer { flex: 0 0 34px; display: flex; align-items: center; justify-content: space-between; padding: 0 24px; border-top: 1px solid var(--border-default); color: var(--text-tertiary); font-size: 11px; }
.chart-footer i { margin-right: 5px; }
@media (max-width: 1280px) {
  .header-status .status-item { min-width: 112px; padding: 0 12px; }
  .header-status .status-item--system { min-width: 174px; }
  .brand h1 { font-size: 21px; }
}
@media (max-width: 900px) {
  .flight-page { height: auto; }
  .flight-header { height: auto !important; min-height: 82px; padding: 16px; align-items: flex-start; }
  .header-status { display: none; }
  .workspace { display: block; }
  .track-sidebar { width: 100% !important; height: 850px; border-right: 0; }
  .chart-workspace { height: 720px; padding: 12px; }
  .chart-heading__meta > span { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .live-indicator, .status-dot { box-shadow: none; }
  .system-status-tag.is-syncing .status-dot { animation: none; }
}
</style>
