<template>
  <div class="maintenance-page">
    <div class="metric-grid">
      <div class="metric-card"><div class="metric-label">待维护航迹信息<i class="el-icon-warning-outline"></i></div><div class="metric-value">{{ stats.unprocessedSubCategoryCount }}<small>项</small></div><div class="metric-trend"><span class="warn">较昨日新增 2 项</span></div></div>
      <div class="metric-card"><div class="metric-label">近 {{ scanDays }} 日航迹总量<i class="el-icon-data-line"></i></div><div class="metric-value">{{ stats.periodTrackCount }}<small>条</small></div><div class="metric-trend"><span class="up">↑ 8.6%</span> 较前 {{ scanDays }} 日</div></div>
      <div class="metric-card"><div class="metric-label">模型映射完成率<i class="el-icon-circle-check"></i></div><div class="metric-value">{{ matchedRatioPercent }}<small>%</small></div><div class="metric-trend">已建立 {{ 126 + aliasCount }} 条别名映射</div></div>
      <div class="metric-card"><div class="metric-label">已处理统计日期<i class="el-icon-calendar"></i></div><div class="metric-value">{{ processedDateParts.done }}<small>/ {{ processedDateParts.total }} 天</small></div><div class="metric-trend">最近处理：11 月 30 日</div></div>
    </div>

    <div class="toolbar">
      <span class="toolbar-label">扫描时段</span>
      <el-select v-model="scanDays" style="width:118px"><el-option :value="7" label="近 7 天"/><el-option :value="14" label="近 14 天"/><el-option :value="30" label="近 30 天"/></el-select>
      <el-button type="primary" icon="el-icon-search" :loading="scanning" @click="scanUnmatched">扫描</el-button>
      <span class="filter-hint" v-if="lastScan"><i class="el-icon-time"></i>{{ lastScan }}</span>
      <div class="toolbar-spacer"></div>
      <el-button icon="el-icon-document" @click="openIgnoreDialog">忽略记录 <span class="text-muted">({{ ignored.length }})</span></el-button>
      <el-button type="primary" plain icon="el-icon-download" :disabled="!selectedRows.length" @click="exportWorkOrders">导出选中工单 <span v-if="selectedRows.length">({{ selectedRows.length }})</span></el-button>
    </div>

    <panel-section title="按天统计处理" subtitle="需维护占比超过 10% 时，提示统计价值可能不足" class="daily-panel">
      <!-- 离线统计标识暂时不需要，先注释
      <template #actions><span class="status-tag info">离线统计 · T+1</span></template>
      -->
      <el-table :data="dailyStats" stripe :row-class-name="dailyRowClass">
        <el-table-column prop="date" label="统计日期" min-width="125"><template #default="{ row }"><span class="mono">{{ row.date }}</span></template></el-table-column>
        <el-table-column prop="seaCount" label="海面目标航迹" min-width="125" align="right"><template #default="{ row }">{{ row.status === 'unprocessed' ? '—' : row.seaCount + ' 条' }}</template></el-table-column>
        <el-table-column label="海面需维护占比" min-width="135" align="right"><template #default="{ row }"><span :class="ratioClass(row.seaRatio)">{{ formatRatio(row.seaRatio) }}</span></template></el-table-column>
        <el-table-column prop="airCount" label="空中目标航迹" min-width="125" align="right"><template #default="{ row }">{{ row.status === 'unprocessed' ? '—' : row.airCount + ' 条' }}</template></el-table-column>
        <el-table-column label="空中需维护占比" min-width="135" align="right"><template #default="{ row }"><span :class="ratioClass(row.airRatio)">{{ formatRatio(row.airRatio) }}</span></template></el-table-column>
        <!-- 处理状态、操作两列暂时不需要，先注释
        <el-table-column label="处理状态" min-width="100"><template #default="{ row }"><span :class="['status-tag', statusMeta(row.status).type]">{{ statusMeta(row.status).text }}</span></template></el-table-column>
        <el-table-column label="操作" width="110" fixed="right"><template #default="{ row }"><el-button size="mini" :type="row.status === 'unprocessed' ? 'primary' : 'default'" :loading="row.status === 'processing'" @click="processDay(row)">{{ row.status === 'unprocessed' ? '处理当天' : '重新处理' }}</el-button></template></el-table-column>
        -->
      </el-table>
    </panel-section>

    <div class="maintenance-workspace">
      <panel-section title="模型树" subtitle="选择 2 级或 3 级节点作为别名归属" class="tree-panel">
        <el-input v-model="treeKeyword" prefix-icon="el-icon-search" clearable placeholder="搜索模型节点" style="margin-bottom:12px" />
        <div class="tree-scroll" v-loading="treeLoading">
          <el-tree ref="modelTree" :data="modelTree" node-key="id" default-expand-all highlight-current :props="{ label: 'label', children: 'children' }" :filter-node-method="filterTreeNode" @node-click="selectTreeNode" />
        </div>
        <div class="tree-selection">
          <span>当前归属节点</span>
          <strong v-if="selectedNode"><i class="el-icon-link"></i> {{ selectedNode.label }}<small>{{ selectedNode.level === 2 ? '子类型' : '模型名' }}</small></strong>
          <em v-else>请选择子类型或模型名</em>
        </div>
      </panel-section>

      <panel-section title="待维护清单" subtitle="融合航迹中无法与模型树对应的子类型 / 模型名" class="unmatched-panel">
        <template #actions><el-input v-model="unmatchedKeyword" prefix-icon="el-icon-search" clearable placeholder="筛选名称 / 批号" style="width:210px" /></template>
        <div class="unmatched-table-wrap">
          <el-table v-loading="unmatchedLoading" :data="filteredUnmatched" stripe height="100%" @selection-change="selectedRows = $event">
            <el-table-column type="selection" width="42" />
            <el-table-column prop="name" label="未对应名称" min-width="130"><template #default="{ row }"><strong class="mono unmatched-name">{{ row.name }}</strong></template></el-table-column>
            <el-table-column prop="count" label="出现次数" width="90" align="right" sortable><template #default="{ row }">{{ row.count }} 次</template></el-table-column>
            <el-table-column prop="lastTime" label="最近出现时间" min-width="160"><template #default="{ row }"><span class="mono">{{ row.lastTime }}</span></template></el-table-column>
            <el-table-column prop="lastBatchNo" label="最近出现批号" min-width="120"><template #default="{ row }"><span class="mono">{{ row.lastBatchNo }}</span></template></el-table-column>
            <el-table-column label="操作" width="150" fixed="right"><template #default="{ row }"><button class="link-button" @click="openAliasDialog(row)">作为别名</button><button class="link-button danger" @click="ignoreItem(row)">忽略</button></template></el-table-column>
          </el-table>
        </div>
        <div class="table-footer"><span>共 {{ filteredUnmatched.length }} 项未对应信息</span><span><i class="el-icon-info"></i> 别名设置后，后续统计将自动归入对应模型节点</span></div>
      </panel-section>
    </div>

    <el-dialog title="确认别名映射" :visible.sync="aliasDialogVisible" width="480px" append-to-body>
      <div v-if="aliasTarget" class="alias-confirm">
        <p>将未对应名称映射至当前选中的模型节点：</p>
        <div class="alias-flow"><strong>{{ aliasTarget.name }}</strong><i class="el-icon-right"></i><strong class="text-primary">{{ selectedNode && selectedNode.label }}</strong></div>
        <el-alert title="保存后，新航迹统计将按此映射归一模型名称。" type="info" :closable="false" show-icon />
      </div>
      <template #footer><el-button @click="aliasDialogVisible=false">取消</el-button><el-button type="primary" :loading="aliasSaving" @click="confirmAlias">确认映射</el-button></template>
    </el-dialog>

    <el-dialog title="忽略记录" :visible.sync="ignoreDialogVisible" width="720px" append-to-body>
      <el-input v-model="ignoreKeyword" prefix-icon="el-icon-search" clearable placeholder="按名称筛选" style="width:240px;margin-bottom:14px" />
      <el-table v-loading="ignoredLoading" :data="filteredIgnored" stripe max-height="320">
        <el-table-column prop="unmatchedName" label="名称" min-width="160" />
        <el-table-column prop="ignoreTimes" label="忽略次数" width="100" align="right" />
        <el-table-column prop="updateTime" label="最近忽略时间" min-width="180"><template #default="{ row }"><span class="mono">{{ row.updateTime }}</span></template></el-table-column>
        <el-table-column label="操作" width="90"><template #default="{ row }"><button class="link-button" @click="revokeIgnore(row)">撤销忽略</button></template></el-table-column>
      </el-table>
      <template #footer><span class="dialog-footnote">撤销后，该名称将重新进入待维护清单</span><el-button @click="ignoreDialogVisible=false">关闭</el-button></template>
    </el-dialog>
  </div>
