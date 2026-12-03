<template>
  <section class="trajectory-chart" aria-label="航迹叠加分析图">
    <div ref="chart" class="trajectory-chart__canvas" />

    <div v-if="trajectory" class="chart-telemetry" aria-live="polite">
      <div class="chart-telemetry__title">
        <span class="status-dot" />实时遥测
      </div>
      <dl>
        <div><dt>经纬度</dt><dd>{{ trajectory.telemetry.coordinates }}</dd></div>
        <div><dt>地速</dt><dd>{{ trajectory.telemetry.groundSpeed }}</dd></div>
        <div><dt>航向</dt><dd>{{ trajectory.telemetry.heading }}</dd></div>
      </dl>
    </div>

    <div v-if="trajectory" class="chart-track-state">
      <span>{{ trajectory.trackId }}</span>
      <i />
      <span>{{ classicTrackLabel }}</span>
    </div>

    <el-button
      v-if="trajectory"
      class="legend-toggle"
      size="mini"
      :type="legendVisible ? 'primary' : 'default'"
      :icon="legendVisible ? 'el-icon-close' : 'el-icon-s-operation'"
      :aria-expanded="String(legendVisible)"
      @click="toggleLegend"
    >
      {{ legendVisible ? '隐藏图例' : '显示图例' }}
    </el-button>

    <el-empty
      v-if="!trajectory"
      class="chart-empty"
      description="请选择左右航迹并点击“航迹比对”"
      :image-size="72"
    />
  </section>
</template>

<script>
import * as echarts from 'echarts/core'
import { LineChart, ScatterChart } from 'echarts/charts'
import { GridComponent, TooltipComponent, LegendComponent, GraphicComponent } from 'echarts/components'
import { CanvasRenderer } from 'echarts/renderers'
import climbIcon from '../assets/icons/climb.svg'
import diveIcon from '../assets/icons/dive.svg'
import accelerationIcon from '../assets/icons/acceleration.svg'
import decelerationIcon from '../assets/icons/deceleration.svg'
import aircraftIcon from '../assets/icons/aircraft.svg'
import legendActualIcon from '../assets/icons/legend-actual.svg'
import legendClassicIcon from '../assets/icons/legend-classic.svg'
import legendHoldingIcon from '../assets/icons/legend-holding.svg'
import legendClimbIcon from '../assets/icons/legend-climb.svg'
import legendDiveIcon from '../assets/icons/legend-dive.svg'
import legendSpeedIcon from '../assets/icons/legend-speed.svg'
import legendDecelerationIcon from '../assets/icons/legend-deceleration.svg'

// 按需注册，避免把未使用的地图和其他图表类型打入业务包。
echarts.use([LineChart, ScatterChart, GridComponent, TooltipComponent, LegendComponent, GraphicComponent, CanvasRenderer])

const COLORS = {
  actual: '#19befa',
  classic: '#91a8c7',
  holding: '#ffa71f',
  climb: '#20e59a',
  dive: '#ff4c4c',
  acceleration: '#ffad24',
  deceleration: '#b66bf4',
  text: '#e5eef5',
  muted: '#8ca0b4'
}

// 独立 SVG 资源既保证原图样式，也便于业务方单独替换。
const EVENT_ICONS = {
  climb: `image://${climbIcon}`,
  dive: `image://${diveIcon}`,
  acceleration: `image://${accelerationIcon}`,
  deceleration: `image://${decelerationIcon}`
}

const LEGEND_ICONS = {
  actual: `image://${legendActualIcon}`,
  classic: `image://${legendClassicIcon}`,
  holding: `image://${legendHoldingIcon}`,
  climb: `image://${legendClimbIcon}`,
  dive: `image://${legendDiveIcon}`,
  acceleration: `image://${legendSpeedIcon}`,
  deceleration: `image://${legendDecelerationIcon}`
}

