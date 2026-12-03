<template>
  <div class="app-card map-card">
    <div class="flex-between mb16">
      <h3 class="card-title" style="margin: 0">轨迹地图</h3>
      <button class="app-btn is-plain" @click="playing = !playing">
        {{ playing ? '暂停回放' : '开始回放' }}
      </button>
    </div>

    <!-- 模拟地图画布：后续可替换为 Leaflet / Mapbox / 高德地图 -->
    <div class="map-canvas">
      <div class="map-grid" />
      <!-- 轨迹路径 -->
      <svg class="map-svg" viewBox="0 0 800 420" preserveAspectRatio="none">
        <polyline
          :points="pathPoints"
          fill="none"
          stroke="var(--color-primary)"
          stroke-width="3"
          stroke-linecap="round"
          stroke-linejoin="round"
          opacity="0.85"
        />
      </svg>
      <!-- 轨迹点 -->
      <span
        v-for="(point, index) in points"
        :key="index"
        class="map-point"
        :class="{ current: index === currentIndex }"
        :style="{ left: point.x + '%', top: point.y + '%' }"
      />
      <!-- 当前位置脉冲 -->
      <span
        v-if="playing"
        class="map-pulse"
        :style="{ left: points[currentIndex].x + '%', top: points[currentIndex].y + '%' }"
      />
      <div class="map-tip text-secondary">
        模拟轨迹回放画布 —— 接入真实地图 SDK 后替换此区域
      </div>
    </div>
  </div>
</template>

<script>
export default {
  name: 'TrajectoryMap',
  data() {
    return {
      playing: false,
      currentIndex: 0,
      timer: null,
      points: [
        { x: 8, y: 72 },
        { x: 18, y: 58 },
        { x: 30, y: 64 },
        { x: 42, y: 44 },
        { x: 55, y: 52 },
        { x: 66, y: 34 },
        { x: 78, y: 42 },
        { x: 90, y: 22 }
      ]
    }
  },
  computed: {
    pathPoints() {
      return this.points.map(p => `${p.x * 8},${p.y * 4.2}`).join(' ')
    }
  },
  watch: {
    playing(val) {
      if (val) {
        this.timer = setInterval(() => {
          this.currentIndex = (this.currentIndex + 1) % this.points.length
        }, 800)
      } else {
        clearInterval(this.timer)
      }
    }
  },
  beforeDestroy() {
    clearInterval(this.timer)
  }
}
</script>

<style scoped>
.map-card {
  height: calc(100% - 2px);
}

.map-canvas {
  position: relative;
  height: calc(100vh - 220px);
  min-height: 360px;
  background: var(--bg-color-tertiary);
  border: 1px solid var(--card-border);
  border-radius: 8px;
  overflow: hidden;
}

.map-grid {
  position: absolute;
  inset: 0;
  background-image:
    linear-gradient(rgba(79, 124, 255, 0.06) 1px, transparent 1px),
    linear-gradient(90deg, rgba(79, 124, 255, 0.06) 1px, transparent 1px);
  background-size: 40px 40px;
}

.map-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
}

.map-point {
  position: absolute;
  width: 10px;
  height: 10px;
  background: var(--color-primary);
  border: 2px solid rgba(255, 255, 255, 0.7);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  transition: var(--transition);
}

.map-point.current {
  background: var(--color-warning);
  box-shadow: 0 0 12px rgba(246, 183, 86, 0.8);
}

.map-pulse {
  position: absolute;
  width: 26px;
  height: 26px;
  border: 2px solid var(--color-warning);
  border-radius: 50%;
  transform: translate(-50%, -50%);
  animation: pulse 1.2s ease-out infinite;
}

@keyframes pulse {
  from {
    opacity: 0.9;
    transform: translate(-50%, -50%) scale(0.5);
  }
  to {
    opacity: 0;
    transform: translate(-50%, -50%) scale(1.6);
  }
}

.map-tip {
  position: absolute;
  bottom: 12px;
  left: 14px;
  font-size: 12px;
}
</style>
