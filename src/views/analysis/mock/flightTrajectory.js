// 独立 mock 层：实际接入后端时，仅需用同结构的接口请求替换 fetchTrajectoryComparison。
const actualTracks = [
  { id: 'TRK-8842', flightNo: 'CA1832', aircraft: 'B737-800', status: '巡航', altitude: 'FL350', speed: 'Mach 0.85' },
  { id: 'TRK-8847', flightNo: 'MU5106', aircraft: 'A321neo', status: '爬升', altitude: 'FL240', speed: 'Mach 0.76' },
  { id: 'TRK-8851', flightNo: 'CZ3108', aircraft: 'A330-300', status: '进近', altitude: 'FL080', speed: 'Mach 0.62' },
  { id: 'TRK-8864', flightNo: 'ZH9112', aircraft: 'B787-9', status: '巡航', altitude: 'FL390', speed: 'Mach 0.86' }
]

const classicTracks = [
  { id: 'CLS-A021', scene: '标准仪表离场', points: 128, updatedAt: '2026-11-26 10:20' },
  { id: 'CLS-A036', scene: '大速度爬升', points: 116, updatedAt: '2026-11-26 10:18' },
  { id: 'CLS-B014', scene: '等待航线进入', points: 142, updatedAt: '2026-11-26 10:12' },
  { id: 'CLS-C008', scene: '连续下降进近', points: 104, updatedAt: '2026-11-26 10:06' }
]

const actual = [
  [109.7, 35.0], [110.0, 35.25], [110.25, 35.55], [110.5, 35.85],
  [110.72, 36.12], [110.95, 36.35], [111.25, 36.55], [111.6, 36.68],
  [112.0, 36.72], [112.35, 36.83], [112.65, 37.03], [112.9, 37.28],
  [113.15, 37.63], [113.45, 38.02], [113.72, 38.38], [114.0, 38.72],
  [114.22, 39.05], [114.5, 39.38], [114.85, 39.62], [115.2, 39.78],
  [115.55, 39.88], [115.9, 39.88], [116.25, 39.94], [116.6, 40.02],
  [116.95, 40.06], [117.3, 40.03], [117.65, 39.94], [118.0, 39.75],
  [118.35, 39.52], [118.65, 39.35], [118.95, 39.32], [119.22, 39.43],
  [119.38, 39.68], [119.43, 40.02], [119.35, 40.38], [119.13, 40.68],
  [118.83, 40.85], [118.55, 40.91]
]

const classic = [
  [109.55, 34.85], [109.9, 35.12], [110.2, 35.42], [110.52, 35.77],
  [110.8, 36.08], [111.12, 36.34], [111.48, 36.53], [111.9, 36.63],
  [112.3, 36.67], [112.68, 36.82], [113.0, 37.1], [113.28, 37.47],
  [113.57, 37.86], [113.88, 38.24], [114.17, 38.58], [114.43, 38.91],
  [114.72, 39.2], [115.05, 39.39], [115.42, 39.5], [115.8, 39.52],
  [116.18, 39.5], [116.58, 39.48], [116.98, 39.45], [117.36, 39.4],
  [117.72, 39.29], [118.05, 39.13], [118.36, 38.98], [118.66, 38.93],
  [118.95, 39.0], [119.22, 39.2], [119.42, 39.53], [119.53, 39.95],
  [119.5, 40.4], [119.32, 40.82], [118.98, 41.12], [118.55, 41.28],
  [118.16, 41.26], [117.94, 41.08]
]

function shiftTrack(track, x, y) {
  return track.map((point, index) => [
    Number((point[0] + x * (index / track.length)).toFixed(3)),
    Number((point[1] + y * Math.sin(index / 5)).toFixed(3))
  ])
}

// 连续比对时轮换接口状态，演示页面也可点击右上角标签直接切换。
const SYSTEM_STATUS_SEQUENCE = ['online', 'online', 'delayed', 'busy', 'warning', 'offline']
const SYSTEM_STATUS_LABELS = {
  online: '在线',
  delayed: '数据延迟',
  busy: '服务繁忙',
  warning: '告警',
  offline: '离线'
}

