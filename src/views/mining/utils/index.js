export function downloadCsv(filename, rows) {
  const content = '\uFEFF' + rows.map(row => row.map(value => `"${String(value ?? '').replace(/"/g, '""')}"`).join(',')).join('\r\n')
  const blob = new Blob([content], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export const chartText = { color: '#9BA3AE', fontFamily: 'Microsoft YaHei, PingFang SC, sans-serif', fontSize: 12 }
export const tooltipStyle = {
  backgroundColor: '#202C44', borderColor: '#3B4F6E', textStyle: { color: '#E6E8EB', fontSize: 12 }
}
