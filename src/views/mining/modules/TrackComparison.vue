<template>
  <div class="comparison-page">
    <div class="toolbar">
      <span class="toolbar-label">目标类型</span><el-select v-model="targetType" style="width:112px"><el-option label="全部类型" value="全部"/><el-option label="飞机" value="飞机"/><el-option label="舰船" value="舰船"/></el-select>
      <el-input v-model="targetKeyword" prefix-icon="el-icon-search" clearable placeholder="搜索目标编号 / 模型" style="width:210px" />
      <span class="filter-hint"><i class="el-icon-info"></i>选中目标后自动分析最近似的经典航迹</span>
      <div class="toolbar-spacer"></div>
      <span class="selection-summary">已选经典航迹 <strong>{{ selectedClassic.length }}</strong> / {{ candidates.length }}</span>
      <el-button type="primary" icon="el-icon-sort" :loading="comparing" :disabled="!currentTarget || !selectedClassic.length" @click="runComparison">航迹比对</el-button>
    </div>

    <div class="comparison-layout">
      <div class="comparison-left">
        <panel-section title="目标选择列表" subtitle="点击表格行切换目标航迹" flush class="target-panel">
          <div class="comparison-table-wrap">
            <el-table ref="targetTable" :data="filteredTargets" highlight-current-row height="100%" @current-change="selectTarget">
              <el-table-column prop="trackId" label="目标编号" width="88"><template #default="{ row }"><strong class="mono target-id">{{ row.trackId }}</strong></template></el-table-column>
              <el-table-column prop="objectType" label="类型" width="58" />
              <el-table-column prop="model" label="模型" min-width="94" show-overflow-tooltip />
              <el-table-column prop="time" label="开始时间" min-width="140"><template #default="{ row }"><span class="mono">{{ row.time.slice(5) }}</span></template></el-table-column>
            </el-table>
          </div>
          <div v-if="currentTarget" class="target-summary"><span>活动时长 <strong>{{ currentTarget.duration }}</strong></span><span>航程 <strong>{{ currentTarget.rangeKm }} km</strong></span><span>状态 <strong class="text-success">统计就绪</strong></span></div>
        </panel-section>

        <panel-section title="最近似经典航迹" subtitle="勾选需要叠加比对的一个或多个模板" flush class="candidate-panel">
          <div class="comparison-table-wrap">
            <el-table ref="classicTable" :data="candidates" row-key="id" height="100%" @selection-change="selectedClassic = $event">
              <el-table-column type="selection" width="38" reserve-selection />
              <el-table-column label="经典航迹" min-width="160"><template #default="{ row }"><div class="candidate-name">{{ row.name }}</div><small>{{ row.subtype }} · {{ row.rangeKm }} km</small></template></el-table-column>
              <el-table-column label="相似度" width="92" align="right"><template #default="{ row }"><strong :class="row.similarity >= 90 ? 'text-success' : 'text-primary'">{{ row.similarity }}%</strong><div class="similarity-track"><i :style="{ width: row.similarity + '%' }"></i></div></template></el-table-column>
            </el-table>
          </div>
          <div v-if="candidates[0]" class="candidate-description"><i class="el-icon-document"></i>{{ candidates[0].description }}</div>
        </panel-section>
      </div>

      <panel-section title="航迹比对地图" :subtitle="currentTarget ? `${currentTarget.trackId} · ${currentTarget.model} · ${currentTarget.time}` : '请选择目标航迹'" class="map-panel">
        <template #actions><span v-if="compared" class="status-tag success">比对结果已生成</span><span v-else class="status-tag off">等待比对</span></template>
        <div class="map-toolbar">
          <el-checkbox v-model="layers.target">目标航迹</el-checkbox>
          <el-checkbox v-model="layers.classic">经典航迹</el-checkbox>
          <el-checkbox v-model="layers.orbits">盘旋阵位</el-checkbox>
          <div class="toolbar-spacer"></div>
          <el-button icon="el-icon-aim" @click="$refs.comparisonMap.resetView()">复位视图</el-button>
        </div>
        <comparison-map ref="comparisonMap" :visible="compared" :classic-count="comparedClassicCount" :show-target="layers.target" :show-classic="layers.classic" :show-orbits="layers.orbits" />
        <div class="map-footer">
          <div class="legend-row"><span><i class="legend-line" style="background:#4d8dff"></i>选中目标航迹</span><span><i class="legend-line" style="background:#62cf71"></i>经典航迹</span><span><i class="legend-circle"></i>来源航迹盘旋阵位</span></div>
          <span class="map-scale">地理坐标：WGS 84</span>
        </div>
        <div class="comparison-result" :class="{ muted: !compared }">
          <div><span>最高相似度</span><strong>{{ compared && candidates[0] ? candidates[0].similarity + '%' : '—' }}</strong></div>
          <div><span>叠加经典航迹</span><strong>{{ compared ? comparedClassicCount + ' 条' : '—' }}</strong></div>
          <div><span>识别盘旋阵位</span><strong>{{ compared ? '2 处' : '—' }}</strong></div>
          <div><span>平均空间偏差</span><strong>{{ compared ? '3.8 km' : '—' }}</strong></div>
        </div>
      </panel-section>
    </div>
  </div>
</template>

