import apiClient from '../../../../utils/axiosConfig.js';

const unwrap = (response) => response?.data?.data ?? null;

export async function getStudentIdentity() {
  return unwrap(await apiClient.get('/api/student/me'));
}

export async function getStudentDashboard() {
  return unwrap(await apiClient.get('/api/student/dashboard'));
}

export async function getStudentTerms() {
  return unwrap(await apiClient.get('/api/student/terms'));
}

export async function getStudentAcademics(params = {}) {
  return unwrap(await apiClient.get('/api/student/academics', { params }));
}

export async function getStudentTimetable(params = {}) {
  return unwrap(await apiClient.get('/api/student/timetable', { params }));
}

export async function getStudentAssignments(params = {}) {
  return unwrap(await apiClient.get('/api/student/assignments', { params }));
}

export async function getStudentAssignment(assignmentId) {
  return unwrap(await apiClient.get(`/api/student/assignments/${assignmentId}`));
}

export async function submitStudentAssignment(assignmentId, payload) {
  return unwrap(await apiClient.post(`/api/student/assignments/${assignmentId}/submit`, payload));
}

export async function getStudentTeachers(params = {}) {
  return unwrap(await apiClient.get('/api/student/teachers', { params }));
}

export async function getStudentProfile() {
  return unwrap(await apiClient.get('/api/student/profile'));
}

export async function updateStudentProfile(payload) {
  return unwrap(await apiClient.patch('/api/student/profile', payload));
}

export async function getStudentSettings() {
  return unwrap(await apiClient.get('/api/student/settings'));
}

export async function updateStudentSettings(payload) {
  return unwrap(await apiClient.patch('/api/student/settings', payload));
}

export async function changeStudentPassword(payload) {
  return unwrap(await apiClient.post('/api/student/auth/change-password', payload));
}

export async function uploadSubmissionFile(file) {
  const form = new FormData();
  form.append('file', file);
  return unwrap(await apiClient.post('/api/student/files', form, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }));
}

export async function uploadStudentAvatar(file) {
  const form = new FormData();
  form.append('file', file);
  return unwrap(await apiClient.post('/api/student/avatar', form, {
    headers: { 'Content-Type': 'multipart/form-data' }
  }));
}

export async function getStudentAttendance(params = {}) {
  return unwrap(await apiClient.get('/api/student/attendance', { params }));
}

export async function raiseAttendanceDispute(recordId, payload) {
  return unwrap(await apiClient.post(`/api/student/attendance/${recordId}/disputes`, payload));
}

export async function getAttendanceDisputes(params = {}) {
  return unwrap(await apiClient.get('/api/student/attendance/disputes', { params }));
}

export async function getStudentNotifications(params = {}) {
  return unwrap(await apiClient.get('/api/student/notifications', { params }));
}

export async function markStudentNotificationRead(id) {
  return unwrap(await apiClient.patch(`/api/student/notifications/${id}/read`));
}

export async function markAllStudentNotificationsRead() {
  return unwrap(await apiClient.patch('/api/student/notifications/read-all'));
}

export default {
  getStudentIdentity,
  getStudentDashboard,
  getStudentTerms,
  getStudentAcademics,
  getStudentTimetable,
  getStudentAssignments,
  getStudentAssignment,
  submitStudentAssignment,
  getStudentTeachers,
  getStudentProfile,
  updateStudentProfile,
  getStudentSettings,
  updateStudentSettings,
  changeStudentPassword,
  uploadSubmissionFile,
  uploadStudentAvatar,
  getStudentAttendance,
  raiseAttendanceDispute,
  getAttendanceDisputes,
  getStudentNotifications,
  markStudentNotificationRead,
  markAllStudentNotificationsRead,
  getStudentReportCards,
  downloadStudentReportCard,
  getStudentElectives,
  setStudentElectives
};

export async function getStudentReportCards() {
  return unwrap(await apiClient.get('/api/student/report-cards'));
}

export async function downloadStudentReportCard(termId) {
  const response = await apiClient.get(`/api/student/report-cards/${termId}/pdf`, { responseType: 'blob' });
  return response.data;
}

export async function getStudentElectives() {
  return unwrap(await apiClient.get('/api/student/electives'));
}

export async function setStudentElectives(selections) {
  return unwrap(await apiClient.put('/api/student/electives', { selections }));
}
