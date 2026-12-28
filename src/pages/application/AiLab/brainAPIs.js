import apiClient from '@/utils/axiosConfig.js';
import { LONG_REQUEST_TIMEOUT_MS } from '@/utils/authBridge.js';

const unwrap = (err, fallback) => {
    const data = err?.response?.data;
    return new Error(data?.errors?.[0]?.msg || data?.message || fallback);
};

export const BRAIN_BASE = {
    teacher: '/api/teacher/brain',
    admin: '/api/admin/brain',
};

export const brainBaseFor = (role) => BRAIN_BASE[role] || BRAIN_BASE.teacher;

/* ── Teacher / admin Brain flows (CP6 + CP8) ─────────────────────────── */

export async function listBrainAssessments(base) {
    try {
        const { data } = await apiClient.get(`${base}/assessments`);
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not load assessments'); }
}

export async function createBrainAssessment(base, payload) {
    try {
        const { data } = await apiClient.post(`${base}/assessments`, payload);
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not create assessment'); }
}

export async function getBrainAssessment(base, assessmentId) {
    try {
        const { data } = await apiClient.get(`${base}/assessments/${assessmentId}`);
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not load assessment'); }
}

export async function addBrainQuestion(base, assessmentId, questionId) {
    try {
        const { data } = await apiClient.post(`${base}/assessments/${assessmentId}/questions`, { questionId });
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not add the question'); }
}

export async function reviewBrainTags(base, assessmentId, questionId, decision, note) {
    try {
        const { data } = await apiClient.post(
            `${base}/assessments/${assessmentId}/questions/${questionId}/tags/${decision}`,
            { note: note || undefined }
        );
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not save the tag decision'); }
}

export async function enterBrainMarks(base, assessmentId, scores) {
    try {
        const { data } = await apiClient.post(`${base}/assessments/${assessmentId}/scores`, { scores });
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not save the marks'); }
}

export async function previewBrainImport(base, assessmentId, file, mapping) {
    try {
        const form = new FormData();
        form.append('mapping', JSON.stringify(mapping));
        form.append('file', file);
        const { data } = await apiClient.post(`${base}/assessments/${assessmentId}/imports/preview`, form, {
            timeout: LONG_REQUEST_TIMEOUT_MS,
        });
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not preview the marking report'); }
}

export async function updateBrainImportMapping(base, batchId, mapping) {
    try {
        const { data } = await apiClient.patch(`${base}/imports/${batchId}/mapping`, {
            mapping: JSON.stringify(mapping),
        });
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not re-check the mapping'); }
}

export async function approveBrainImport(base, batchId) {
    try {
        const { data } = await apiClient.post(`${base}/imports/${batchId}/approve`, {});
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not approve the import'); }
}

export async function getBrainStudent(base, studentId) {
    try {
        const { data } = await apiClient.get(`${base}/students/${studentId}`);
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not load the student Brain'); }
}

export async function getBrainClassInsights(base, classId) {
    try {
        const { data } = await apiClient.get(`${base}/classes/${classId}/insights`);
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not load class insights'); }
}

/* ── Parent read-only child Brain (CP8) ──────────────────────────────── */

export async function getParentChildren() {
    try {
        const { data } = await apiClient.get('/api/parent/children');
        const payload = data.data;
        if (Array.isArray(payload)) return payload;
        return payload?.children || [];
    } catch (err) { throw unwrap(err, 'Could not load your children'); }
}

export async function getParentChildBrain(studentId) {
    try {
        const { data } = await apiClient.get(`/api/parent/brain/children/${studentId}`);
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not load the Brain view'); }
}
