import apiClient from '../../../../utils/axiosConfig.js';

const unwrap = (response) => response?.data?.data ?? null;

export async function listNotices(params = {}) {
  return unwrap(await apiClient.get('/api/notices', { params }));
}

export async function createNotice({ title, body, category, expiresAt, files = [] }) {
  const form = new FormData();
  form.append('title', title);
  form.append('body', body);
  if (category) form.append('category', category);
  if (expiresAt) form.append('expiresAt', expiresAt);
  files.forEach((file) => form.append('files', file));
  return unwrap(await apiClient.post('/api/notices', form, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }));
}

export async function updateNotice(id, payload) {
  return unwrap(await apiClient.patch(`/api/notices/${id}`, payload));
}

export async function removeNotice(id, reason) {
  return unwrap(await apiClient.delete(`/api/notices/${id}`, { data: { reason } }));
}

export async function reportNotice(id, reason) {
  return unwrap(await apiClient.post(`/api/notices/${id}/report`, { reason }));
}

export async function pinNotice(id, pinned) {
  return unwrap(await apiClient.patch(`/api/admin/notice-board/${id}/pin`, { pinned }));
}

export async function listNoticeReports(params = {}) {
  return unwrap(await apiClient.get('/api/admin/notice-board/reports', { params }));
}

export async function resolveNoticeReport(id, payload) {
  return unwrap(await apiClient.patch(`/api/admin/notice-board/reports/${id}`, payload));
}

export default {
  listNotices,
  createNotice,
  updateNotice,
  removeNotice,
  reportNotice,
  pinNotice,
  listNoticeReports,
  resolveNoticeReport
};