function buildResult(scenario, actualId, classicIds) {
  const isAlternate = scenario % 2 === 0
  const systemStatusCode = SYSTEM_STATUS_SEQUENCE[(scenario - 1) % SYSTEM_STATUS_SEQUENCE.length]
  const track = actualTracks.find(item => item.id === actualId) || actualTracks[0]
  const actualPath = isAlternate ? shiftTrack(actual, 0.12, 0.08) : actual
  const latest = actualPath[actualPath.length - 1]
  // 多选时逐条生成经典航迹；保留 classic / holding 字段以兼容旧版单航迹组件。
  const classicTrackData = classicIds.map((id, index) => {
    let path = classic.map(point => point.slice())
    if (isAlternate) path = shiftTrack(path, 0.06 + index * 0.05, -0.06 + index * 0.03)
    else if (index > 0) path = shiftTrack(path, index * 0.09, index * 0.07)
    return { id, data: path, holding: path.slice(27) }
  })

  return {
    meta: {
      systemStatusCode,
      systemStatus: SYSTEM_STATUS_LABELS[systemStatusCode],
      dataSource: 'ADS-B',
      refreshRate: '1 Hz',
      updatedAt: `2026-11-26 10:32:${String(18 + scenario).padStart(2, '0')}`,
      scenario: isAlternate ? '二次比对' : '首次比对'
    },
    trackId: track.id,
    classicId: classicTrackData[0].id,
    classicIds: classicTrackData.map(item => item.id),
    classicTracks: classicTrackData,
    summary: {
      altitude: track.altitude,
      speed: track.speed
    },
    telemetry: {
      coordinates: isAlternate ? '40.1°N, 116.6°E' : '39.9°N, 116.4°E',
      groundSpeed: isAlternate ? '462 kts' : '450 kts',
      heading: isAlternate ? '278°' : '275°'
    },
    airport: { name: '基准机场', code: 'ZBAA', coord: [113.58, 39.12] },
    actual: actualPath,
    classic: classicTrackData[0].data,
    holding: classicTrackData[0].holding,
    latest,
    events: [
      {
        id: 'EVT-CLIMB', type: 'climb', name: '爬升阶段',
        coord: actualPath[4],
        metrics: [['垂直速度', '+2500 fpm'], ['当前高度', 'FL120']],
        labelPosition: 'right', labelOffset: [18, -12]
      },
      {
        id: 'EVT-DIVE', type: 'dive', name: '俯冲阶段',
        coord: actualPath[15],
        metrics: [['垂直速度', '-1800 fpm'], ['当前高度', 'FL080']],
        labelPosition: 'bottom', labelOffset: [22, 32]
      },
      {
        id: 'EVT-ACC', type: 'acceleration', name: '急加速',
        coord: actualPath[21],
        metrics: [['加速度', isAlternate ? '+0.4G' : '+0.3G'], ['马赫数', isAlternate ? '0.68→0.84' : '0.65→0.82']],
        labelPosition: 'top', labelOffset: [0, -42]
      },
      {
        id: 'EVT-DEC', type: 'deceleration', name: '急减速',
        coord: actualPath[28],
        metrics: [['减速度', '-0.4G'], ['马赫数', '0.85→0.55']],
        labelPosition: 'top', labelOffset: [0, -100]
      }
    ],
    comparison: {
      deviation: isAlternate ? '0.36 NM' : '0.42 NM',
      similarity: isAlternate ? '95.1%' : '94.6%',
      eventCount: 4
    }
  }
}

let requestCount = 0

export function getTrackTables() {
  return {
    actualTracks: actualTracks.map(item => ({ ...item })),
    classicTracks: classicTracks.map(item => ({ ...item }))
  }
}

export function fetchTrajectoryComparison({ actualId, classicIds, classicId }) {
  requestCount += 1
  const requestedIds = Array.isArray(classicIds) ? classicIds : [classicId]
  const validIds = requestedIds.filter(id => classicTracks.some(item => item.id === id))
  const result = buildResult(requestCount, actualId, validIds.length ? validIds : [classicTracks[0].id])

  // 模拟异步接口；组件接收到全新对象后，由 deep watcher 自动重绘。
  return new Promise(resolve => {
    window.setTimeout(() => resolve(result), 650)
  })
}