<script>
import PanelSection from '../components/PanelSection.vue'
import ComparisonMap from '../components/ComparisonMap.vue'
import { compareTargets, classicTemplatesSeed } from '../mock/classic'
export default {
  name: 'TrackComparison', components: { PanelSection, ComparisonMap },
  data() {
    return { targets: compareTargets, targetType: '全部', targetKeyword: '', currentTarget: null, candidates: [], selectedClassic: [], comparing: false, compared: false, comparedClassicCount: 1, layers: { target: true, classic: true, orbits: true } }
  },
  computed: {
    filteredTargets() {
      const key = this.targetKeyword.trim().toLowerCase()
      return this.targets.filter(item => (this.targetType === '全部' || item.objectType === this.targetType) && (!key || item.trackId.toLowerCase().includes(key) || item.model.toLowerCase().includes(key)))
    }
  },
  mounted() {
    this.$nextTick(() => { if (this.filteredTargets.length) this.$refs.targetTable.setCurrentRow(this.filteredTargets[0]) })
  },
  methods: {
    selectTarget(row) {
      if (!row) return
      this.currentTarget = row; this.compared = false
      // 根据目标类型筛选模板，并附加模拟 DTW 相似度；对应 API-20。
      let pool = classicTemplatesSeed.filter(item => item.objectType === row.objectType)
      if (pool.length < 3) pool = [...pool, ...classicTemplatesSeed.filter(item => item.objectType !== row.objectType)]
      this.candidates = pool.slice(0, 3).map((item, index) => ({ ...item, similarity: [94, 86, 73][index] - (row.trackId === 'T-1003' ? 4 : 0) }))
      this.selectedClassic = []
      this.$nextTick(() => { if (this.candidates[0]) this.$refs.classicTable.toggleRowSelection(this.candidates[0], true) })
    },
    runComparison() {
      this.comparing = true
      // 模拟 API-21：提交目标 ID 和勾选的经典航迹 ID，返回三类地图叠加数据。
      setTimeout(() => {
        this.comparing = false; this.comparedClassicCount = this.selectedClassic.length; this.compared = true
        this.$message.success(`比对完成，已叠加 ${this.comparedClassicCount} 条经典航迹`)
      }, 750)
    }
  }
}
</script>

<style scoped>
.selection-summary { color: #8f9cad; font-size: 11px; }.selection-summary strong { color: #79a9ff; font: 16px Consolas,monospace; }
.comparison-layout { display: grid; grid-template-columns: minmax(430px,.9fr) minmax(0,1.55fr); gap: 16px; align-items: stretch; flex: 1 1 0; min-height: 590px; }
.comparison-left { min-width: 0; min-height: 0; display: flex; flex-direction: column; }
.comparison-left > .panel { min-height: 0; }
.target-panel { flex: 0 0 42%; }
.candidate-panel { flex: 1 1 auto; margin-bottom: 0; }
.target-panel :deep(.panel-flush-body), .candidate-panel :deep(.panel-flush-body) { display: flex; flex-direction: column; min-height: 0; }
.comparison-table-wrap { flex: 1 1 auto; min-height: 150px; }
.target-id { color: #cfe0f8; font-weight: 500; }
.target-summary { height: 43px; flex-shrink: 0; display: flex; align-items: center; justify-content: space-around; border-top: 1px solid #2a3a52; background: #172235; color: #7e8999; font-size: 10px; }
.target-summary strong { color: #b7c3d3; font-weight: 500; margin-left: 4px; }
.candidate-name { color: #d9e3f0; font-size: 11px; white-space: normal; }.el-table small { color: #7e8999; font-size: 10px; }.similarity-track { height: 3px; background: #2b3b51; margin-top: 4px; border-radius: 2px; }.similarity-track i { display: block; height: 100%; background: #4d8dff; }
.candidate-description { min-height: 45px; flex-shrink: 0; border-top: 1px solid #2a3a52; padding: 10px 12px; color: #8f9cad; font-size: 10px; line-height: 1.6; }.candidate-description i { color: #6b91cb; margin-right: 6px; }
.map-panel { height: 100%; min-height: 0; margin-bottom: 0; }
.map-panel :deep(.panel-body) { padding: 12px; display: flex; flex-direction: column; min-height: 0; }
.map-toolbar { display: flex; align-items: center; flex-shrink: 0; gap: 18px; margin-bottom: 10px; }.map-toolbar .el-button { height: 28px; font-size: 11px; }.map-toolbar :deep(.el-checkbox__label) { font-size: 11px; padding-left: 6px; }
.map-footer { display: flex; align-items: center; flex-shrink: 0; justify-content: space-between; gap: 12px; margin-top: 10px; }.map-scale { color: #6f7d91; font-size: 10px; white-space: nowrap; }
.comparison-result { display: grid; grid-template-columns: repeat(4,1fr); flex-shrink: 0; gap: 1px; background: #2a3a52; border: 1px solid #2a3a52; border-radius: 4px; overflow: hidden; margin-top: 12px; }.comparison-result > div { background: #192438; padding: 9px 12px; display: flex; flex-direction: column; }.comparison-result span { color: #7e8999; font-size: 10px; }.comparison-result strong { color: #dce8f7; font: 16px Consolas,monospace; margin-top: 2px; }.comparison-result.muted strong { color: #637186; }
@container module (max-width:950px) {
  .comparison-layout { grid-template-columns: 1fr; flex: none; }
  .comparison-left { min-height: 620px; }
  .map-panel { height: 640px; }
}
@container module (max-width:680px) {
  .map-footer { align-items: flex-start; flex-direction: column; }
  .comparison-result { grid-template-columns: repeat(2,1fr); }
}
@media(max-width:950px) { .comparison-layout { grid-template-columns: 1fr; flex: none; } }
</style>
