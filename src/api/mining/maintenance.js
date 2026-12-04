import request from '@/utils/request'

/**
 * 航迹挖掘 —— 航迹信息维护模块 API
 * 对应页面：src/views/mining/modules/TrackMaintenance.vue
 *
 * 已接入真实接口：模型树 / 待维护清单 / 确认别名映射 / 忽略 / 忽略记录列表 / 撤销忽略
 * （/business/wxyp/trackInfo/*，POST 均为 @RequestParam 查询串传参）
 * 其余接口（扫描、按天统计处理）后端暂未提供，URL 为占位约定，
 * 接入时替换为实际地址即可。业务码、错误提示、Token 由 src/utils/request.js 统一处理。
 */

/**
 * 扫描/统计总览：页面顶部四项指标 + 按天统计处理列表
 * @param {Object} params - { days?: 扫描时段（近 7/14/30 天，数字，默认 7） }
 * 返回 data：{
 *   unprocessedSubCategoryCount: 待维护航迹信息数,
 *   periodTrackCount: 周期内航迹总量,
 *   modelNameMatchedRatio: 模型映射完成率（0~1 小数，如 0.91，页面需 ×100 换算）,
 *   processedStatDateRatio: '已处理/全部' 日期数字符串（如 '3/4'）,
 *   dailyStats: [{ date, seaCount, seaRatio(0~1 小数), airCount, airRatio(0~1 小数), status }]
 * }
 */
export function fetchTrackInfoStats(params) {
  return request({
    url: '/business/wxyp/trackInfo/trackInfoStats',
    method: 'get',
    params
  })
}

/**
 * 获取模型树（飞机/舰船 → 子类型 → 模型名 三级结构）
 * 返回示例：[{ id, label, level: 1, children: [...] }]
 */
export function fetchModelTree() {
  return request({
    url: '/business/wxyp/trackInfo/modelTree',
    method: 'get'
  })
}

/**
 * 获取待维护清单（融合航迹中无法与模型树对应的子类型 / 模型名）
 * @param {Object} params - 查询参数（按需传递，如 { keyword } 名称或批号关键字）
 * 返回示例：[{ name, count, lastTime, lastBatchNo, start, end }]
 */
export function fetchUnmatchedList(params) {
  return request({
    url: '/business/wxyp/trackInfo/unmatchedModels',
    method: 'get',
    params
  })
}

/**
 * 【占位，待后端提供】扫描指定天数内的未识别航迹信息（对应页面"扫描"按钮，源注释 API-02）
 * @param {Object} data - { days: 7 | 14 | 30 }
 * 返回示例：{ unmatched: [...], scannedAt: '2026-12-03 10:00:00' }
 */
export function scanUnmatched(data) {
  return request({
    url: '/mining/maintenance/scan',
    method: 'post',
    data
  })
}

/**
 * 【占位，待后端提供】获取按天统计处理列表
 * 返回示例：[{ date, seaCount, seaRatio, airCount, airRatio, status }]
 * status: processed 已处理 / unprocessed 未处理 / processing 处理中
 */
export function fetchDailyStats() {
  return request({
    url: '/mining/maintenance/daily-stats',
    method: 'get'
  })
}

/**
 * 【占位，待后端提供】触发某一天的统计处理（对应"处理当天/重新处理"，源注释 API-09 异步任务）
 * @param {String} date - 统计日期，格式 yyyy-MM-dd
 */
export function processDailyStats(date) {
  return request({
    url: `/mining/maintenance/daily-stats/${date}/process`,
    method: 'post'
  })
}

/**
 * 确认别名映射：将未对应名称挂载到模型树节点（2 级子类型或 3 级模型名）
 * 后端以 @RequestParam 接收，三个参数拼在查询串上（已实测 JSON body 会报 500）。
 * @param {Object} params - { modelName: 模型名称（选中树节点）, alias: 别名（未对应名称）, source: 批号（该行 lastBatchNo） }
 * 成功返回：{ code: 200, msg: '设置别名成功' }
 */
export function saveAliasMapping(params) {
  return request({
    url: '/business/wxyp/trackInfo/setAliasForModelName',
    method: 'post',
    params
  })
}

/**
 * 获取忽略记录列表
 * 返回示例：[{ id, unmatchedName, ignoreTimes, createTime, updateTime }]
 */
export function fetchIgnoredList(params) {
  return request({
    url: '/business/wxyp/trackInfo/ignoredUnmatchedNames',
    method: 'get',
    params
  })
}

/**
 * 忽略某条待维护信息（写入忽略记录；后端待维护清单为全量数据，页面需本地移除该行）
 * 后端以 @RequestParam 接收，参数拼查询串。
 * @param {Object} params - { unmatchedName: 未对应名称 }
 * 成功返回：{ code: 200, msg: '忽略未匹配名称成功' }
 */
export function ignoreUnmatched(params) {
  return request({
    url: '/business/wxyp/trackInfo/ignoreUnmatchedName',
    method: 'post',
    params
  })
}

/**
 * 撤销忽略，该名称从忽略记录中移除
 * @param {Object} params - { unmatchedName: 未对应名称 }
 * 成功返回：{ code: 200, msg: '撤销成功' }
 */
export function revokeIgnore(params) {
  return request({
    url: '/business/wxyp/trackInfo/cancelIgnoredUnmatchedName',
    method: 'post',
    params
  })
}