export default {
  name: 'FlightTrajectoryChart',
  props: {
    // 数据格式见 src/mock/flightTrajectory.js；传入新对象即可自动更新。
    trajectory: { type: Object, default: null },
    // 事件图标尺寸表示圆形主体直径；为保持正圆，数组形式仅取首项作为直径。
    eventIconSize: { type: [Number, Array], default: 42 },
    aircraftIconSize: { type: [Number, Array], default: 50 }
  },
  computed: {
    classicTrackLabel() {
      if (!this.trajectory) return ''
      const ids = this.trajectory.classicIds || [this.trajectory.classicId]
      return ids.filter(Boolean).join(' / ')
    }
  },
  data() {
    return {
      chart: null,
      resizeObserver: null,
      // 默认收起图例以扩大地图；展开后会在右侧预留空间，不与航迹重叠。
      legendVisible: false
    }
  },
  watch: {
    trajectory: {
      deep: true,
      immediate: true,
      handler() {
        this.$nextTick(this.renderChart)
      }
    },
    eventIconSize: { deep: true, handler() { this.$nextTick(this.renderChart) } },
    aircraftIconSize: { deep: true, handler() { this.$nextTick(this.renderChart) } }
  },
  mounted() {
    this.initChart()
    this.observeResize()
  },
  beforeDestroy() {
    // 重要：释放 DOM 监听、尺寸观察器和 ECharts 实例，避免页面切换后内存泄漏。
    window.removeEventListener('resize', this.resizeChart)
    if (this.resizeObserver) this.resizeObserver.disconnect()
    if (this.chart) {
      this.chart.off('click', this.handleChartClick)
      this.chart.dispose()
      this.chart = null
    }
  },
  methods: {
    initChart() {
      this.chart = echarts.init(this.$refs.chart, null, { renderer: 'canvas' })
      this.chart.on('click', this.handleChartClick)
      this.renderChart()
    },
    observeResize() {
      // 重要：侧栏伸缩、窗口缩放、父容器尺寸变化都会触发 resize。
      if (typeof ResizeObserver !== 'undefined') {
        this.resizeObserver = new ResizeObserver(this.resizeChart)
        this.resizeObserver.observe(this.$el)
      }
      window.addEventListener('resize', this.resizeChart)
    },
    resizeChart() {
      if (this.chart) this.chart.resize({ animation: { duration: 180 } })
    },
    toggleLegend() {
      this.legendVisible = !this.legendVisible
      if (!this.chart) return
      // 仅更新图例和绘图区，保留用户已有的图例选中状态。
      this.chart.setOption({
        grid: { right: this.legendVisible ? 218 : 38 },
        legend: { show: this.legendVisible }
      })
    },
    renderChart() {
      if (!this.chart) return
      if (!this.trajectory) {
        this.chart.clear()
        return
      }
      // 重要：notMerge=true 清除旧系列，确保接口返回新数据后不会残留上一次航迹。
      this.chart.setOption(this.buildOption(this.trajectory), true)
    },
    buildOption(data) {
      // 同时兼容单条 classic 与多选后的 classicTracks，便于旧接口平滑迁移。
      const classicTracks = Array.isArray(data.classicTracks) && data.classicTracks.length
        ? data.classicTracks
        : [{ id: data.classicId, data: data.classic || [], holding: data.holding || [] }]
      return {
        animationDuration: 520,
        animationDurationUpdate: 420,
        animationEasingUpdate: 'cubicOut',
        backgroundColor: 'transparent',
        grid: { left: 54, right: this.legendVisible ? 218 : 38, top: 58, bottom: 54, containLabel: true },
        tooltip: {
          trigger: 'item',
          triggerOn: 'mousemove',
          confine: true,
          enterable: false,
          showDelay: 0,
          hideDelay: 100,
          backgroundColor: 'transparent',
          borderWidth: 0,
          padding: 0,
          extraCssText: 'box-shadow:none;border-radius:5px;',
          textStyle: { color: COLORS.text, fontSize: 13 },
          formatter: params => this.formatTooltip(params)
        },
        legend: {
          show: this.legendVisible,
          orient: 'vertical',
          right: 16,
          // 上移并缩小图例，避免遮挡底部经度刻度。
          bottom: 84,
          width: 184,
          itemWidth: 34,
          itemHeight: 24,
          itemGap: 5,
          padding: [10, 12],
          backgroundColor: 'rgba(10, 22, 33, .94)',
          borderColor: '#263746',
          borderWidth: 1,
          borderRadius: 6,
          formatter: name => `{legendText|${name}}`,
          textStyle: {
            color: '#e1eaf1', fontSize: 12, lineHeight: 18,
            rich: { legendText: { color: '#e1eaf1', fontSize: 12, lineHeight: 18 } }
          },
          inactiveColor: '#536779',
          selectedMode: true,
          // 仅展示本次接口实际返回的航迹和事件类型。
          data: this.buildLegendData(data, classicTracks)
        },
        xAxis: {
          type: 'value', min: 109, max: 121.2,
          interval: 2,
          name: '经度', nameLocation: 'end', nameGap: 12,
          nameTextStyle: { color: COLORS.muted, fontSize: 12 },
          axisLine: { lineStyle: { color: '#294354' } },
          axisTick: { show: false },
          axisLabel: {
            color: '#9eb0bf', fontSize: 13, margin: 16,
            formatter: value => `${value}°E`
          },
          splitLine: { lineStyle: { color: 'rgba(73, 111, 137, .14)', type: 'dashed' } }
        },
        yAxis: {
          type: 'value', min: 34, max: 45.5,
          interval: 2,
          name: '纬度', nameLocation: 'end', nameGap: 16,
          nameTextStyle: { color: COLORS.muted, fontSize: 12 },
          axisLine: { show: false }, axisTick: { show: false },
          axisLabel: { color: '#9eb0bf', fontSize: 13, formatter: value => `${value}°N` },
          splitLine: { lineStyle: { color: 'rgba(73, 111, 137, .14)', type: 'dashed' } }
        },
        graphic: [
          {
            type: 'group', left: 28, bottom: 24, silent: true,
            children: [
              { type: 'text', left: 0, bottom: 16, style: { text: '10 NM', fill: '#a9bac7', fontSize: 12 } },
              { type: 'rect', left: 0, bottom: 0, shape: { width: 120, height: 4 }, style: { fill: '#b8c8d4' } },
              { type: 'rect', left: 60, bottom: 0, shape: { width: 60, height: 4 }, style: { fill: '#284454' } }
            ]
          },
          {
            type: 'text', right: 24, top: 18, silent: true,
            style: {
              text: `LAST UPDATE  ${data.meta.updatedAt}`,
              fill: '#647e91', fontSize: 11, fontFamily: 'monospace'
            }
          }
        ],
        series: [
          ...classicTracks.filter(track => track.data && track.data.length).map((track, index) => ({
            // 多条经典航迹共享一个图例，避免多选后图例重复占位。
            name: '经典淡蓝色航迹', type: 'line', data: track.data,
            showSymbol: false, smooth: 0.32, z: 2,
            lineStyle: { color: COLORS.classic, width: 2, type: 'dashed', opacity: Math.max(0.5, 0.86 - index * 0.1) },
            emphasis: { lineStyle: { width: 3, opacity: 1 } }
          })),
          {
            name: '实际蓝色航迹', type: 'line', data: data.actual,
            showSymbol: false, smooth: 0.32, z: 4,
            lineStyle: { color: COLORS.actual, width: 3, shadowColor: 'rgba(34,211,238,.5)', shadowBlur: 9 },
            emphasis: { lineStyle: { width: 4 } }
          },
          {
            // 与实际航迹同名以共享图例；独立 Scatter 可保证各种尺寸下均有稳定的悬浮命中区域。
            name: '实际蓝色航迹', type: 'scatter', z: 12,
            data: [{ value: data.latest, isAircraft: true }],
            symbol: `image://${aircraftIcon}`,
            symbolSize: this.aircraftIconSize, symbolRotate: 64,
            label: { show: false },
            emphasis: { scale: 1.1 }
          },
          ...classicTracks.filter(track => track.holding && track.holding.length).map(track => ({
            name: '盘旋航迹标记', type: 'line', data: track.holding,
            showSymbol: false, smooth: 0.38, z: 5,
            lineStyle: { color: COLORS.holding, width: 3, shadowColor: 'rgba(251,191,36,.25)', shadowBlur: 6 },
            emphasis: { lineStyle: { width: 4 } }
          })),
          {
            name: '基准机场', type: 'scatter', data: [data.airport.coord],
            symbol: 'circle', symbolSize: 11, z: 3, silent: false,
            itemStyle: { color: '#07131f', borderColor: '#c8dce9', borderWidth: 2 },
            label: {
              show: true, position: 'left', distance: 12,
              formatter: `${data.airport.name}（${data.airport.code}）`,
              color: '#d3e1ea', fontSize: 13, fontWeight: 500
            },
            tooltip: { show: false }
          },
          ...this.buildEventSeries(data.events || [])
        ]
      }
    },
    buildLegendData(data, classicTracks) {
      const eventTypes = new Set((data.events || []).map(event => event.type))
      const candidates = [
        { show: !!(data.latest || (data.actual && data.actual.length)), name: '实际蓝色航迹', icon: LEGEND_ICONS.actual },
        { show: classicTracks.some(track => track.data && track.data.length), name: '经典淡蓝色航迹', icon: LEGEND_ICONS.classic },
        { show: classicTracks.some(track => track.holding && track.holding.length), name: '盘旋航迹标记', icon: LEGEND_ICONS.holding },
        { show: eventTypes.has('climb'), name: '爬升阶段', icon: LEGEND_ICONS.climb },
        { show: eventTypes.has('dive'), name: '俯冲阶段', icon: LEGEND_ICONS.dive },
        { show: eventTypes.has('acceleration'), name: '急加速', icon: LEGEND_ICONS.acceleration },
        { show: eventTypes.has('deceleration'), name: '急减速', icon: LEGEND_ICONS.deceleration }
      ]
      return candidates.filter(item => item.show).map(({ name, icon }) => ({ name, icon }))
    },
    getEventSymbolSize() {
      const configured = Array.isArray(this.eventIconSize) ? this.eventIconSize[0] : this.eventIconSize
      const diameter = Number(configured) || 42
      // 重要：140×140 正方形画布配合等宽等高渲染，圆形主体不会因连接线而被拉成椭圆。
      const squareSize = Number((diameter * 140 / 96).toFixed(2))
      return [squareSize, squareSize]
    },
    buildEventSeries(events) {
      // 四种事件独立成组，急加速和急减速因此拥有各自图例；空类型不会生成图例。
      const symbolSize = this.getEventSymbolSize()
      const symbolHeight = symbolSize[1]
      const groups = [
        { name: '爬升阶段', types: ['climb'] },
        { name: '俯冲阶段', types: ['dive'] },
        { name: '急加速', types: ['acceleration'] },
        { name: '急减速', types: ['deceleration'] }
      ]
      return groups.map(group => ({
        name: group.name,
        type: 'scatter',
        z: 8,
        symbolSize,
        // 将底部定位点对准事件坐标，圆形主体与箭头尾部位于航迹上方。
        symbolOffset: [0, -symbolHeight / 2],
        symbolKeepAspect: true,
        data: events.filter(event => group.types.includes(event.type)).map(event => ({
          value: event.coord,
          event,
          symbol: EVENT_ICONS[event.type],
          itemStyle: { color: COLORS[event.type] }
        })),
        // 重要：不再常驻信息框，详细内容由 mousemove tooltip 悬浮展示。
        label: { show: false },
        emphasis: { scale: 1.1 }
      }))
    },
    formatTooltip(params) {
      if (params.data && params.data.event) {
        const event = params.data.event
        return this.formatTooltipCard(event.name, event.metrics, COLORS[event.type], `${event.coord[0]}°E，${event.coord[1]}°N`)
      }
      if (params.data && params.data.isAircraft) {
        return this.formatTooltipCard(
          `航迹序号：${this.trajectory.trackId}`,
          [['高度', this.trajectory.summary.altitude], ['速度', this.trajectory.summary.speed]],
          COLORS.actual,
          'AIRCRAFT · LIVE TRACK'
        )
      }
      if (Array.isArray(params.value)) {
        return this.formatTooltipCard(params.seriesName, [['坐标', `${params.value[0]}°E，${params.value[1]}°N`]], COLORS.classic)
      }
      return params.seriesName || ''
    },
    formatTooltipCard(title, metrics, color, subtitle = '') {
      const rows = metrics.map(item => `<div style="display:flex;justify-content:space-between;gap:24px;margin-top:7px;font-size:13px;line-height:22px;color:#c6d3dc"><span>${item[0]}</span><strong style="color:#f0f6fa;font-weight:500;white-space:nowrap">${item[1]}</strong></div>`).join('')
      return `<div style="min-width:204px;padding:13px 15px;background:rgba(8,18,28,.97);border:1px solid ${color};border-radius:5px;box-shadow:0 10px 28px rgba(0,0,0,.35),inset 0 0 22px ${color}12">
        <div style="color:${color};font-size:16px;font-weight:600;line-height:25px;letter-spacing:.02em">${title}</div>
        ${subtitle ? `<div style="margin-top:2px;color:#718a9b;font:10px/18px monospace;letter-spacing:.06em">${subtitle}</div>` : ''}
        <div style="margin-top:8px;padding-top:7px;border-top:1px solid rgba(118,148,168,.18)">${rows}</div>
      </div>`
    },
    handleChartClick(params) {
      if (params.data && params.data.event) {
        this.$emit('point-click', params.data.event)
      } else if (params.data && params.data.isAircraft) {
        this.$emit('point-click', {
          name: `航迹 ${this.trajectory.trackId}`,
          metrics: [['当前高度', this.trajectory.summary.altitude], ['当前速度', this.trajectory.summary.speed]]
        })
      }
    }
  }
}
</script>

