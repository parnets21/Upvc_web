// API Configuration for Web
// Single source of truth - use environment variable or default to localhost for dev
export const API_BASE = import.meta.env.VITE_API_BASE_URL || 'http://localhost:9000';

export function buildUrl(path) {
  if (!path) return '';
  if (typeof path === 'string' && /^https?:\/\//i.test(path)) return path;
  const normalized = String(path)
    .replace(/\\/g, '/')
    .replace(/^\/+/, '')
    .replace(/\s/g, '%20');
  return `${API_BASE}/${normalized}`;
}

// Helper to build API URLs with /api prefix
export function buildApiUrl(path) {
  const normalized = String(path || '')
    .replace(/^\/+/, '')
    .replace(/^api\//, '');
  return `${API_BASE}/api/${normalized}`;
}





