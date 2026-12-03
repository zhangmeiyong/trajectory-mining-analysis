<template>
  <div ref="map" class="map-shell area-map">
    <div ref="inner" class="map-canvas"></div>
    <span class="map-overlay-note">活动频次格网 · 示意底图</span>
  </div>
</template>
<script>
import Map from 'ol/Map'
import View from 'ol/View'
import Feature from 'ol/Feature'
import Point from 'ol/geom/Point'
import Polygon from 'ol/geom/Polygon'
import VectorSource from 'ol/source/Vector'
import VectorLayer from 'ol/layer/Vector'
import Graticule from 'ol/layer/Graticule'
import { Fill, Stroke, Style, Icon } from 'ol/style'
import { heatPoints } from '../mock/activity'

export default {
  name: 'ActivityAreaMap',
  mounted() {
    this.createMap()
    this.resizeObserver = new ResizeObserver(() => this.map && this.map.updateSize())
    this.resizeObserver.observe(this.$refs.map)
  },
  activated() { this.$nextTick(() => requestAnimationFrame(() => { if (!this.map) this.createMap(); this.map.updateSize() })) },
  deactivated() {
    // 热力图使用独立 Canvas 渲染器，离开 keep-alive 页面时直接销毁，避免已分离 DOM 上继续重绘。
    if (this.map) { this.map.dispose(); this.map = null }
  },
  methods: {
    createMap() {
      this.$refs.inner.innerHTML = ''
      const land = new VectorLayer({
      source: new VectorSource({ features: [
        new Feature(new Polygon([[[119.55,29.2],[119.7,30.8],[120.15,31.15],[120.35,30.75],[120.05,30.35],[119.9,29.75],[119.55,29.2]]])),
        new Feature(new Polygon([[[121.7,30.95],[122.05,31.3],[122.4,31.05],[122.15,30.75],[121.7,30.95]]]))
      ] }),
      style: new Style({ fill: new Fill({ color: '#15243a' }), stroke: new Stroke({ color: '#3b526d', width: 1 }) })
    })
    // 使用矢量图标热力层替代独立 WebGL/Canvas 热力渲染器，keep-alive 切换更稳定。
    const heatCanvas = document.createElement('canvas')
    heatCanvas.width = heatCanvas.height = 96
    const context = heatCanvas.getContext('2d')
    const gradient = context.createRadialGradient(48, 48, 2, 48, 48, 46)
    gradient.addColorStop(0, 'rgba(239,102,85,.9)')
    gradient.addColorStop(.25, 'rgba(240,178,76,.72)')
    gradient.addColorStop(.52, 'rgba(28,155,155,.4)')
    gradient.addColorStop(1, 'rgba(24,91,130,0)')
    context.fillStyle = gradient
    context.fillRect(0, 0, 96, 96)
    const heatSpot = heatCanvas.toDataURL()
    const heat = new VectorLayer({
      source: new VectorSource({ features: heatPoints.map(([lng, lat, weight]) => {
        const feature = new Feature(new Point([lng, lat])); feature.set('weight', weight); return feature
      }) }),
      style: feature => new Style({ image: new Icon({ src: heatSpot, scale: 0.65 + feature.get('weight') * 0.55, opacity: 0.9 }) })
    })
    this.map = new Map({
      target: this.$refs.inner,
      layers: [land, new Graticule({ strokeStyle: new Stroke({ color: 'rgba(68,91,119,.24)', width: 1 }), showLabels: false }), heat],
      view: new View({ projection: 'EPSG:4326', center: [120.85, 30.2], zoom: 7.8, minZoom: 6.5, maxZoom: 14 })
      })
    }
  },
  beforeDestroy() { this.resizeObserver && this.resizeObserver.disconnect(); if (this.map) this.map.dispose() }
}
</script>
<style scoped>
.area-map { width: 100%; height: 100%; min-height: 180px; flex: 1 1 auto; }
.area-map .map-canvas { height: 100%; min-height: 0; }
</style>
