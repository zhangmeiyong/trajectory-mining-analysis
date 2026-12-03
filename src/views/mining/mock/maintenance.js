export const modelTree = [
  { id: 'air', label: '飞机', level: 1, children: [
    { id: 'fixed', label: '固定翼', level: 2, children: [
      { id: 'model-x', label: 'XX 型', level: 3 },
      { id: 'model-y', label: 'YY 型', level: 3 },
      { id: 'model-z', label: '侦察-Z 型', level: 3 }
    ] },
    { id: 'rotor', label: '旋翼', level: 2, children: [
      { id: 'heli-01', label: '通用直升机', level: 3 },
      { id: 'heli-02', label: '舰载直升机', level: 3 }
    ] }
  ] },
  { id: 'sea', label: '舰船', level: 1, children: [
    { id: 'surface', label: '水面舰艇', level: 2, children: [
      { id: 'frigate', label: '护卫舰', level: 3 },
      { id: 'destroyer', label: '驱逐舰', level: 3 }
    ] },
    { id: 'auxiliary', label: '辅助舰船', level: 2, children: [
      { id: 'supply', label: '综合补给舰', level: 3 }
    ] }
  ] }
]

export const unmatchedSeed = [
  { name: 'ABC-01', count: 18, lastTime: '2026-11-30 14:20', lastBatchNo: 'P-1130-03', start: '2026-11-30 06:12', end: '2026-11-30 14:20' },
  { name: 'XYZ-09', count: 12, lastTime: '2026-11-30 09:05', lastBatchNo: 'P-1130-01', start: '2026-11-30 03:18', end: '2026-11-30 09:05' },
  { name: 'SHIP-77', count: 9, lastTime: '2026-11-29 22:41', lastBatchNo: 'P-1129-05', start: '2026-11-29 12:20', end: '2026-11-29 22:41' },
  { name: 'UAV-ALPHA', count: 7, lastTime: '2026-11-29 17:32', lastBatchNo: 'P-1129-04', start: '2026-11-29 11:10', end: '2026-11-29 17:32' },
  { name: 'FV-208', count: 4, lastTime: '2026-11-28 20:16', lastBatchNo: 'P-1128-06', start: '2026-11-28 16:40', end: '2026-11-28 20:16' }
]

export const dailyStatsSeed = [
  { date: '2026-11-30', seaCount: 128, seaRatio: 4.7, airCount: 96, airRatio: 6.3, status: 'processed' },
  { date: '2026-11-29', seaCount: 120, seaRatio: 5.0, airCount: 85, airRatio: 8.2, status: 'processed' },
  { date: '2026-11-28', seaCount: 98, seaRatio: 12.2, airCount: 72, airRatio: 6.9, status: 'processed' },
  { date: '2026-11-27', seaCount: 0, seaRatio: null, airCount: 0, airRatio: null, status: 'unprocessed' },
  { date: '2026-11-26', seaCount: 106, seaRatio: 3.8, airCount: 81, airRatio: 4.9, status: 'processed' }
]

export const ignoredSeed = [
  { name: 'OLD-23', ignoreCount: 2, ignoredAt: '2026-11-26 10:12' },
  { name: 'TMP-88', ignoreCount: 1, ignoredAt: '2026-11-25 16:40' }
]