</template>

<script>
import PanelSection from '../components/PanelSection.vue'
import { fetchModelTree, fetchUnmatchedList, saveAliasMapping, fetchIgnoredList, ignoreUnmatched, revokeIgnore as revokeIgnoreApi, fetchTrackInfoStats } from '@/api/mining/maintenance'
import { downloadCsv } from '../utils'

export default {
  name: 'TrackMaintenance',
  components: { PanelSection },
  data() {
    return {
      scanDays: 7, scanning: false, lastScan: '',
      // 顶部四项统计指标，来自 trackInfoStats 接口
      stats: { unprocessedSubCategoryCount: 0, periodTrackCount: 0, modelNameMatchedRatio: 0, processedStatDateRatio: '0/0' },
      modelTree: [], treeLoading: false,
      unmatched: [], unmatchedLoading: false,
      ignored: [], ignoredLoading: false,
      dailyStats: [],
      selectedRows: [], selectedNode: null, treeKeyword: '', unmatchedKeyword: '', ignoreKeyword: '',
      aliasDialogVisible: false, aliasTarget: null, aliasSaving: false, ignoreDialogVisible: false, aliasCount: 0
    }
  },
  computed: {
    filteredUnmatched() {
      const key = this.unmatchedKeyword.trim().toLowerCase()
      return this.unmatched.filter(item => !key || item.name.toLowerCase().includes(key) || item.lastBatchNo.toLowerCase().includes(key))
    },
    filteredIgnored() {
      const key = this.ignoreKeyword.trim().toLowerCase()
      return this.ignored.filter(item => !key || item.unmatchedName.toLowerCase().includes(key))
    },
    // 接口返回 0~1 小数，换算为百分数展示
    matchedRatioPercent() {
      return (Number(this.stats.modelNameMatchedRatio || 0) * 100).toFixed(1)
    },
    // '3/4' → { done: '3', total: '4' }
    processedDateParts() {
      const [done = '0', total = '0'] = String(this.stats.processedStatDateRatio || '0/0').split('/')
      return { done, total }
    }
  },
  watch: {
    treeKeyword(value) { this.$refs.modelTree.filter(value) },
    unmatched: { immediate: true, handler(value) { this.$emit('maintenance-count', value.length) } }
  },
  created() {
    this.loadModelTree()
    this.loadUnmatched()
    this.loadIgnored()
    // 进入页面默认按当前扫描时段（近 7 天）拉取统计总览
    this.loadStats()
  },
  methods: {
    // 顶部四项指标 + 按天统计列表；占比为 0~1 小数，统一换算成百分数后交给展示层。
    async loadStats() {
      try {
        const res = await fetchTrackInfoStats({ days: this.scanDays })
        const data = res.data || {}
        this.stats = {
          unprocessedSubCategoryCount: data.unprocessedSubCategoryCount || 0,
          periodTrackCount: data.periodTrackCount || 0,
          modelNameMatchedRatio: data.modelNameMatchedRatio || 0,
          processedStatDateRatio: data.processedStatDateRatio || '0/0'
        }
        this.dailyStats = (data.dailyStats || []).map(item => ({
          ...item,
          seaRatio: item.seaRatio == null ? null : Number((item.seaRatio * 100).toFixed(1)),
          airRatio: item.airRatio == null ? null : Number((item.airRatio * 100).toFixed(1))
        }))
      } catch (e) {
        // 错误提示已由 request.js 拦截器统一处理
      }
    },
    async loadModelTree() {
      this.treeLoading = true
      try {
        const res = await fetchModelTree()
        this.modelTree = res.data || []
      } catch (e) {
        // 错误提示已由 request.js 拦截器统一处理
      } finally {
        this.treeLoading = false
      }
    },
    async loadUnmatched() {
      this.unmatchedLoading = true
      try {
        const res = await fetchUnmatchedList()
        this.unmatched = res.data || []
      } catch (e) {
        // 错误提示已由 request.js 拦截器统一处理
      } finally {
        this.unmatchedLoading = false
      }
    },
    async loadIgnored() {
      this.ignoredLoading = true
      try {
        const res = await fetchIgnoredList()
        this.ignored = res.data || []
      } catch (e) {
        // 错误提示已由 request.js 拦截器统一处理
      } finally {
        this.ignoredLoading = false
      }
    },
    filterTreeNode(value, data) { return !value || data.label.toLowerCase().includes(value.toLowerCase()) },
    selectTreeNode(data) {
      if (data.level === 1) { this.$message.info('请选择子类型（2 级）或模型名（3 级）节点'); return }
      this.selectedNode = data
      this.$refs.modelTree.setCurrentKey(data.id)
    },
    // 点击扫描：按所选时段重新拉取统计总览与待维护清单。
    async scanUnmatched() {
      this.scanning = true
      try {
        await Promise.all([this.loadStats(), this.loadUnmatched()])
        this.lastScan = `已扫描近 ${this.scanDays} 天 · 刚刚更新`
        this.$message.success(`扫描完成，发现 ${this.stats.unprocessedSubCategoryCount} 项待维护信息`)
      } finally {
        this.scanning = false
      }
    },
    openAliasDialog(row) {
      if (!this.selectedNode) { this.$message.warning('请先在左侧模型树中选择子类型或模型名节点'); return }
      this.aliasTarget = row
      this.aliasDialogVisible = true
    },
    // 接口入参约定：modelName 模型名称（选中树节点），alias 别名（未对应名称），source 批号（该行 lastBatchNo）。
    async confirmAlias() {
      this.aliasSaving = true
      try {
        await saveAliasMapping({
          modelName: this.selectedNode.label,
          alias: this.aliasTarget.name,
          source: this.aliasTarget.lastBatchNo
        })
        this.unmatched = this.unmatched.filter(item => item.name !== this.aliasTarget.name)
        this.aliasCount += 1
        this.$message.success(`已将 ${this.aliasTarget.name} 映射为 ${this.selectedNode.label} 的别名`)
        this.aliasDialogVisible = false
        this.aliasTarget = null
      } catch (e) {
        // 错误提示已由 request.js 拦截器统一处理
      } finally {
        this.aliasSaving = false
      }
    },
    // 后端待维护清单为全量数据（忽略后接口不会移除该项），成功后本地移除该行并同步忽略记录。
    ignoreItem(row) {
      this.$confirm(`忽略“${row.name}”后，它将不再出现在待维护清单中。`, '确认忽略', { confirmButtonText: '确认忽略', cancelButtonText: '取消', type: 'warning' }).then(async () => {
        await ignoreUnmatched({ unmatchedName: row.name })
        this.unmatched = this.unmatched.filter(item => item.name !== row.name)
        this.$message.success(`已忽略 ${row.name}`)
        this.loadIgnored()
      }).catch(() => {
        // 取消操作或接口失败（失败提示已由 request.js 拦截器统一处理）
      })
    },
    // 撤销成功后重新拉取忽略记录与待维护清单，与后端数据保持一致。
    async revokeIgnore(row) {
      try {
        await revokeIgnoreApi({ unmatchedName: row.unmatchedName })
        this.$message.success(`已撤销对 ${row.unmatchedName} 的忽略`)
        this.loadIgnored()
        this.loadUnmatched()
      } catch (e) {
        // 错误提示已由 request.js 拦截器统一处理
      }
    },
    openIgnoreDialog() {
      this.ignoreDialogVisible = true
      this.loadIgnored()
    },
    exportWorkOrders() {
      // 业务要求每个待建模型导出独立 CSV；BOM 保证 Excel 打开中文不乱码。
      this.selectedRows.forEach((row, index) => setTimeout(() => downloadCsv(`新建模型工单_${row.name}.csv`, [
        ['航迹开始时间', '航迹结束时间', '批号', '待建模型名'], [row.start, row.end, row.lastBatchNo, row.name]
      ]), index * 180))
      this.$message.success(`正在导出 ${this.selectedRows.length} 个 CSV 工单`)
    },
    processDay(row) {
      row.status = 'processing'
      // 模拟 API-09 异步统计任务，完成后回填统计中间值。
      setTimeout(() => {
        row.status = 'processed'
        if (!row.seaCount) { row.seaCount = 112; row.airCount = 78; row.seaRatio = 4.5; row.airRatio = 5.1 }
        this.$message.success(`${row.date} 航迹统计处理完成`)
      }, 1100)
    },
    statusMeta(status) { return { processed: { text: '已处理', type: 'success' }, unprocessed: { text: '未处理', type: 'off' }, processing: { text: '处理中', type: 'info' } }[status] },
    formatRatio(value) { return value === null ? '—' : `${value.toFixed(1)}%` },
    ratioClass(value) { return value >= 10 ? 'text-warning' : '' },
    dailyRowClass({ row }) { return Math.max(row.seaRatio || 0, row.airRatio || 0) >= 10 ? 'warning-row' : '' }
  }
}
</script>

