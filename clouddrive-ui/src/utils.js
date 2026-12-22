/** 字节数转人类可读单位；未知或无效的数值使用占位符。 */
export function formatBytes(bytes) {
  if (typeof bytes !== 'number' || !Number.isFinite(bytes) || bytes < 0) return '-'
  if (bytes === 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB', 'TB', 'PB', 'EB']
  const index = Math.min(units.length - 1, Math.max(0, Math.floor(Math.log(bytes) / Math.log(1024))))
  const value = bytes / Math.pow(1024, index)
  const formatted = value.toFixed(index === 0 ? 0 : 1)
  if (index < units.length - 1 && Number(formatted) >= 1024) {
    return `${(value / 1024).toFixed(1)} ${units[index + 1]}`
  }
  return `${formatted} ${units[index]}`
}

/** 把后端返回的 LocalDateTime 字符串收拾成易读格式 */
export function formatTime(text) {
  if (typeof text !== 'string') return '-'
  return text.trim().replace('T', ' ').slice(0, 19) || '-'
}

/** 用 blob 触发浏览器下载（下载接口需要带令牌，不能用普通链接） */
export function saveBlob(blob, filename) {
  const url = window.URL.createObjectURL(blob)
  let link
  try {
    link = document.createElement('a')
    link.href = url
    link.download = filename
    document.body.appendChild(link)
    link.click()
  } finally {
    link?.remove()
    // 下载准备或触发失败时也释放 URL，避免 Blob 一直占用内存。
    window.URL.revokeObjectURL(url)
  }
}

/**
 * 复制文本到剪贴板。
 *
 * navigator.clipboard 只在安全上下文（HTTPS 或 localhost）可用。
 * 部署到服务器后用 http://IP 访问时它是 undefined，
 * 直接调用会抛 TypeError——这正是"本地测试没问题、上线就失效"的典型来源。
 * 所以这里退回到老办法：临时 textarea + execCommand('copy')。
 *
 * @returns {Promise<boolean>} 是否复制成功
 */
export async function copyText(text) {
  if (typeof text !== 'string' || !text.trim()) return false
  try {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(text)
      return true
    }
  } catch (error) {
    // 落到下面的兜底方案
  }

  let textarea
  try {
    textarea = document.createElement('textarea')
    textarea.value = text
    // 放到视口外而不是 display:none —— 隐藏元素无法被选中，复制会静默失败
    textarea.style.position = 'fixed'
    textarea.style.left = '-9999px'
    textarea.setAttribute('readonly', '')
    document.body.appendChild(textarea)
    textarea.select()
    return document.execCommand('copy')
  } catch (error) {
    return false
  } finally {
    // 选择或复制抛错时也清理临时节点，避免残留用户复制的内容。
    textarea?.remove()
  }
}
