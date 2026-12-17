import apiClient from '../utils/axiosConfig.js';

const unwrap = (err, fallback) => {
    const data = err?.response?.data;
    return new Error(data?.errors?.[0]?.msg || data?.message || fallback);
};

/** Server-side AI entitlements for the signed-in user's school (stage resolved by the server). */
export async function getEntitlements({ classId } = {}) {
    try {
        const { data } = await apiClient.get('/api/entitlements', {
            params: classId ? { classId } : undefined,
        });
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not load AI entitlements'); }
}

export async function getEntitlementCatalog() {
    try {
        const { data } = await apiClient.get('/api/entitlements/catalog');
        return data.data;
    } catch (err) { throw unwrap(err, 'Could not load the AI feature catalog'); }
}
