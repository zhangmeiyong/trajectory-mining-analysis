<template>
  <div class="classic-page">
    <div class="metric-grid">
      <div class="metric-card"><div class="metric-label">经典航迹模板<i class="el-icon-collection"></i></div><div class="metric-value">{{ templates.length }}<small>个</small></div><div class="metric-trend">覆盖 {{ patternCount }} 类活动模式</div></div>
      <div class="metric-card"><div class="metric-label">参与聚类航迹<i class="el-icon-data-analysis"></i></div><div class="metric-value">574<small>条</small></div><div class="metric-trend">历史统计中间值</div></div>
      <div class="metric-card"><div class="metric-label">本月新增模板<i class="el-icon-plus"></i></div><div class="metric-value">{{ 3 + generatedCount }}<small>个</small></div><div class="metric-trend"><span class="up">模型覆盖持续完善</span></div></div>
      <div class="metric-card"><div class="metric-label">平均聚类置信度<i class="el-icon-medal"></i></div><div class="metric-value">87.7<small>%</small></div><div class="metric-trend">DTW 相似度 + 密度聚类</div></div>
    </div>

    <div class="toolbar">
      <span class="toolbar-label">对象类型</span><el-select v-model="filters.objectType" style="width:112px"><el-option label="全部类型" value="全部"/><el-option label="飞机" value="飞机"/><el-option label="舰船" value="舰船"/></el-select>
      <span class="toolbar-label">模型</span><el-select v-model="filters.model" style="width:140px"><el-option label="全部模型" value="全部"/><el-option label="XX 型" value="XX 型"/><el-option label="YY 型" value="YY 型"/><el-option label="护卫舰" value="护卫舰"/></el-select>
      <span class="toolbar-label">统计时段</span><el-select v-model="filters.period" style="width:120px"><el-option label="近 30 天" value="30"/><el-option label="近 90 天" value="90"/><el-option label="近 1 年" value="365"/></el-select>
      <el-button type="primary" icon="el-icon-magic-stick" @click="startCluster">开始聚类</el-button>
      <div class="toolbar-spacer"></div>
      <el-input v-model="keyword" prefix-icon="el-icon-search" clearable placeholder="搜索模板名称" style="width:190px" />
      <el-select v-model="filters.patternType" clearable placeholder="全部模式" style="width:132px"><el-option v-for="type in patternTypes" :key="type" :label="type" :value="type"/></el-select>
    </div>

    <panel-section title="经典航迹模板库" :subtitle="`已筛选 ${filteredTemplates.length} 个模板 · 聚类结果经命名标注后可长期复用`" class="template-library">
      <template #actions><div class="view-note"><span class="pulse-dot"></span>模板库已同步</div></template>
      <div v-if="filteredTemplates.length" class="template-grid">
        <article v-for="item in filteredTemplates" :key="item.id" class="template-card">
          <div class="template-top"><span class="pattern-tag">{{ item.patternType }}</span><span class="confidence"><i></i>置信度 {{ item.confidence }}%</span></div>
          <h3>{{ item.name }}</h3>
          <p>{{ item.description }}</p>
          <div class="route-preview">
            <svg viewBox="0 0 260 90" preserveAspectRatio="none" aria-label="航迹模式缩略图">
              <defs><pattern :id="'grid-' + item.id" width="26" height="22.5" patternUnits="userSpaceOnUse"><path d="M 26 0 L 0 0 0 22.5" fill="none" stroke="#2a3a52" stroke-width="0.6"/></pattern></defs>
              <rect width="260" height="90" :fill="'url(#grid-' + item.id + ')'" />
              <polyline :points="item.points" fill="none" :stroke="item.color" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" />
              <circle cx="8" :cy="item.points.split(' ')[0].split(',')[1]" r="3" fill="#62cf71"/><circle cx="252" :cy="item.points.split(' ').slice(-1)[0].split(',')[1]" r="3" :fill="item.color"/>
            </svg>
            <span class="route-start">起</span><span class="route-end">终</span>
          </div>
          <div class="template-specs"><span><small>对象</small>{{ item.objectType }} · {{ item.subtype }}</span><span><small>航程</small><b class="mono">{{ item.rangeKm }}</b> km</span><span><small>样本</small>{{ item.samples }} 条</span></div>
          <footer><span>更新于 {{ item.updatedAt }}</span><div><button class="link-button" @click="showDetail(item)">查看详情</button><button class="link-button" @click="openEdit(item)">命名标注</button></div></footer>
        </article>
      </div>
      <div v-else class="empty-state"><i class="el-icon-folder-opened"></i><p>没有符合当前筛选条件的模板</p><el-button @click="resetFilters">重置筛选</el-button></div>
    </panel-section>

    <el-dialog title="典型航迹聚类任务" :visible.sync="clusterDialogVisible" width="500px" :close-on-click-modal="false" :show-close="!clustering" append-to-body>
      <div class="cluster-progress">
        <div class="cluster-orbit" :class="{ running: clustering }"><i class="el-icon-share"></i></div>
        <h3>{{ clustering ? '正在分析历史航迹特征' : '聚类任务已完成' }}</h3>
        <p>{{ clusterStep }}</p>
        <el-progress :percentage="clusterProgress" :stroke-width="8" :show-text="true" />
        <div class="cluster-steps"><span :class="{done:clusterProgress>=25}">读取统计中间值</span><span :class="{done:clusterProgress>=55}">DTW 特征计算</span><span :class="{done:clusterProgress>=85}">密度聚类</span><span :class="{done:clusterProgress>=100}">生成模板</span></div>
      </div>
      <template #footer><el-button v-if="!clustering" type="primary" @click="clusterDialogVisible=false">查看聚类结果</el-button></template>
    </el-dialog>

    <el-dialog title="命名与标注" :visible.sync="editDialogVisible" width="520px" append-to-body>
      <el-form label-position="top">
        <el-form-item label="模板名称" required><el-input v-model="editForm.name" maxlength="30" show-word-limit /></el-form-item>
        <el-form-item label="航迹描述"><el-input v-model="editForm.description" type="textarea" :rows="4" maxlength="120" show-word-limit /></el-form-item>
      </el-form>
      <template #footer><el-button @click="editDialogVisible=false">取消</el-button><el-button type="primary" @click="saveTemplate">保存标注</el-button></template>
    </el-dialog>

    <el-dialog title="经典航迹模板详情" :visible.sync="detailDialogVisible" width="650px" append-to-body>
      <template v-if="detailItem">
        <div class="detail-route"><svg viewBox="0 0 260 90" preserveAspectRatio="none"><rect width="260" height="90" fill="#111c2e"/><polyline :points="detailItem.points" fill="none" :stroke="detailItem.color" stroke-width="2" stroke-linecap="round"/></svg></div>
        <div class="detail-grid"><div><span>模板名称</span><strong>{{ detailItem.name }}</strong></div><div><span>模式类型</span><strong>{{ detailItem.patternType }}</strong></div><div><span>对象 / 子类型</span><strong>{{ detailItem.objectType }} / {{ detailItem.subtype }}</strong></div><div><span>模型</span><strong>{{ detailItem.model }}</strong></div><div><span>航程 / 样本</span><strong>{{ detailItem.rangeKm }} km / {{ detailItem.samples }} 条</strong></div><div><span>聚类置信度</span><strong class="text-success">{{ detailItem.confidence }}%</strong></div></div>
        <p class="detail-description">{{ detailItem.description }}</p>
      </template>
      <template #footer><el-button type="primary" @click="detailDialogVisible=false">关闭</el-button></template>
    </el-dialog>
  </div>
