<template>
  <div ref="shell" class="map-shell compare-map">
    <div ref="map" class="map-canvas"></div>
    <span class="map-overlay-note">WGS 84 · 航迹空间叠加示意</span>
    <div v-if="!visible" class="map-waiting"><i class="el-icon-map-location"></i><strong>等待航迹比对</strong><span>选择目标与经典航迹后，点击“航迹比对”</span></div>
  </div>
</template>
<script>
import Map from 'ol/Map'
import View from 'ol/View'
import Feature from 'ol/Feature'
import Point from 'ol/geom/Point'
import LineString from 'ol/geom/LineString'
import Polygon from 'ol/geom/Polygon'
import VectorSource from 'ol/source/Vector'
import VectorLayer from 'ol/layer/Vector'
import Graticule from 'ol/layer/Graticule'
import { Circle, Fill, Stroke, Style, Text } from 'ol/style'
import { targetTrack, classicTrack, orbitPositions } from '../mock/classic'

export default {
  name: 'ComparisonMap',
  props: { visible: Boolean, classicCount: { type: Number, default: 1 }, showTarget: { type: Boolean, default: true }, showClassic: { type: Boolean, default: true }, showOrbits: { type: Boolean, default: true } },
  watch: {
    visible() { this.updateLayers() }, classicCount() { this.updateLayers() },
    showTarget(value) { this.targetLayer && this.targetLayer.setVisible(value) },
    showClassic(value) { this.classicLayer && this.classicLayer.setVisible(value) },
    showOrbits(value) { this.orbitLayer && this.orbitLayer.setVisible(value) }
  },
  mounted() {
    const land = new VectorLayer({ source: new VectorSource({ features: [
      new Feature(new Polygon([[[119.45,29.1],[119.65,30.85],[120.2,31.18],[120.4,30.75],[120.05,30.32],[119.85,29.68],[119.45,29.1]]])),
      new Feature(new Polygon([[[121.8,30.95],[122.05,31.3],[122.4,31.04],[122.16,30.72],[121.8,30.95]]]))
    ] }), style: new Style({ fill: new Fill({ color: '#14243a' }), stroke: new Stroke({ color: '#3a526e', width: 1 }) }) })
    this.targetLayer = new VectorLayer({ source: new VectorSource() })
    this.classicLayer = new VectorLayer({ source: new VectorSource() })
    this.orbitLayer = new VectorLayer({ source: new VectorSource() })
    this.map = new Map({ target: this.$refs.map, layers: [land, new Graticule({ strokeStyle: new Stroke({ color: 'rgba(68,91,119,.25)', width: 1 }), showLabels: false }), this.classicLayer, this.targetLayer, this.orbitLayer], view: new View({ projection: 'EPSG:4326', center: [120.92, 30.3], zoom: 8.2, minZoom: 7, maxZoom: 14 }) })
    this.updateLayers()
    this.resizeObserver = new ResizeObserver(() => this.map && this.map.updateSize())
    this.resizeObserver.observe(this.$refs.shell)
  },
  activated() { this.$nextTick(() => { if (this.map) { this.map.setTarget(this.$refs.map); this.map.updateSize() } }) },
  deactivated() { this.map && this.map.setTarget(null) },
  methods: {
    lineFeature(points, color, width, dash) {
      const feature = new Feature({ geometry: new LineString(points) })
      feature.setStyle(new Style({ stroke: new Stroke({ color, width, lineDash: dash }) }))
      return feature
    },
    pointFeature(point, color, radius, label) {
      const feature = new Feature({ geometry: new Point(point) })
      feature.setStyle(new Style({ image: new Circle({ radius, fill: new Fill({ color }), stroke: new Stroke({ color: '#d7e5f8', width: 1 }) }), text: new Text({ text: label, offsetY: -15, fill: new Fill({ color: '#c3d0df' }), font: '11px Microsoft YaHei', backgroundFill: new Fill({ color: 'rgba(13,22,38,.75)' }), padding: [2,4,2,4] }) }))
      return feature
    },
    updateLayers() {
      if (!this.targetLayer) return
      const targetSource = this.targetLayer.getSource(), classicSource = this.classicLayer.getSource(), orbitSource = this.orbitLayer.getSource()
      targetSource.clear(); classicSource.clear(); orbitSource.clear()
      if (!this.visible) return
      // 三类空间数据分别使用独立图层，便于通过图例开关控制叠加显示。
      targetSource.addFeature(this.lineFeature(targetTrack, '#4d8dff', 3))
      targetSource.addFeature(this.pointFeature(targetTrack[0], '#62cf71', 5, '目标起点'))
      targetSource.addFeature(this.pointFeature(targetTrack[targetTrack.length - 1], '#4d8dff', 5, '目标终点'))
      for (let i = 0; i < this.classicCount; i++) {
        const offset = (i + 1) * 0.055
        const points = classicTrack.map(([lng, lat]) => [lng + offset * i, lat - offset])
        classicSource.addFeature(this.lineFeature(points, i === 0 ? '#62cf71' : '#22c7b8', 2.5, i ? [7,5] : null))
      }
      orbitPositions.forEach((point, index) => {
        const feature = new Feature(new Point(point))
        feature.setStyle(new Style({ image: new Circle({ radius: 13 + index * 3, stroke: new Stroke({ color: '#f5a544', width: 2 }), fill: new Fill({ color: 'rgba(245,165,68,.08)' }) }), text: new Text({ text: `盘旋阵位 ${index + 1}`, offsetY: -22, fill: new Fill({ color: '#f5b761' }), font: '10px Microsoft YaHei' }) }))
        orbitSource.addFeature(feature)
      })
    },
    resetView() { this.map.getView().animate({ center: [120.92, 30.3], zoom: 8.2, duration: 250 }) }
  },
  beforeDestroy() { this.resizeObserver && this.resizeObserver.disconnect(); this.map && this.map.setTarget(null) }
}
</script>
<style scoped>
.compare-map { width: 100%; height: auto; min-height: 240px; flex: 1 1 auto; }.compare-map .map-canvas { height: 100%; min-height: 0; }
.map-waiting { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; background: rgba(13,22,38,.82); color: #6f829a; z-index: 3; }
.map-waiting i { font-size: 38px; margin-bottom: 12px; }.map-waiting strong { color: #a6b0bf; font-weight: 500; }.map-waiting span { font-size: 11px; margin-top: 5px; }
</style>
