import apiClient from '../../../../utils/axiosConfig.js';

const unwrap = (response) => response?.data?.data ?? null;

export async function listMessageContacts() {
  return unwrap(await apiClient.get('/api/messages/contacts'));
}

export async function listConversations() {
  return unwrap(await apiClient.get('/api/messages/conversations'));
}

export async function startConversation(userId) {
  return unwrap(await apiClient.post('/api/messages/conversations', { userId }));
}

export async function getConversation(id, params = {}) {
  return unwrap(await apiClient.get(`/api/messages/conversations/${id}`, { params }));
}

export async function sendMessage(conversationId, body) {
  return unwrap(await apiClient.post(`/api/messages/conversations/${conversationId}/messages`, { body }));
}

export async function reportMessage(messageId, reason) {
  return unwrap(await apiClient.post(`/api/messages/messages/${messageId}/report`, { reason }));
}

export default { listMessageContacts, listConversations, startConversation, getConversation, sendMessage, reportMessage };

export async function getMessagingPolicy() {
  return unwrap(await apiClient.get('/api/admin/messaging/policy'));
}

export async function saveMessagingPolicy(policies) {
  return unwrap(await apiClient.put('/api/admin/messaging/policy', { policies }));
}

export async function listMessageReports(params = {}) {
  return unwrap(await apiClient.get('/api/admin/messaging/reports', { params }));
}

export async function resolveMessageReport(reportId, payload) {
  return unwrap(await apiClient.patch(`/api/admin/messaging/reports/${reportId}`, payload));
}
