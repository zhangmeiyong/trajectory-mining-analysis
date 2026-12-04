<template>
  <div class="quantile-grid" :style="{ gridTemplateColumns: `repeat(${cols}, minmax(0, 1fr))` }">
    <div v-for="metric in metrics" :key="metric.key" class="quantile-item">
      <div class="quantile-head"><span>{{ metric.name }} <small>{{ metric.unit }}</small></span><strong>{{ metric.values[0] }} ~ {{ metric.values[10] }}</strong></div>
      <e-chart :option="buildOption(metric)" height="100%" :aria-label="metric.name + '十一分位统计图'" />
    </div>
  </div>
</template>
<script>
import EChart from './EChart.vue'
import { tooltipStyle } from '../utils'
export default {
  name: 'QuantileCharts', components: { EChart }, props: { metrics: Array },
  computed: {
    // 当前对象的全部指标强制一行展示，图表高度随统计面板自动撑满。
    cols() { return this.metrics && this.metrics.length ? this.metrics.length : 1 }
  },
  methods: {
    buildOption(metric) {
      const labels = metric.values.map((_, i) => `${i * 10}%`)
      return {
        animationDuration: 400,
        // containLabel 让纵轴刻度纳入网格计算，避免长刻度值（如 9800）被左边缘裁剪。
        grid: { left: 10, right: 16, top: 26, bottom: 8, containLabel: true },
        // confine 将悬浮框约束在图表区域内，不被外部 overflow 容器遮挡。
        tooltip: { trigger: 'axis', confine: true, ...tooltipStyle, formatter: params => `${params[0].axisValue} 分位<br/><b>${params[0].value} ${metric.unit}</b>` },
        xAxis: { type: 'category', data: labels, boundaryGap: false, axisLine: { lineStyle: { color: '#344763' } }, axisTick: { show: false }, axisLabel: { color: '#7e8999', fontSize: 10, interval: 1 } },
        yAxis: { type: 'value', scale: true, splitNumber: 4, axisLabel: { color: '#7e8999', fontSize: 10 }, splitLine: { lineStyle: { color: '#26364d', type: 'dashed' } } },
        series: [{ type: 'line', data: metric.values, smooth: .25, symbol: 'circle', symbolSize: 4, lineStyle: { color: metric.color, width: 2 }, itemStyle: { color: metric.color }, areaStyle: { color: { type: 'linear', x: 0, y: 0, x2: 0, y2: 1, colorStops: [{ offset: 0, color: metric.color + '38' }, { offset: 1, color: metric.color + '03' }] } }, markLine: { silent: true, symbol: 'none', label: { show: true, formatter: 'P50', color: '#75d286', fontSize: 9 }, lineStyle: { color: '#62cf71', type: 'dashed', opacity: .65 }, data: [{ xAxis: '50%' }] } }],
        // 低高度容器中保留趋势与分位轴，隐藏会互相重叠的 Y 轴刻度。
        media: [{ query: { maxHeight: 110 }, option: { grid: { top: 14 }, yAxis: { splitNumber: 2 }, xAxis: { axisLabel: { fontSize: 9 } } } }]
      }
    }
  }
}
</script>
<style scoped>
.quantile-grid { display: grid; grid-auto-rows: minmax(0, 1fr); gap: 10px; height: 100%; min-height: 0; }
.quantile-item { height: 100%; min-height: 140px; display: grid; grid-template-rows: auto minmax(0,1fr); background: #172235; border: 1px solid #2a3a52; border-radius: 4px; padding: 8px 8px 3px; min-width: 0; }
.quantile-item :deep(.echart) { min-height: 100px; }
.quantile-head { display: flex; justify-content: space-between; gap: 4px; padding: 0 4px; color: #b7c2d0; font-size: 12px; white-space: nowrap; }
.quantile-head small { color: #7e8999; font-size: 10px; margin-left: 2px; }
.quantile-head strong { font-size: 10px; color: #7e8999; font-weight: 400; font-family: Consolas,monospace; }
</style>
