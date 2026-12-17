import apiClient from '@/utils/axiosConfig.js';
import { LONG_REQUEST_TIMEOUT_MS } from '@/utils/authBridge.js';

const unwrap = (err, fallback) => {
    const data = err?.response?.data;
    return new Error(data?.errors?.[0]?.msg || data?.message || fallback);
};

/* ── AI gateway status & usage (school admin, read-only) ─────────────── */

export async function getAdminAiStatus() {
    try {
        const { data } = await apiClient.get('/api/admin/ai/status');
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not load AI gateway status'); }
}

export async function getAdminAiUsage(period) {
    try {
        const { data } = await apiClient.get('/api/admin/ai/usage', {
            params: period ? { period } : undefined,
        });
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not load AI usage'); }
}

/* ── Curriculum & taxonomy (school-scoped) ───────────────────────────── */

export async function getTaxonomyVersions(params = {}) {
    try {
        const { data } = await apiClient.get('/api/admin/taxonomy/versions', { params });
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not load curriculum versions'); }
}

export async function createTaxonomyVersion(payload) {
    try {
        const { data } = await apiClient.post('/api/admin/taxonomy/versions', payload);
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not create curriculum version'); }
}

export async function getTaxonomyTree(versionId) {
    try {
        const { data } = await apiClient.get(`/api/admin/taxonomy/versions/${versionId}/tree`);
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not load the curriculum tree'); }
}

export async function publishTaxonomyVersion(versionId) {
    try {
        const { data } = await apiClient.post(`/api/admin/taxonomy/versions/${versionId}/publish`);
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not publish the curriculum version'); }
}

export async function archiveTaxonomyVersion(versionId) {
    try {
        const { data } = await apiClient.post(`/api/admin/taxonomy/versions/${versionId}/archive`);
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not archive the curriculum version'); }
}

export async function cloneTaxonomyVersion(versionId, payload = {}) {
    try {
        const { data } = await apiClient.post(`/api/admin/taxonomy/versions/${versionId}/clone`, payload);
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not clone the curriculum version'); }
}

export async function importTaxonomyCsv(versionId, file, { dryRun = true } = {}) {
    try {
        const form = new FormData();
        form.append('file', file);
        const { data } = await apiClient.post(
            `/api/admin/taxonomy/versions/${versionId}/import/csv`,
            form,
            {
                params: { dryRun: dryRun ? 'true' : 'false' },
                timeout: LONG_REQUEST_TIMEOUT_MS,
            }
        );
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not import the curriculum file'); }
}

export async function listTaxonomyAlignments() {
    try {
        const { data } = await apiClient.get('/api/admin/taxonomy/alignments');
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not load curriculum alignments'); }
}

export async function createTaxonomyAlignment(payload) {
    try {
        const { data } = await apiClient.post('/api/admin/taxonomy/alignments', payload);
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not align the curriculum'); }
}

export async function removeTaxonomyAlignment(alignmentId) {
    try {
        const { data } = await apiClient.delete(`/api/admin/taxonomy/alignments/${alignmentId}`);
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not remove the curriculum alignment'); }
}
