/**
 * 格式化URL，确保包含完整的协议头
 */
export function formatUrl(url: string | undefined | null): string {
  if (!url) return '#';
  
  // 如果URL已经包含协议，直接返回
  if (url.startsWith('http://') || url.startsWith('https://')) {
    return url;
  }
  
  // 如果URL以//开头，添加https:
  if (url.startsWith('//')) {
    return `https:${url}`;
  }
  
  // 其他情况添加https://
  return `https://${url}`;
}

/**
 * 打开链接（在新标签页中）
 */
export function openInNewTab(url: string): void {
  const formattedUrl = formatUrl(url);
  if (formattedUrl !== '#') {
    window.open(formattedUrl, '_blank', 'noopener,noreferrer');
  }
}