<style scoped>
.trajectory-chart {
  position: relative;
  width: 100%;
  height: 100%;
  min-height: 360px;
  overflow: hidden;
  background:
    radial-gradient(circle at 70% 42%, rgba(21, 68, 92, .18), transparent 42%),
    linear-gradient(rgba(255,255,255,.012) 50%, transparent 50%);
  background-size: auto, 100% 4px;
}
.trajectory-chart__canvas { width: 100%; height: 100%; }
.chart-telemetry {
  position: absolute;
  top: 18px;
  /* 进一步右移并缩小，确保左侧纬度刻度完整可见。 */
  left: 126px;
  width: 204px;
  padding: 11px 13px;
  border: 1px solid #243c4e;
  border-radius: 4px;
  background: rgba(8, 19, 30, .9);
  backdrop-filter: blur(8px);
  pointer-events: none;
}
.chart-telemetry__title { display: flex; align-items: center; gap: 7px; color: #e0edf5; font-size: 13px; font-weight: 600; margin-bottom: 7px; }
.status-dot { width: 5px; height: 5px; border-radius: 50%; background: #34d399; box-shadow: 0 0 8px rgba(52,211,153,.75); }
.chart-telemetry dl { margin: 0; font-size: 12px; }
.chart-telemetry dl div { display: flex; justify-content: space-between; gap: 12px; line-height: 23px; }
.chart-telemetry dt { color: #849bad; }
.chart-telemetry dd { margin: 0; color: #d8e6ef; font-family: monospace; }
.chart-track-state { position: absolute; top: 46px; right: 24px; display: flex; align-items: center; gap: 8px; max-width: 46%; overflow: hidden; white-space: nowrap; text-overflow: ellipsis; color: #a9bdcc; font: 11px monospace; }
.chart-track-state span:last-child { overflow: hidden; text-overflow: ellipsis; }
.chart-track-state i { flex: 0 0 18px; width: 18px; height: 1px; background: #3c586c; }
.legend-toggle { position: absolute; top: 74px; right: 18px; z-index: 12; padding: 7px 10px; border-color: #2b4658; background: rgba(8,19,30,.9); color: #a9bdcc; font-size: 11px; box-shadow: 0 4px 14px rgba(0,0,0,.18); }
.legend-toggle:hover, .legend-toggle:focus { border-color: #25b8e9; background: rgba(11,38,52,.96); color: #6dd8f7; }
.legend-toggle.el-button--primary { border-color: #237c9b; background: rgba(14,81,105,.92); color: #dff8ff; }
.chart-empty { position: absolute; inset: 0; display: flex; flex-direction: column; justify-content: center; }
@media (max-width: 900px) {
  .chart-telemetry { left: 112px; width: 184px; padding: 10px 11px; }
  .chart-track-state { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  .status-dot { box-shadow: none; }
}
</style>