</template>

<script>
import PanelSection from '../components/PanelSection.vue'
import { classicTemplatesSeed } from '../mock/classic'
export default {
  name: 'ClassicMining', components: { PanelSection },
  data() {
    return { templates: classicTemplatesSeed.map(item => ({ ...item })), filters: { objectType: '全部', model: '全部', period: '30', patternType: '' }, keyword: '', clusterDialogVisible: false, clustering: false, clusterProgress: 0, clusterStep: '', generatedCount: 0, editDialogVisible: false, editForm: { id: null, name: '', description: '' }, detailDialogVisible: false, detailItem: null }
  },
  computed: {
    patternTypes() { return [...new Set(this.templates.map(item => item.patternType))] },
    patternCount() { return this.patternTypes.length },
    filteredTemplates() {
      const key = this.keyword.trim().toLowerCase()
      return this.templates.filter(item => (this.filters.objectType === '全部' || item.objectType === this.filters.objectType) && (this.filters.model === '全部' || item.model === this.filters.model) && (!this.filters.patternType || item.patternType === this.filters.patternType) && (!key || item.name.toLowerCase().includes(key)))
    }
  },
  methods: {
    startCluster() {
      this.clusterDialogVisible = true; this.clustering = true; this.clusterProgress = 0
      const steps = [[12, '正在读取按天统计中间值…'], [35, '正在提取高度、速度与转向特征序列…'], [62, '正在计算 DTW 航迹相似度…'], [84, '正在执行密度聚类并识别典型模式…'], [100, '已生成 1 个候选经典航迹模板']]
      let index = 0
      // 模拟 API-16 聚类任务进度，真实环境建议替换为任务 ID 轮询。
      this.clusterTimer = setInterval(() => {
        const [progress, text] = steps[index]; this.clusterProgress = progress; this.clusterStep = text
        if (progress === 100) {
          clearInterval(this.clusterTimer); this.clustering = false; this.generatedCount += 1
          this.templates.unshift({ id: Date.now(), name: '近海联合巡航新模式', objectType: this.filters.objectType === '舰船' ? '舰船' : '飞机', subtype: this.filters.objectType === '舰船' ? '水面舰艇' : '固定翼', model: this.filters.model === '全部' ? (this.filters.objectType === '舰船' ? '护卫舰' : 'XX 型') : this.filters.model, patternType: '巡逻航线', rangeKm: 436, samples: 9, confidence: 88, description: '本次聚类新发现的候选模式，包含三段平飞与两次平缓转向。', updatedAt: '2026-11-30', color: '#62cf71', points: '8,66 42,52 78,54 112,24 152,34 194,22 224,42 252,36' })
          this.$message.success('聚类完成，已生成候选模板')
        }
        index += 1
      }, 650)
    },
    openEdit(item) { this.editForm = { id: item.id, name: item.name, description: item.description }; this.editDialogVisible = true },
    saveTemplate() {
      if (!this.editForm.name.trim()) { this.$message.warning('模板名称不能为空'); return }
      const target = this.templates.find(item => item.id === this.editForm.id)
      Object.assign(target, { name: this.editForm.name.trim(), description: this.editForm.description.trim(), updatedAt: '2026-11-30' })
      this.editDialogVisible = false; this.$message.success('模板命名与标注已保存')
    },
    showDetail(item) { this.detailItem = item; this.detailDialogVisible = true },
    resetFilters() { this.filters = { objectType: '全部', model: '全部', period: '30', patternType: '' }; this.keyword = '' }
  },
  beforeDestroy() { clearInterval(this.clusterTimer) }
}
</script>

