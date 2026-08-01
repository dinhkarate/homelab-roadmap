const normalizedBase = import.meta.env.BASE_URL === '/' ? '' : import.meta.env.BASE_URL.replace(/\/$/, '');

export function withBase(path: string) {
  if (/^(https?:|mailto:|#)/.test(path)) return path;
  return `${normalizedBase}${path.startsWith('/') ? path : `/${path}`}`;
}

export const basePath = normalizedBase;