<style scoped>
.maintenance-page { min-height: 0; }
.daily-panel { flex-shrink: 0; }
.daily-panel :deep(.panel-body) { padding: 10px 12px 12px; }
.daily-panel :deep(.el-table th.el-table__cell), .daily-panel :deep(.el-table td.el-table__cell) { padding: 5px 0; }
.daily-panel :deep(.el-button--mini) { height: 28px; padding: 0 10px; }
.maintenance-workspace { display: grid; grid-template-columns: 280px minmax(0,1fr); gap: 16px; align-items: stretch; flex: 1 1 340px; min-height: 340px; }
.maintenance-workspace > .panel { height: 100%; margin-bottom: 0; min-height: 0; }
.tree-panel :deep(.panel-body), .unmatched-panel :deep(.panel-body) { display: flex; flex-direction: column; overflow: hidden; }
.tree-scroll { flex: 1 1 auto; min-height: 120px; overflow: auto; padding-right: 4px; }
.tree-selection { flex-shrink: 0; border-top: 1px solid #2a3a52; margin-top: 10px; padding-top: 10px; display: flex; flex-direction: column; gap: 5px; font-size: 11px; color: #7e8999; }
.tree-selection strong { color: #79a9ff; font-weight: 500; display: flex; align-items: center; gap: 6px; }
.tree-selection small { color: #8c99aa; border: 1px solid #354965; border-radius: 3px; padding: 0 5px; margin-left: auto; font-weight: 400; }
.tree-selection em { font-style: normal; color: #a6b0bf; }
.unmatched-table-wrap { flex: 1 1 auto; min-height: 180px; }
.unmatched-name { color: #dfe8f5; font-weight: 500; }
.table-footer { flex-shrink: 0; display: flex; justify-content: space-between; gap: 12px; color: #7e8999; font-size: 11px; padding-top: 10px; }
.alias-confirm p { margin: 0 0 15px; color: #a6b0bf; }
.alias-flow { display: flex; align-items: center; justify-content: center; gap: 24px; background: #141d2e; border: 1px solid #2a3a52; padding: 20px; margin-bottom: 16px; border-radius: 4px; }
.alias-flow strong { font-size: 16px; }
.alias-flow i { color: #6c7e96; }
.dialog-footnote { float: left; color: #7e8999; font-size: 11px; line-height: 32px; }
:deep(.el-alert--info.is-light) { background: rgba(30,111,255,.08); color: #8db6fb; }
@container module (max-width: 800px) {
  .maintenance-workspace { grid-template-columns: 1fr; flex: none; }
  .tree-panel { height: 390px; }
  .unmatched-panel { height: 390px; }
}
@container module (max-width: 680px) {
  .table-footer { flex-direction: column; gap: 4px; }
}
@media (max-height: 1040px) and (min-width: 1101px) {
  .maintenance-page .metric-card { min-height: 64px; padding: 7px 12px; }
  .maintenance-page .metric-value { font-size: 22px; }
  .maintenance-page .metric-trend { display: none; }
  .daily-panel :deep(.panel-body) { padding: 8px 10px 10px; }
  .daily-panel :deep(.el-table th.el-table__cell), .daily-panel :deep(.el-table td.el-table__cell) { padding: 3px 0; }
  .daily-panel :deep(.el-button--mini) { height: 24px; padding: 0 9px; }
  .maintenance-workspace { flex-basis: 280px; min-height: 280px; }
}
@media (max-width: 800px) { .maintenance-workspace { grid-template-columns: 1fr; flex: none; } }
</style>