<style scoped>
.view-note { color: #7e8999; font-size: 11px; display: flex; align-items: center; gap: 6px; }
.template-library { flex: 1 1 0; min-height: 420px; margin-bottom: 0; }
.template-library :deep(.panel-body) { overflow: auto; }
.template-grid { display: grid; grid-template-columns: repeat(3,minmax(0,1fr)); gap: 14px; align-content: start; }
.template-card { background: #192438; border: 1px solid #2d3e58; border-radius: 5px; padding: 15px; transition: transform .18s ease,border-color .18s ease; }
.template-card:hover { transform: translateY(-2px); border-color: #45658d; }
.template-top { display: flex; align-items: center; justify-content: space-between; }
.pattern-tag { color: #8db6fb; background: rgba(30,111,255,.1); border: 1px solid rgba(77,141,255,.22); padding: 1px 7px; border-radius: 3px; font-size: 10px; }
.confidence { color: #8f9cad; font-size: 10px; }.confidence i { display: inline-block; width: 5px; height: 5px; border-radius: 50%; background: #62cf71; margin-right: 5px; }
.template-card h3 { color: #e7edf6; font-size: 15px; font-weight: 600; margin: 12px 0 5px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
.template-card > p { color: #8f9cad; font-size: 11px; line-height: 1.65; height: 36px; margin: 0 0 12px; overflow: hidden; }
.route-preview { height: 82px; position: relative; border-radius: 4px; overflow: hidden; border: 1px solid #2a3a52; background: #121d2e; }
.route-preview svg { width: 100%; height: 100%; }.route-start,.route-end { position: absolute; bottom: 4px; color: #728299; font-size: 9px; }.route-start { left: 5px; }.route-end { right: 5px; }
.template-specs { display: grid; grid-template-columns: 1.4fr 1fr .8fr; gap: 8px; padding: 12px 0; border-bottom: 1px solid #2a3a52; }
.template-specs span { color: #b2bece; font-size: 10px; white-space: nowrap; }.template-specs small { display: block; color: #6f7d91; margin-bottom: 2px; }.template-specs b { font-weight: 500; }
.template-card footer { display: flex; align-items: center; justify-content: space-between; padding-top: 9px; }.template-card footer > span { color: #6f7d91; font-size: 10px; }
.cluster-progress { text-align: center; padding: 4px 6px 8px; }.cluster-orbit { width: 60px; height: 60px; display: grid; place-items: center; margin: 0 auto 12px; border: 1px solid #385781; border-radius: 50%; color: #72a7ff; font-size: 25px; }.cluster-orbit.running { animation: breathe 1.2s ease-in-out infinite alternate; }
.cluster-progress h3 { margin: 0; font-size: 15px; }.cluster-progress p { color: #8f9cad; font-size: 11px; min-height: 20px; }.cluster-steps { display: flex; justify-content: space-between; color: #647186; font-size: 10px; margin-top: 15px; }.cluster-steps .done { color: #72a7ff; }
.detail-route { height: 180px; border: 1px solid #2a3a52; border-radius: 4px; overflow: hidden; }.detail-route svg { width: 100%; height: 100%; }
.detail-grid { display: grid; grid-template-columns: repeat(2,1fr); gap: 14px; margin-top: 18px; }.detail-grid div { display: flex; flex-direction: column; }.detail-grid span { color: #7e8999; font-size: 11px; }.detail-grid strong { color: #dce4ef; font-size: 13px; font-weight: 500; }.detail-description { background: #141d2e; padding: 12px; color: #a6b0bf; font-size: 12px; border-radius: 4px; }
@keyframes breathe { to { transform: scale(1.08); box-shadow: 0 0 22px rgba(30,111,255,.2); } }
@container module (max-width:1100px) { .template-grid { grid-template-columns: repeat(2,minmax(0,1fr)); } }
@container module (max-width:650px) { .template-grid { grid-template-columns: 1fr; } }
@media(max-width:1100px) { .template-grid { grid-template-columns: repeat(2,minmax(0,1fr)); } }
@media(max-width:650px) { .template-grid { grid-template-columns: 1fr; } }
</style>
