<template>
  <div ref="chart" class="echart" :style="{ height: height }" role="img" :aria-label="ariaLabel"></div>
</template>
<script>
import * as echarts from 'echarts'

export default {
  name: 'EChart',
  props: { option: { type: Object, required: true }, height: { type: String, default: '280px' }, ariaLabel: { type: String, default: '统计图表' } },
  mounted() {
    this.chart = echarts.init(this.$refs.chart)
    this.chart.setOption(this.option)
    this.resizeObserver = new ResizeObserver(() => this.chart && this.chart.resize())
    this.resizeObserver.observe(this.$refs.chart)
  },
  watch: {
    option: { deep: true, handler(value) { this.chart && this.chart.setOption(value, true) } }
  },
  beforeDestroy() {
    this.resizeObserver && this.resizeObserver.disconnect()
    this.chart && this.chart.dispose()
  }
}
</script>
