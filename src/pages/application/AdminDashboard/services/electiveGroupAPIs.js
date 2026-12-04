import apiClient from '../../../../utils/axiosConfig.js';

const unwrap = (response) => response?.data?.data ?? null;

export async function listElectiveGroups() {
  return unwrap(await apiClient.get('/api/admin/subject-groups'));
}

export async function createElectiveGroup(payload) {
  return unwrap(await apiClient.post('/api/admin/subject-groups', payload));
}

export async function updateElectiveGroup(id, payload) {
  return unwrap(await apiClient.put(`/api/admin/subject-groups/${id}`, payload));
}

export async function getStudentElectives(studentId) {
  return unwrap(await apiClient.get(`/api/admin/students/${studentId}/electives`));
}

export async function setStudentElectives(studentId, selections) {
  return unwrap(await apiClient.put(`/api/admin/students/${studentId}/electives`, { selections }));
}

export default { listElectiveGroups, createElectiveGroup, updateElectiveGroup, getStudentElectives, setStudentElectives };
