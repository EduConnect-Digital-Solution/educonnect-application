import apiClient from '../../../../utils/axiosConfig.js';

const unwrap = (response) => response?.data?.data ?? null;

export async function listTeacherAssignments(params = {}) {
  return unwrap(await apiClient.get('/api/teacher/assignments', { params }));
}

export async function createTeacherAssignment(payload) {
  return unwrap(await apiClient.post('/api/teacher/assignments', payload));
}

export async function getAssignmentSubmissions(id) {
  return unwrap(await apiClient.get(`/api/teacher/assignments/${id}/submissions`));
}

export async function gradeAssignmentSubmission(id, submissionId, payload) {
  return unwrap(await apiClient.patch(`/api/teacher/assignments/${id}/submissions/${submissionId}/grade`, payload));
}

export default { listTeacherAssignments, createTeacherAssignment, getAssignmentSubmissions, gradeAssignmentSubmission };
