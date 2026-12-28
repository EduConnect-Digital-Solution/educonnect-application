/**
 * Pure helpers for the CP8 Brain views (teacher, parent). No React, no network,
 * so they are unit-tested in tests/brainHelpers.test.mjs.
 */

export const BRAIN_LABEL_TEXT = {
    mastered: 'Mastered',
    developing: 'Developing',
    needs_practice: 'Needs practice',
    not_enough_evidence: 'Not enough evidence',
    no_evidence: 'No evidence',
};

export const BRAIN_LABEL_TONES = {
    mastered: 'green',
    developing: 'amber',
    needs_practice: 'red',
    not_enough_evidence: 'gray',
    no_evidence: 'gray',
};

export const BRAIN_SCORE_STATUSES = ['scored', 'absent', 'exempt', 'not_marked', 'not_attempted'];

export function brainLabelText(labelKey, fallback = '') {
    return BRAIN_LABEL_TEXT[labelKey] || fallback || 'No label';
}

export function brainLabelTone(labelKey) {
    return BRAIN_LABEL_TONES[labelKey] || 'gray';
}

export function formatMasteryPercent(value) {
    if (value === null || value === undefined || value === '') return '—';
    const n = Number(value);
    if (!Number.isFinite(n)) return '—';
    return `${Math.round(n * 10) / 10}%`;
}

/** Turn a snapshot trend into a short label and tone; null trend returns null. */
export function describeTrend(trend) {
    if (!trend || !trend.direction) return null;
    const delta = Number(trend.deltaPct);
    const deltaText = Number.isFinite(delta)
        ? `${delta > 0 ? '+' : ''}${Math.round(delta * 10) / 10} pts`
        : '';
    if (trend.direction === 'up') return { text: `Improving${deltaText ? ` (${deltaText})` : ''}`, tone: 'green' };
    if (trend.direction === 'down') return { text: `Slipping${deltaText ? ` (${deltaText})` : ''}`, tone: 'red' };
    return { text: `Steady${deltaText ? ` (${deltaText})` : ''}`, tone: 'gray' };
}

/** Parse the import mapping textarea. Returns { mapping } or { error }. */
export function parseMappingJson(text) {
    if (!text || !text.trim()) return { error: 'Mapping JSON is required.' };
    try {
        const parsed = JSON.parse(text);
        if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
            return { error: 'Mapping must be a JSON object.' };
        }
        return { mapping: parsed };
    } catch (err) {
        return { error: 'Mapping is not valid JSON.' };
    }
}

/** Class insights totals line for the UI. */
export function classCoverageText(totals) {
    if (!totals) return '';
    const students = Number(totals.students) || 0;
    const withEvidence = Number(totals.studentsWithEvidence) || 0;
    const pct = formatMasteryPercent(totals.coveragePercent);
    return `${withEvidence} of ${students} pupil${students === 1 ? '' : 's'} have evidence (${pct} coverage)`;
}
