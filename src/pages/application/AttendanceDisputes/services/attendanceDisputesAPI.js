import apiClient from '../../../../utils/axiosConfig.js';

const base = (role) => role === 'admin' ? '/api/admin/attendance/disputes' : '/api/teacher/attendance/disputes';
const unwrap = (response) => response?.data?.data ?? null;

export async function listAttendanceDisputes(role, params = {}) {
  return unwrap(await apiClient.get(base(role), { params }));
}

export async function resolveAttendanceDispute(role, id, payload) {
  return unwrap(await apiClient.patch(`${base(role)}/${id}`, payload));
}

export default { listAttendanceDisputes, resolveAttendanceDispute };
