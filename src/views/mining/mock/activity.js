export const quantileMetrics = [
  { key: 'height', name: '高度', unit: 'm', color: '#4D8DFF', values: [120, 280, 460, 780, 1250, 1980, 2860, 4200, 6100, 7900, 9800] },
  { key: 'rcs', name: 'RCS', unit: '㎡', color: '#22C7B8', values: [0.5, 0.8, 1.1, 1.5, 2.0, 2.8, 3.9, 5.4, 7.1, 9.8, 12.4] },
  { key: 'speed', name: '速度', unit: 'km/h', color: '#72A7FF', values: [180, 205, 240, 285, 330, 410, 520, 640, 730, 820, 920] },
  { key: 'accel', name: '加速度', unit: 'm/s²', color: '#F0A54B', values: [-3.2, -2.4, -1.6, -0.9, -0.3, 0.4, 1.1, 1.9, 2.7, 3.6, 4.6] },
  { key: 'turnRate', name: '转向角速度', unit: '°/s', color: '#B69CFF', values: [-12, -9, -6, -4, -2, 0, 2, 4, 7, 11, 15] }
]

// 待定指标：暂用模拟数据示例，后续替换为真实统计项。
export const pendingMetric = { key: 'pending', name: '待定', unit: '示例', color: '#8B93A6', values: [12, 15, 13, 19, 17, 24, 21, 28, 26, 32, 30] }

const metricByKey = quantileMetrics.reduce((map, item) => {
  map[item.key] = item
  return map
}, {})

// 飞机 6 个子图：高度 / RCS / 速度 / 加速度 / 转向角速度 / 待定
export const aircraftQuantileMetrics = [...quantileMetrics, pendingMetric]

// 舰船 4 个子图：速度 / 加速度 / 转向角速度 / 待定
export const shipQuantileMetrics = [metricByKey.speed, metricByKey.accel, metricByKey.turnRate, pendingMetric]

export const abnormalStats = [
  { name: '正常', duration: 86, ratio: 71.7, count: '—', amplitude: '—', color: '#52C41A' },
  { name: '盘旋', duration: 12, ratio: 10, count: 3, amplitude: '平均 4 min/圈', color: '#4D8DFF' },
  { name: '驻留', duration: 6, ratio: 5, count: 2, amplitude: '—', color: '#22C7B8' },
  { name: '爬升', duration: 8, ratio: 6.7, count: 5, amplitude: '+420 m', color: '#FA8C16' },
  { name: '俯冲', duration: 5, ratio: 4.2, count: 3, amplitude: '-380 m', color: '#FF6B6B' },
  { name: '急加速', duration: 2, ratio: 1.7, count: 4, amplitude: '+2.1 m/s', color: '#D98AD8' },
  { name: '急减速', duration: 1, ratio: 0.8, count: 2, amplitude: '-1.8 m/s', color: '#9A8CD9' }
]

export const heatValues = Array.from({ length: 168 }, (_, index) => {
  const hour = index % 24
  const day = Math.floor(index / 24)
  const worktime = hour >= 7 && hour <= 20 ? 1 : 0.25
  const peak = (hour === 9 || hour === 15 || hour === 19) ? 1.8 : 1
  return [hour, day, Math.round((8 + ((hour * 13 + day * 17) % 38)) * worktime * peak)]
})

export const heatPoints = [
  [120.18, 30.12, 0.9], [120.42, 30.35, 0.65], [120.75, 30.08, 0.8],
  [121.08, 30.52, 0.45], [121.32, 29.92, 0.72], [120.62, 29.75, 0.52],
  [121.58, 30.24, 0.35], [120.95, 29.55, 0.62], [121.2, 30.85, 0.5]
]
