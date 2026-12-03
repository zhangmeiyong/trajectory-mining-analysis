export const classicTemplatesSeed = [
  { id: 1, name: '东海标准巡逻航线', objectType: '飞机', subtype: '固定翼', model: 'XX 型', patternType: '巡逻航线', rangeKm: 520, samples: 36, confidence: 94, description: '沿既定空域往返巡逻，包含两段稳定平飞与一次标准转向。', updatedAt: '2026-11-30', color: '#4D8DFF', points: '8,70 45,58 88,60 124,32 168,40 214,18 252,28' },
  { id: 2, name: '典型起降剖面 A', objectType: '飞机', subtype: '固定翼', model: 'YY 型', patternType: '起降剖面', rangeKm: 340, samples: 28, confidence: 91, description: '起飞后快速爬升至巡航高度，返场阶段采用阶梯下降。', updatedAt: '2026-11-29', color: '#22C7B8', points: '8,72 42,66 76,42 112,18 160,20 202,42 252,70' },
  { id: 3, name: '港区近岸往返航线', objectType: '舰船', subtype: '水面舰艇', model: '护卫舰', patternType: '往返航线', rangeKm: 186, samples: 22, confidence: 89, description: '港口出发后沿近岸航线往返，航速稳定，终点与起点一致。', updatedAt: '2026-11-28', color: '#72A7FF', points: '8,58 48,38 92,24 136,40 178,60 214,40 252,58' },
  { id: 4, name: '编队盘旋待机模式', objectType: '飞机', subtype: '旋翼', model: '通用直升机', patternType: '盘旋待机', rangeKm: 120, samples: 18, confidence: 86, description: '在任务空域进行多圈低速盘旋，高度变化较小。', updatedAt: '2026-11-27', color: '#F0A54B', points: '8,50 42,22 92,18 130,48 96,72 46,64 32,34 82,24 142,40 190,58 252,34' },
  { id: 5, name: '海上驻港补给周期', objectType: '舰船', subtype: '辅助舰船', model: '综合补给舰', patternType: '驻港补给', rangeKm: 268, samples: 16, confidence: 84, description: '离港补给作业后返回母港，包含两段明显驻留区间。', updatedAt: '2026-11-25', color: '#B69CFF', points: '8,64 42,64 78,30 120,34 158,66 198,66 224,44 252,44' },
  { id: 6, name: '高空侦察往返剖面', objectType: '飞机', subtype: '固定翼', model: '侦察-Z 型', patternType: '往返航线', rangeKm: 860, samples: 12, confidence: 82, description: '高空长航时往返，去程与回程高度剖面近似对称。', updatedAt: '2026-11-24', color: '#5BC0DE', points: '8,68 46,30 86,18 126,20 166,22 206,44 252,66' }
]

export const compareTargets = [
  { trackId: 'T-1001', objectType: '飞机', model: 'XX 型', time: '2026-11-30 08:00', duration: '2h 18m', rangeKm: 512 },
  { trackId: 'T-1002', objectType: '舰船', model: '护卫舰', time: '2026-11-30 06:30', duration: '5h 42m', rangeKm: 178 },
  { trackId: 'T-1003', objectType: '飞机', model: 'YY 型', time: '2026-11-29 20:00', duration: '1h 36m', rangeKm: 336 },
  { trackId: 'T-1004', objectType: '飞机', model: '通用直升机', time: '2026-11-29 14:20', duration: '58m', rangeKm: 118 }
]

export const targetTrack = [[120.1, 29.9], [120.35, 30.04], [120.62, 30.18], [120.9, 30.34], [121.18, 30.48], [121.5, 30.62], [121.72, 30.78]]
export const classicTrack = [[120.16, 29.82], [120.4, 29.96], [120.66, 30.1], [120.96, 30.26], [121.24, 30.4], [121.54, 30.54], [121.78, 30.7]]
export const orbitPositions = [[120.62, 30.18], [121.18, 30.48]]
