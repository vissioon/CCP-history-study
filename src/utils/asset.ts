/**
 * 将相对 public 目录的静态资源路径统一拼接 Vite BASE_URL，
 * 兼容本地开发、根目录托管及 GitHub Pages 子路径部署。
 */
export function resolveAssetPath(path: string): string {
  if (!path) return '';
  if (/^https?:\/\//.test(path) || path.startsWith('data:')) {
    return path;
  }
  const base = import.meta.env.BASE_URL || './';
  const cleanPath = path.replace(/^\/+/, '');
  const normalizedBase = base.endsWith('/') ? base : `${base}/`;
  return `${normalizedBase}${cleanPath}`;
}
